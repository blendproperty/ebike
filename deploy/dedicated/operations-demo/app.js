"use strict";
const $ = (selector) => document.querySelector(selector);
const esc = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const money = (value) =>
  value === null || value === undefined
    ? "Restricted"
    : "R" + (value / 100).toFixed(2);
const prettyDate = (value) =>
  value ? new Date(value).toLocaleString("en-ZA") : "?";
const ref = (list, id) => list.find((row) => row.id === id);
const sections = {
  overview: [
    "Operations overview",
    "Track trips, balances and the simulated fleet.",
  ],
  fleet: [
    "Scooters and bikes",
    "Manage vehicle records, operating areas and dispatch.",
  ],
  riders: ["Riders", "Review accounts, trips, top-ups and deposits.", "rider"],
  trips: [
    "Trips",
    "Review journey records or end an active demo trip.",
    "trip",
  ],
  payments: [
    "Payments and refunds",
    "Manage the demo ledger, deposits and refunds.",
    "finance",
  ],
  messages: [
    "Messages",
    "Draft, edit and simulate message delivery.",
    "message",
  ],
  maintenance: [
    "Maintenance",
    "Log battery swaps, relocations and repairs.",
    "maintenance",
  ],
  settings: [
    "Operating rules",
    "Manage prices, top-up options, pickup points and zones.",
    "settings",
  ],
  staff: [
    "Staff and audit",
    "Manage demo accounts, roles and the workspace audit trail.",
    "staff",
  ],
};
let state,
  section = "overview",
  actor = "admin",
  map,
  focusBike = "",
  edit;

function button(label, action, key = "", kind = "") {
  return `<button type="button" class="${kind}" data-action="${esc(action)}" data-key="${esc(key)}">${esc(label)}</button>`;
}
const chip = (text, kind = "") =>
  `<span class="chip ${kind}">${esc(text)}</span>`;
const bikeChip = (status) =>
  chip(
    status,
    status === "Unavailable"
      ? "block"
      : status === "Needs charging"
        ? "warn"
        : "",
  );
const card = (title, content) =>
  `<section class="card"><h2>${esc(title)}</h2>${content}</section>`;
const actions = (...values) =>
  `<div class="actions">${values.filter(Boolean).join("")}</div>`;
const allowed = (permission) => state.grants.includes(permission);
const availableSection = (key) =>
  !sections[key][2] ||
  allowed(sections[key][2]) ||
  (key === "riders" && allowed("finance"));
function table(headers, rows) {
  if (!rows.length) return '<p class="empty">No matching records.</p>';
  return (
    '<div class="tablebox"><table><thead><tr>' +
    headers.map((x) => `<th scope="col">${esc(x)}</th>`).join("") +
    "</tr></thead><tbody>" +
    rows
      .map(
        (row) =>
          "<tr>" + row.map((value) => `<td>${value}</td>`).join("") + "</tr>",
      )
      .join("") +
    "</tbody></table></div>"
  );
}
function visible(rows) {
  const term = $("#filter").value.trim().toLowerCase();
  return term
    ? rows.filter((row) =>
        Object.values(row).some((value) =>
          String(value ?? "")
            .toLowerCase()
            .includes(term),
        ),
      )
    : rows;
}
function renderMap() {
  const target = $("#map");
  if (!target || !window.L) return;
  map = L.map(target).setView([-26.0026, 28.1227], 16);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(map);
  state.zones.forEach((zone) => {
    const colour = zone.rule === "Allowed" ? "#27865e" : "#a93131";
    const text = document.createElement("span");
    text.textContent = zone.name + " - " + zone.rule;
    L.circle([zone.lat, zone.lng], {
      radius: zone.radius,
      color: colour,
      fillOpacity: 0.11,
      weight: 2,
    })
      .bindTooltip(text)
      .addTo(map);
  });
  state.points.forEach((point) => {
    const text = document.createElement("span");
    text.textContent = point.name;
    L.circleMarker([point.lat, point.lng], {
      radius: 7,
      color: "#9c5818",
      fillOpacity: 1,
    })
      .bindTooltip(text)
      .addTo(map);
  });
  state.bikes.forEach((bike) => {
    const text = document.createElement("span");
    text.textContent = bike.name + " - " + bike.status;
    const marker = L.circleMarker([bike.lat, bike.lng], {
      radius: 8,
      color: "#fff",
      fillColor: bike.battery < 30 ? "#aa5316" : "#07513c",
      fillOpacity: 1,
    })
      .bindTooltip(text)
      .addTo(map);
    if (focusBike === bike.id) {
      map.setView(marker.getLatLng(), 17);
      marker.openTooltip();
    }
  });
}
const mapCard = () =>
  card(
    "Operations map",
    '<p class="map-legend">Green markers: bikes. Amber: hubs and low battery. Red: simulated restricted zones.</p><div id="map" class="map" role="region" aria-label="Simulated fleet map"></div>',
  );
