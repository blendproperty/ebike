"use strict";
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { createHash } = require("node:crypto");
const { seed, permissions, apply, log, fail } = require("./model.cjs");

const dir = process.env.OPERATIONS_DEMO_STATE;
const socket = process.env.OPERATIONS_DEMO_SOCKET;
const origin = process.env.OPERATIONS_DEMO_ORIGIN;
if (!dir || !socket || !origin)
  throw Error("State directory, socket and origin are required.");

const files = {
  "/demo/": [path.join(__dirname, "index.html"), "text/html; charset=utf-8"],
  "/demo/app.js": [path.join(__dirname, "app.js"), "application/javascript"],
  "/demo/style.css": [path.join(__dirname, "style.css"), "text/css"],
  "/demo/leaflet.js": [
    require.resolve("leaflet/dist/leaflet.js"),
    "application/javascript",
  ],
  "/demo/leaflet.css": [
    require.resolve("leaflet/dist/leaflet.css"),
    "text/css",
  ],
};
const respond = (res, status, value) => {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(value));
};
const stateFile = (identity) =>
  path.join(dir, createHash("sha256").update(identity).digest("hex") + ".json");
function read(file) {
  return fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, "utf8"))
    : seed();
}
function write(file, state) {
  const temp = file + ".tmp";
  fs.writeFileSync(temp, JSON.stringify(state), { mode: 0o600 });
  fs.renameSync(temp, file);
}

function view(state, actor) {
  const grants = permissions[actor.role];
  const can = (permission) => grants.includes(permission);
  const riderDetails = can("rider") || can("finance");
  return {
    ...state,
    actor: actor.id,
    grants,
    roleMatrix: can("staff") ? permissions : {},
    riders: riderDetails
      ? state.riders.map((r) => ({
          ...r,
          wallet: can("finance") ? r.wallet : null,
          deposit: can("finance") ? r.deposit : null,
        }))
      : [],
    trips: can("trip") || can("rider") || can("finance") ? state.trips : [],
    ledger: can("finance") ? state.ledger : [],
    refunds: can("finance") ? state.refunds : [],
    messages: can("message") ? state.messages : [],
    service: can("maintenance") ? state.service : [],
    staff: state.staff.map(({ id, name, role, active }) => ({
      id,
      name,
      role,
      active,
    })),
    audit: can("staff") ? state.audit : [],
    totals: {
      trips: state.trips.length,
      active: state.trips.filter((t) => t.state === "Active").length,
      topUps: can("finance")
        ? state.ledger
            .filter((e) => e.kind === "Top-up")
            .reduce((sum, e) => sum + e.cents, 0)
        : null,
      deposits: can("finance")
        ? state.riders.reduce((sum, r) => sum + r.deposit, 0)
        : null,
    },
  };
}

const server = http.createServer((req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data: https://tile.openstreetmap.org; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
  );
  const identity = req.headers["x-fleet-staff"];
  if (
    typeof identity !== "string" ||
    !/^[a-zA-Z0-9_.@-]{1,200}$/.test(identity)
  )
    return respond(res, 401, { error: "Staff sign-in required." });
  const url = new URL(req.url, origin);
  const file = stateFile(identity);
  function error(err) {
    if (!err.status)
      console.error("Demo request failed:", err.code || err.name);
    return respond(res, err.status || 500, {
      error: err.status
        ? err.message
        : "Could not save or read the demo. Try again.",
    });
  }
  try {
    if (req.method === "GET" && Object.hasOwn(files, url.pathname)) {
      if (url.pathname === "/demo/") {
        const state = read(file);
        log(state, null, "Workspace opened", "", identity);
        write(file, state);
      }
      const [name, type] = files[url.pathname];
      res.writeHead(200, { "Content-Type": type });
      return res.end(fs.readFileSync(name));
    }
    if (url.pathname !== "/demo/api")
      return respond(res, 404, { error: "Not found." });
    const actorId = url.searchParams.get("as") || "admin";
    const findActor = (state) => {
      const actor = state.staff.find(
        (person) => person.id === actorId && person.active,
      );
      if (!actor) fail("This demo staff account is inactive or missing.", 403);
      return actor;
    };
    if (req.method === "GET") {
      const state = read(file);
      return respond(res, 200, view(state, findActor(state)));
    }
    if (req.method !== "POST")
      return respond(res, 405, { error: "Method not allowed." });
    if (req.headers.origin !== origin)
      return respond(res, 403, { error: "Origin not allowed." });
    if (req.headers["content-type"]?.split(";")[0] !== "application/json")
      return respond(res, 415, { error: "Expected JSON." });
    let body = "",
      tooLarge = false;
    req.setEncoding("utf8");
    req.on("data", (chunk) => {
      if (tooLarge) return;
      body += chunk;
      if (Buffer.byteLength(body) > 16384) {
        tooLarge = true;
        body = "";
      }
    });
    req.on("end", () => {
      if (tooLarge)
        return respond(res, 413, { error: "Import or request is too large." });
      try {
        let payload;
        try {
          payload = JSON.parse(body);
        } catch {
          fail("Invalid JSON.");
        }
        if (
          !payload ||
          typeof payload.action !== "string" ||
          !payload.data ||
          Object.getPrototypeOf(payload.data) !== Object.prototype
        )
          fail("Invalid request.");
        const state = read(file),
          actor = findActor(state);
        if (payload.action === "access.switch")
          log(state, actor, "Demo role selected", actor.id, identity);
        else apply(state, payload.action, payload.data, actor, identity);
        write(file, state);
        return respond(res, 200, view(state, actor));
      } catch (err) {
        return error(err);
      }
    });
  } catch (err) {
    return error(err);
  }
});
if (fs.existsSync(socket)) {
  if (!fs.lstatSync(socket).isSocket())
    throw Error("Demo socket path is in use.");
  fs.unlinkSync(socket);
}
server.listen(socket, () => fs.chmodSync(socket, 0o600));
process.on("SIGTERM", () => server.close(() => process.exit(0)));