function fleetRows(rows) {
  return rows.map((bike) => [
    esc(bike.name) + "<br><small>" + esc(bike.id) + "</small>",
    esc(bike.serial) + " / " + esc(bike.lock),
    bikeChip(bike.status),
    esc(bike.battery) + "%",
    esc(bike.hub) + "<br><small>" + esc(bike.zone) + "</small>",
    actions(
      button("Locate", "locate", bike.id),
      allowed("fleet") && button("Dispatch", "bike.dispatch", bike.id),
      allowed("fleet") && button("Edit", "bike.edit", bike.id),
      allowed("fleet") && button("Mark damaged", "bike.damage", bike.id),
      allowed("fleet") && button("Remove", "bike.delete", bike.id, "danger"),
    ),
  ]);
}
function overview() {
  const stats = [
    ["Fleet bikes", state.bikes.length],
    ["Trips / active", state.totals.trips + " / " + state.totals.active],
    ["Demo top-ups", money(state.totals.topUps)],
    ["Demo deposits held", money(state.totals.deposits)],
  ];
  return (
    '<div class="stats">' +
    stats
      .map(
        ([title, value]) =>
          `<div class="stat"><span>${title}</span><strong>${value}</strong></div>`,
      )
      .join("") +
    "</div>" +
    mapCard() +
    card(
      "Fleet activity",
      table(
        ["Bike", "IoT / lock", "Status", "Battery", "Hub / area", "Actions"],
        fleetRows(visible(state.bikes)),
      ),
    )
  );
}
function renders() {
  const fleetHeaders = [
    "Bike",
    "IoT / lock",
    "Status",
    "Battery",
    "Hub / area",
    "Actions",
  ];
  switch (section) {
    case "overview":
      return overview();
    case "fleet":
      return card(
        "Fleet inventory",
        table(fleetHeaders, fleetRows(visible(state.bikes))),
      );
    case "riders":
      return card(
        "Rider accounts",
        table(
          [
            "Rider",
            "Contact",
            "Registered",
            "Distance / time",
            "Wallet / deposit",
            "Actions",
          ],
          visible(state.riders).map((rider) => {
            const trips = state.trips.filter((trip) => trip.rider === rider.id);
            return [
              esc(rider.name) + "<br><small>" + esc(rider.id) + "</small>",
              esc(rider.email) + "<br>" + esc(rider.phone),
              prettyDate(rider.joined),
              trips.reduce((total, row) => total + row.distance, 0) +
                " m / " +
                trips.reduce((total, row) => total + row.seconds, 0) +
                " s",
              money(rider.wallet) + " / " + money(rider.deposit),
              actions(
                button("History", "rider.history", rider.id),
                allowed("rider") && button("Edit", "rider.edit", rider.id),
              ),
            ];
          }),
        ),
      );
    case "trips":
      return card(
        "Trip records",
        table(
          [
            "Trip",
            "Rider / bike",
            "State",
            "Unlock / return",
            "Distance / time",
            "Fare",
            "Actions",
          ],
          visible(state.trips).map((t) => [
            esc(t.id),
            esc(t.rider) + " / " + esc(t.bike),
            chip(t.state),
            prettyDate(t.started) + "<br>" + prettyDate(t.ended),
            esc(t.distance) + " m / " + esc(t.seconds) + " s",
            money(t.fee),
            t.state === "Active"
              ? button("End trip", "trip.end", t.id)
              : esc(t.note || t.zone),
          ]),
        ),
      );
    case "payments":
      return (
        card(
          "Demo ledger",
          table(
            ["Reference", "Rider", "Type", "Amount", "Status", "Date"],
            visible(state.ledger).map((e) => [
              esc(e.id),
              esc(e.rider),
              esc(e.kind),
              money(e.cents),
              chip(e.status),
              prettyDate(e.at),
            ]),
          ),
        ) +
        card(
          "Refund requests",
          table(
            ["Rider", "Amount", "Requested", "Status", "Decision"],
            visible(state.refunds).map((e) => [
              esc(e.rider),
              money(e.cents),
              prettyDate(e.at),
              chip(e.status),
              e.status === "Requested"
                ? actions(
                    button("Approve", "refund.approve", e.id),
                    button("Reject", "refund.reject", e.id),
                  )
                : prettyDate(e.decided),
            ]),
          ),
        )
      );
    case "messages":
      return card(
        "Message history",
        table(
          ["Title", "Recipient", "Message", "Status / date", "Actions"],
          visible(state.messages).map((m) => [
            esc(m.title),
            esc(m.rider),
            esc(m.body),
            chip(m.status) + "<br>" + prettyDate(m.sent || m.at),
            actions(
              m.status === "Draft" && button("Edit", "message.edit", m.id),
              m.status === "Draft" &&
                button("Send in demo", "message.send", m.id),
              button("Delete", "message.delete", m.id, "danger"),
            ),
          ]),
        ),
      );
    case "maintenance":
      return card(
        "Operator activity",
        table(
          ["Bike", "Work", "Notes", "Operator", "Recorded"],
          visible(state.service).map((e) => [
            esc(e.bike),
            chip(e.kind),
            esc(e.note),
            esc(e.operator),
            prettyDate(e.at),
          ]),
        ),
      );
    case "settings":
      return (
        card(
          "Demo pricing",
          table(
            ["Per ride", "Deposit", "Dispatch fee", "Top-up amounts"],
            [
              [
                money(state.settings.fare),
                money(state.settings.deposit),
                money(state.settings.dispatch),
                state.settings.topUps.map(money).join(", "),
              ],
            ],
          ),
        ) +
        mapCard() +
        card(
          "Operating zones",
          table(
            ["Name", "Rule", "Location", "Radius", "Actions"],
            visible(state.zones).map((z) => [
              esc(z.name),
              chip(z.rule, z.rule === "Allowed" ? "" : "block"),
              esc(z.lat) + ", " + esc(z.lng),
              esc(z.radius) + " m",
              actions(
                button("Edit", "zone.save", z.id),
                button("Delete", "zone.delete", z.id, "danger"),
              ),
            ]),
          ),
        ) +
        card(
          "Dispatch points",
          table(
            ["Point", "Location", "Actions"],
            visible(state.points).map((p) => [
              esc(p.name),
              esc(p.lat) + ", " + esc(p.lng),
              actions(
                button("Edit", "point.save", p.id),
                button("Delete", "point.delete", p.id, "danger"),
              ),
            ]),
          ),
        )
      );
    case "staff":
      return (
        card(
          "Demo staff accounts",
          table(
            ["Name", "Role", "Sign-in status", "Actions"],
            visible(state.staff).map((s) => [
              esc(s.name),
              chip(s.role),
              s.active ? "Active" : "Inactive",
              s.id === "admin"
                ? ""
                : actions(
                    button("Edit", "staff.save", s.id),
                    button("Delete", "staff.delete", s.id, "danger"),
                  ),
            ]),
          ),
        ) +
        card(
          "Demo role permissions",
          table(
            ["Role", "Can change"],
            Object.entries(state.roleMatrix).map(([role, grants]) => [
              esc(role),
              esc(grants.join(", ") || "Read-only fleet overview"),
            ]),
          ),
        ) +
        card(
          "Workspace access and actions",
          table(
            ["Date", "Actor", "Role", "Action", "Record"],
            visible(state.audit).map((row) => [
              prettyDate(row.at),
              esc(row.actor),
              esc(row.role),
              esc(row.action),
              esc(row.target),
            ]),
          ),
        )
      );
  }
}
const toolbar = {
  overview: [],
  fleet: [
    ["Add bike", "bike.add"],
    ["Import CSV", "bike.import"],
    ["Export CSV", "bike.export"],
  ],
  riders: [["Add demo rider", "rider.add"]],
  trips: [["Start demo trip", "trip.start"]],
  payments: [
    ["Staff top-up", "wallet.credit"],
    ["Record deposit", "deposit.add"],
    ["Request refund", "refund.request"],
  ],
  messages: [["New message", "message.save"]],
  maintenance: [["Log service work", "service.add"]],
  settings: [
    ["Edit pricing", "settings.save"],
    ["Add zone", "zone.save"],
    ["Add dispatch point", "point.save"],
  ],
  staff: [["Add demo staff", "staff.save"]],
};
function render() {
  if (map) {
    map.remove();
    map = null;
  }
  $("#nav").innerHTML = Object.keys(sections)
    .filter(availableSection)
    .map(
      (key) =>
        `<button type="button" data-section="${key}" ${section === key ? 'aria-current="page"' : ""}>${sections[key][0]}</button>`,
    )
    .join("");
  $("#title").textContent = sections[section][0];
  $("#subtitle").textContent = sections[section][1];
  $("#actor").innerHTML = state.staff
    .filter((s) => s.active)
    .map(
      (s) =>
        `<option value="${esc(s.id)}">${esc(s.name)} - ${esc(s.role)}</option>`,
    )
    .join("");
  $("#actor").value = actor;
  $("#tools").innerHTML = toolbar[section]
    .filter(
      ([, cmd]) =>
        (section !== "fleet" || cmd === "bike.export" || allowed("fleet")) &&
        (section !== "riders" || allowed("rider")),
    )
    .map(([label, cmd], i) => button(label, cmd, "", i === 0 ? "primary" : ""))
    .join("");
  $("#content").innerHTML = renders();
  renderMap();
}
const inp = (name, label, value = "", type = "text", extra = "") =>
  `<label>${esc(label)}<input name="${name}" type="${type}" value="${esc(value)}" required ${extra}></label>`;
const number = (name, label, value, min = 0, max = 1000000, step = 1) =>
  inp(name, label, value, "number", `min="${min}" max="${max}" step="${step}"`);
const textArea = (name, label, value = "", max = 500) =>
  `<label>${esc(label)}<textarea name="${name}" required maxlength="${max}">${esc(value)}</textarea></label>`;
function select(name, label, values, selected) {
  return (
    `<label>${esc(label)}<select name="${name}" required><option value="">Choose...</option>` +
    values
      .map((value) => {
        const [key, title] = Array.isArray(value) ? value : [value, value];
        return `<option value="${esc(key)}" ${key === selected ? "selected" : ""}>${esc(title)}</option>`;
      })
      .join("") +
    "</select></label>"
  );
}
const check = (name, label, enabled = false) =>
  `<label class="check"><input type="checkbox" name="${name}" ${enabled ? "checked" : ""}>${esc(label)}</label>`;
const options = (rows) => rows.map((row) => [row.id, row.name]);
const typed = (data, numbers, checks = []) => {
  for (const key of numbers) data[key] = Number(data[key]);
  for (const key of checks) data[key] = data[key] === "on";
  return data;
};
function openEditor(title, action, body, config = {}) {
  edit = { action, ...config };
  $("#edit-title").textContent = title;
  $("#fields").innerHTML = body;
  $("#form-error").textContent = "";
  $("#editor").showModal();
}
function confirm(title, action, key, body) {
  openEditor(title, action, `<p>${esc(body)}</p>`, { fixed: { id: key } });
}
const geo = (row) =>
  number("lat", "Latitude", row.lat ?? -25.9997972, -90, 90, 0.0000001) +
  number("lng", "Longitude", row.lng ?? 28.1225297, -180, 180, 0.0000001);
const csvHeader = "id,name,serial,lock,battery,status,hub,zone,lat,lng";
function exportFleet() {
  const quote = (value) => {
    let s = String(value);
    if (typeof value === "string" && /^[=+\-@]/.test(s)) s = "'" + s;
    return '"' + s.replaceAll('"', '""') + '"';
  };
  const rows = visible(state.bikes).map((bike) =>
    csvHeader
      .split(",")
      .map((key) => quote(bike[key]))
      .join(","),
  );
  const url = URL.createObjectURL(
    new Blob([[csvHeader, ...rows].join("\r\n")], { type: "text/csv" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "ridelink-demo-fleet.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function editAction(action, key) {
  const bike = ref(state.bikes, key),
    rider = ref(state.riders, key),
    message = ref(state.messages, key);
  const defaultPoint = state.points[0]?.id;
  switch (action) {
    case "locate":
      section = "overview";
      focusBike = key;
      render();
      $("#map").scrollIntoView({ block: "center" });
      return;
    case "bike.export":
      return exportFleet();
    case "bike.import":
      return openEditor(
        "Import bikes from CSV",
        action,
        textArea(
          "csv",
          "Paste CSV using this header",
          csvHeader +
            "\nDEMO-04,Oak,DEMO-IOT-04,DEMO-LOCK-04,80,Available,Midpoint Hub,Precinct,-25.999594,28.123303",
          12000,
        ),
      );
    case "bike.add":
    case "bike.edit": {
      const row = bike || {};
      return openEditor(
        bike ? "Edit bike" : "Add demo bike",
        action,
        (bike ? "" : inp("id", "Bike ID")) +
          inp("name", "Name", row.name) +
          inp("serial", "IoT serial", row.serial) +
          inp("lock", "Lock ID", row.lock) +
          number("battery", "Battery %", row.battery ?? 80, 0, 100) +
          select(
            "status",
            "Status",
            ["Available", "Needs charging", "Unavailable"],
            row.status || "Available",
          ) +
          inp("hub", "Hub", row.hub || "Midpoint Hub") +
          select(
            "zone",
            "Operating area",
            options(state.zones),
            row.zone || "Precinct",
          ) +
          geo(row),
        { numbers: ["battery", "lat", "lng"], fixed: bike ? { id: key } : {} },
      );
    }
    case "bike.delete":
      return confirm(
        "Remove bike",
        action,
        key,
        "Remove this bike from demo inventory? Previous trip records remain.",
      );
    case "bike.damage":
      return openEditor(
        "Mark bike unavailable",
        action,
        textArea("note", "Damage description", "", 200),
        { fixed: { id: key } },
      );
    case "bike.dispatch":
      return openEditor(
        "Dispatch bike",
        action,
        select("point", "Dispatch point", options(state.points), defaultPoint) +
          (allowed("finance") && state.settings.dispatch && state.riders.length
            ? "<label>Apply demo fee (" +
              money(state.settings.dispatch) +
              ')<select name="rider"><option value="">No fee</option>' +
              options(state.riders)
                .map(
                  ([id, name]) =>
                    '<option value="' +
                    esc(id) +
                    '">' +
                    esc(name) +
                    "</option>",
                )
                .join("") +
              "</select></label>"
            : ""),
        { fixed: { id: key } },
      );
    case "rider.add":
    case "rider.edit": {
      const row = rider || {};
      return openEditor(
        rider ? "Edit demo rider" : "Add demo rider",
        action,
        (rider ? "" : inp("id", "Rider ID")) +
          inp("name", "Name", row.name) +
          inp("email", "Demo email", row.email || "", "email") +
          inp("phone", "Demo phone", row.phone),
        { fixed: rider ? { id: key } : {} },
      );
    }
    case "rider.history": {
      const trips = state.trips.filter((t) => t.rider === key),
        ledger = state.ledger.filter((e) => e.rider === key);
      openEditor(
        rider.name + " history",
        null,
        "<h3>Trips</h3>" +
          table(
            ["Trip", "Distance", "Status"],
            trips.map((t) => [esc(t.id), esc(t.distance) + " m", esc(t.state)]),
          ) +
          "<h3>Top-ups, deposits and fare entries</h3>" +
          table(
            ["Date", "Type", "Amount"],
            ledger.map((e) => [prettyDate(e.at), esc(e.kind), money(e.cents)]),
          ),
      );
      return;
    }
    case "trip.start":
      return openEditor(
        "Start demo trip",
        action,
        select("rider", "Rider", options(state.riders)) +
          select(
            "bike",
            "Bike",
            options(state.bikes.filter((b) => b.status === "Available")),
          ),
      );
    case "trip.end":
      return openEditor(
        "End trip manually",
        action,
        textArea("note", "Reason", "", 200) + check("waive", "Waive demo fare"),
        { checks: ["waive"], fixed: { id: key } },
      );
    case "wallet.credit":
      return openEditor(
        "Staff top-up",
        action,
        select("id", "Rider", options(state.riders)) +
          select(
            "cents",
            "Amount",
            state.settings.topUps.map((c) => [c, money(c)]),
          ),
        { numbers: ["cents"] },
      );
    case "deposit.add":
      return openEditor(
        "Record a demo deposit",
        action,
        select("id", "Rider", options(state.riders)) +
          `<p>Configured amount ${money(state.settings.deposit)}</p>`,
        { fixed: { cents: state.settings.deposit } },
      );
    case "refund.request":
      return openEditor(
        "Request a deposit refund",
        action,
        select("id", "Rider", options(state.riders)) +
          number("cents", "Refund (cents)", 100, 1, 100000),
        { numbers: ["cents"] },
      );
    case "refund.approve":
      return confirm(
        "Approve demo refund",
        action,
        key,
        "Apply the refund to the demo deposit ledger?",
      );
    case "refund.reject":
      return confirm(
        "Reject demo refund",
        action,
        key,
        "Decline this simulated refund request?",
      );
    case "message.edit":
    case "message.save":
      return openEditor(
        message ? "Edit draft" : "New demo message",
        "message.save",
        inp("title", "Subject", message?.title) +
          select(
            "rider",
            "Recipient",
            ["All riders", ...options(state.riders)],
            message?.rider || "All riders",
          ) +
          textArea("body", "Message", message?.body),
        { fixed: message ? { id: key } : {} },
      );
    case "message.send":
      return confirm(
        "Simulate message delivery",
        action,
        key,
        "The demo will record delivery without sending an email, SMS or push notification.",
      );
    case "message.delete":
      return confirm(
        "Delete demo message",
        action,
        key,
        "Remove this message from the demo list?",
      );
    case "service.add":
      return openEditor(
        "Log service work",
        action,
        select("bike", "Bike", options(state.bikes)) +
          select("kind", "Work type", [
            "Battery swap",
            "Relocation",
            "Repair",
          ]) +
          textArea("note", "Work note", "", 200) +
          number("battery", "New battery % for swaps", 95, 0, 100) +
          select(
            "point",
            "Dispatch point for relocations",
            options(state.points),
            defaultPoint,
          ) +
          check("ready", "Repair completed: mark bike available"),
        { numbers: ["battery"], checks: ["ready"] },
      );
    case "settings.save":
      return openEditor(
        "Edit demo pricing",
        action,
        number("fare", "Ride fare (cents)", state.settings.fare) +
          number(
            "deposit",
            "Deposit (cents)",
            state.settings.deposit,
            0,
            100000,
          ) +
          number("dispatch", "Dispatch fee (cents)", state.settings.dispatch) +
          inp(
            "topUps",
            "Top-up amounts in cents, separated by commas",
            state.settings.topUps.join(","),
          ),
        { numbers: ["fare", "deposit", "dispatch"], topUps: true },
      );
    case "zone.save":
    case "point.save": {
      const zone = action === "zone.save",
        row = ref(zone ? state.zones : state.points, key) || {};
      return openEditor(
        (key ? "Edit " : "Add ") + (zone ? "operating zone" : "dispatch point"),
        action,
        (key ? "" : inp("id", "ID")) +
          inp("name", "Name", row.name) +
          geo(row) +
          (zone
            ? select(
                "rule",
                "Rule",
                ["Allowed", "No riding", "No parking"],
                row.rule || "Allowed",
              ) +
              number("radius", "Radius in metres", row.radius || 60, 5, 2000)
            : ""),
        {
          numbers: ["lat", "lng", ...(zone ? ["radius"] : [])],
          fixed: key ? { id: key } : {},
        },
      );
    }
    case "zone.delete":
      return confirm(
        "Remove zone",
        action,
        key,
        "Remove this simulated operating zone?",
      );
    case "point.delete":
      return confirm(
        "Remove dispatch point",
        action,
        key,
        "Remove the point from demo dispatch options?",
      );
    case "staff.save": {
      const row = ref(state.staff, key);
      return openEditor(
        row ? "Edit demo staff" : "Add demo staff",
        action,
        (row ? "" : inp("id", "Staff ID")) +
          inp("name", "Name", row?.name) +
          select(
            "role",
            "Role",
            ["Admin", "Operations", "Finance", "Viewer"],
            row?.role || "Viewer",
          ) +
          check("active", "Active", row?.active ?? true),
        { checks: ["active"], fixed: row ? { id: key } : {} },
      );
    }
    case "staff.delete":
      return confirm(
        "Remove demo staff",
        action,
        key,
        "Remove this simulated account? The workspace administrator remains available.",
      );
  }
}
async function request(payload, nextActor = actor) {
  const response = await fetch(
    "/demo/api?as=" + encodeURIComponent(nextActor),
    payload
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      : { cache: "no-store" },
  );
  const data = await response.json();
  if (!response.ok) throw Error(data.error || "Could not load the demo.");
  return data;
}
function notice(text, error = false) {
  $("#notice").textContent = text;
  $("#notice").toggleAttribute("data-error", error);
}
$("#nav").addEventListener("click", (event) => {
  const button = event.target.closest("button[data-section]");
  if (!button) return;
  section = button.dataset.section;
  $("#filter").value = "";
  notice("");
  render();
});
$("#actor").addEventListener("change", async (event) => {
  const previous = actor,
    next = event.target.value;
  try {
    state = await request({ action: "access.switch", data: {} }, next);
    actor = next;
    if (!availableSection(section)) section = "overview";
    notice("Role preview changed.");
    render();
  } catch (error) {
    event.target.value = previous;
    notice(error.message, true);
  }
});
$("#filter").addEventListener("input", () => {
  if (state) render();
});
document.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button || !state) return;
  editAction(button.dataset.action, button.dataset.key);
  $('#editor button[type="submit"]').hidden = !edit?.action;
});
$("#close").addEventListener("click", () => $("#editor").close());
$("#cancel").addEventListener("click", () => $("#editor").close());
$("#edit-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!edit?.action) return;
  const submit = event.currentTarget.querySelector('button[type="submit"]');
  submit.disabled = true;
  const data = typed(
    Object.fromEntries(new FormData(event.currentTarget)),
    edit.numbers || [],
    edit.checks,
  );
  Object.assign(data, edit.fixed);
  if (edit.topUps)
    data.topUps = data.topUps.split(",").map((value) => Number(value.trim()));
  try {
    const reply = await request({ action: edit.action, data });
    state = reply;
    $("#editor").close();
    notice("Saved in the demo.");
    render();
  } catch (error) {
    $("#form-error").textContent = error.message;
  } finally {
    submit.disabled = false;
  }
});
request()
  .then((result) => {
    state = result;
    render();
  })
  .catch((error) => notice(error.message, true));
