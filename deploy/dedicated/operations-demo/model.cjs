"use strict";
const { randomUUID } = require("node:crypto");
const now = () => new Date().toISOString();

const permissions = {
  Admin: [
    "fleet",
    "rider",
    "trip",
    "finance",
    "message",
    "maintenance",
    "settings",
    "staff",
  ],
  Operations: ["fleet", "rider", "trip", "message", "maintenance"],
  Finance: ["finance"],
  Viewer: [],
};

function seed() {
  return {
    bikes: [
      {
        id: "DEMO-01",
        name: "Willow",
        serial: "DEMO-IOT-01",
        lock: "DEMO-LOCK-01",
        status: "Available",
        battery: 87,
        hub: "Midpoint Hub",
        zone: "Precinct",
        lat: -25.999594,
        lng: 28.123303,
      },
      {
        id: "DEMO-02",
        name: "Ash",
        serial: "DEMO-IOT-02",
        lock: "DEMO-LOCK-02",
        status: "On ride",
        battery: 52,
        hub: "Coffee Pod",
        zone: "Precinct",
        lat: -26.00558,
        lng: 28.121887,
      },
      {
        id: "DEMO-03",
        name: "River",
        serial: "DEMO-IOT-03",
        lock: "DEMO-LOCK-03",
        status: "Needs charging",
        battery: 19,
        hub: "Coffee Pod",
        zone: "Precinct",
        lat: -26.00548,
        lng: 28.12183,
      },
    ],
    riders: [
      {
        id: "R-01",
        name: "Avery Demo",
        email: "avery@example.test",
        phone: "000 000 0001",
        joined: now(),
        wallet: 500,
        deposit: 1000,
      },
      {
        id: "R-02",
        name: "Jamie Demo",
        email: "jamie@example.test",
        phone: "000 000 0002",
        joined: now(),
        wallet: 0,
        deposit: 0,
      },
    ],
    trips: [
      {
        id: "TR-01",
        rider: "R-01",
        bike: "DEMO-02",
        state: "Active",
        started: now(),
        ended: null,
        distance: 410,
        seconds: 130,
        fee: 200,
        zone: "Precinct",
      },
      {
        id: "TR-02",
        rider: "R-02",
        bike: "DEMO-01",
        state: "Returned",
        started: now(),
        ended: now(),
        distance: 863,
        seconds: 243,
        fee: 200,
        zone: "Precinct",
      },
    ],
    ledger: [
      {
        id: "TX-DEMO-01",
        rider: "R-01",
        kind: "Top-up",
        cents: 500,
        status: "Simulated",
        at: now(),
      },
      {
        id: "TX-DEMO-02",
        rider: "R-01",
        kind: "Deposit",
        cents: 1000,
        status: "Simulated",
        at: now(),
      },
    ],
    refunds: [],
    messages: [],
    service: [],
    audit: [],
    staff: [
      { id: "admin", name: "Demo administrator", role: "Admin", active: true },
      {
        id: "operator",
        name: "Demo operator",
        role: "Operations",
        active: true,
      },
      { id: "finance", name: "Demo finance", role: "Finance", active: true },
      { id: "viewer", name: "Demo viewer", role: "Viewer", active: true },
    ],
    settings: {
      fare: 200,
      deposit: 1000,
      dispatch: 0,
      topUps: [500, 1000, 2000],
    },
    zones: [
      {
        id: "Precinct",
        name: "Tonetti Street precinct",
        rule: "Allowed",
        lat: -25.9997972,
        lng: 28.1225297,
        radius: 700,
      },
    ],
    points: [
      { id: "P-01", name: "Midpoint Hub", lat: -25.999594, lng: 28.123303 },
      { id: "P-02", name: "Coffee Pod", lat: -26.00558, lng: 28.121887 },
    ],
  };
}

function fail(message, status = 400) {
  throw Object.assign(Error(message), { status });
}

function label(value, title, max = 80) {
  if (
    typeof value !== "string" ||
    !value.trim() ||
    value.trim().length > max ||
    /[\x00-\x1f\x7f]/.test(value)
  )
    fail("Enter a valid " + title + ".");
  return value.trim();
}
function id(value) {
  const result = label(value, "ID", 32);
  if (!/^[A-Za-z0-9_-]+$/.test(result))
    fail("IDs may contain letters, numbers, dashes and underscores.");
  return result;
}
function amount(value, limit = 1000000, min = 0) {
  if (
    typeof value !== "number" ||
    !Number.isSafeInteger(value) ||
    value < min ||
    value > limit
  )
    fail("Enter a valid amount.");
  return value;
}
function choices(value, options) {
  if (!options.includes(value)) fail("Select a valid option.");
  return value;
}
function coord(value, bound) {
  if (!Number.isFinite(value) || Math.abs(value) > bound)
    fail("Enter valid coordinates.");
  return value;
}
function item(list, key) {
  const record = list.find((entry) => entry.id === key);
  if (!record) fail("Record not found.", 404);
  return record;
}
function append(list, record) {
  if (list.length >= 500)
    fail("This demo section has reached its record limit.", 409);
  list.unshift(record);
}
function add(list, record) {
  if (list.some((entry) => entry.id === record.id))
    fail("That ID already exists.", 409);
  append(list, record);
}
function remove(list, record) {
  list.splice(list.indexOf(record), 1);
}
function log(state, actor, action, target, identity) {
  state.audit.unshift({
    id: randomUUID(),
    at: now(),
    actor: actor?.name || identity,
    role: actor?.role || "Staff SSO",
    action,
    target,
  });
  state.audit.length = Math.min(state.audit.length, 300);
}
function recordPayment(state, rider, kind, cents) {
  append(state.ledger, {
    id: randomUUID(),
    rider: rider.id,
    kind,
    cents,
    status: "Simulated",
    at: now(),
  });
}
function candidate(state, data) {
  return {
    id: id(data.id),
    name: label(data.name, "bike name", 40),
    serial: label(data.serial, "IoT serial", 40),
    lock: label(data.lock, "lock ID", 40),
    battery: amount(data.battery, 100),
    status: choices(data.status, [
      "Available",
      "Needs charging",
      "Unavailable",
    ]),
    hub: label(data.hub, "hub", 60),
    zone: item(state.zones, data.zone).id,
    lat: coord(data.lat, 90),
    lng: coord(data.lng, 180),
  };
}
function bikeAvailableForEdit(state, bike) {
  if (
    state.trips.some((trip) => trip.bike === bike.id && trip.state === "Active")
  )
    fail("End the active trip before changing this bike.", 409);
}
function smallCsv(value) {
  if (typeof value !== "string" || value.length > 12000)
    fail("Import at most 12 KB of CSV.");
  const lines = value.trim().split(/\r?\n/);
  const header = "id,name,serial,lock,battery,status,hub,zone,lat,lng";
  if (lines.shift() !== header || !lines.length || lines.length > 50)
    fail("Use the supplied template and import 1 to 50 bikes.");
  return lines.map((line) => {
    const columns = [];
    const fields = /(?:^|,)(?:"((?:[^"]|"")*)"|([^",]*))/g;
    let end = 0;
    for (const match of line.matchAll(fields)) {
      if (match.index !== end) fail("Invalid CSV row.");
      end += match[0].length;
      columns.push(
        match[1] === undefined ? match[2] : match[1].replaceAll('""', '"'),
      );
    }
    if (
      columns.length !== 10 ||
      end !== line.length ||
      [4, 8, 9].some((index) => !columns[index].trim())
    )
      fail("Each CSV row must contain ten fields.");
    return Object.fromEntries(
      header
        .split(",")
        .map((key, i) => [
          key,
          [4, 8, 9].includes(i) ? Number(columns[i]) : columns[i],
        ]),
    );
  });
}
const capabilities = {
  "bike.add": "fleet",
  "bike.edit": "fleet",
  "bike.delete": "fleet",
  "bike.import": "fleet",
  "bike.damage": "fleet",
  "bike.dispatch": "fleet",
  "rider.add": "rider",
  "rider.edit": "rider",
  "trip.end": "trip",
  "trip.start": "trip",
  "wallet.credit": "finance",
  "deposit.add": "finance",
  "refund.request": "finance",
  "refund.approve": "finance",
  "refund.reject": "finance",
  "message.save": "message",
  "message.send": "message",
  "message.delete": "message",
  "service.add": "maintenance",
  "settings.save": "settings",
  "zone.save": "settings",
  "zone.delete": "settings",
  "point.save": "settings",
  "point.delete": "settings",
  "staff.save": "staff",
  "staff.delete": "staff",
};

function apply(state, action, data, actor, identity) {
  const permission =
    Object.hasOwn(capabilities, action) && capabilities[action];
  if (!permission) fail("Unknown action.");
  if (!permissions[actor.role].includes(permission))
    fail("This demo role cannot make that change.", 403);
  switch (action) {
    case "bike.add":
      add(state.bikes, candidate(state, data));
      break;
    case "bike.edit": {
      const bike = item(state.bikes, data.id);
      bikeAvailableForEdit(state, bike);
      Object.assign(bike, candidate(state, data));
      break;
    }
    case "bike.delete": {
      const bike = item(state.bikes, data.id);
      bikeAvailableForEdit(state, bike);
      remove(state.bikes, bike);
      break;
    }
    case "bike.import":
      for (const row of smallCsv(data.csv))
        add(state.bikes, candidate(state, row));
      break;
    case "bike.damage": {
      const bike = item(state.bikes, data.id);
      bikeAvailableForEdit(state, bike);
      bike.status = "Unavailable";
      append(state.service, {
        id: randomUUID(),
        bike: bike.id,
        kind: "Damage",
        note: label(data.note, "damage description", 200),
        operator: actor.name,
        at: now(),
      });
      break;
    }
    case "bike.dispatch": {
      const bike = item(state.bikes, data.id),
        point = item(state.points, data.point);
      bikeAvailableForEdit(state, bike);
      bike.hub = point.name;
      bike.lat = point.lat;
      bike.lng = point.lng;
      if (data.rider && state.settings.dispatch) {
        if (!permissions[actor.role].includes("finance"))
          fail("This role cannot apply dispatch fees.", 403);
        const rider = item(state.riders, data.rider);
        recordPayment(state, rider, "Dispatch fee", state.settings.dispatch);
      }
      append(state.service, {
        id: randomUUID(),
        bike: bike.id,
        kind: "Dispatch",
        note: point.name,
        operator: actor.name,
        at: now(),
      });
      break;
    }
    case "rider.add":
    case "rider.edit": {
      const record = {
        id: id(data.id),
        name: label(data.name, "rider name"),
        email: label(data.email, "demo email"),
        phone: label(data.phone, "demo phone"),
      };
      if (!/^[a-z0-9._+-]+@example\.test$/i.test(record.email))
        fail("Use an example.test email for a demo rider.");
      if (
        state.riders.some(
          (rider) =>
            rider.id !== record.id &&
            rider.email.toLowerCase() === record.email.toLowerCase(),
        )
      )
        fail("This demo email is in use.", 409);
      if (action === "rider.add")
        add(state.riders, { ...record, joined: now(), wallet: 0, deposit: 0 });
      else Object.assign(item(state.riders, record.id), record);
      break;
    }
    case "trip.start": {
      const rider = item(state.riders, data.rider),
        bike = item(state.bikes, data.bike);
      if (
        bike.status !== "Available" ||
        state.trips.some((t) => t.state === "Active" && t.rider === rider.id)
      )
        fail("The bike or rider is already unavailable.", 409);
      if (item(state.zones, bike.zone).rule === "No riding")
        fail("A ride cannot start in a no-riding zone.", 409);
      append(state.trips, {
        id: randomUUID(),
        bike: bike.id,
        rider: rider.id,
        state: "Active",
        started: now(),
        ended: null,
        seconds: 0,
        distance: 0,
        fee: state.settings.fare,
        zone: bike.zone,
      });
      bike.status = "On ride";
      break;
    }
    case "trip.end": {
      const trip = item(state.trips, data.id);
      if (trip.state !== "Active") fail("This trip has already ended.", 409);
      trip.state = "Ended by staff";
      trip.ended = now();
      trip.seconds = Math.max(
        trip.seconds,
        Math.round((Date.parse(trip.ended) - Date.parse(trip.started)) / 1000),
      );
      trip.note = label(data.note, "reason", 200);
      if (data.waive === true) trip.fee = 0;
      item(state.bikes, trip.bike).status = "Available";
      if (trip.fee)
        recordPayment(
          state,
          item(state.riders, trip.rider),
          "Trip fare",
          trip.fee,
        );
      break;
    }
    case "wallet.credit":
    case "deposit.add": {
      const rider = item(state.riders, data.id);
      const cents = amount(data.cents, 100000, 1);
      if (action === "wallet.credit" && !state.settings.topUps.includes(cents))
        fail("Choose a configured demo top-up amount.");
      if (action === "deposit.add" && cents !== state.settings.deposit)
        fail("Use the configured demo deposit amount.");
      const field = action === "wallet.credit" ? "wallet" : "deposit";
      rider[field] += cents;
      recordPayment(
        state,
        rider,
        field === "wallet" ? "Top-up" : "Deposit",
        cents,
      );
      break;
    }
    case "refund.request": {
      const rider = item(state.riders, data.id),
        cents = amount(data.cents, 100000, 1);
      const pending = state.refunds
        .filter((row) => row.rider === rider.id && row.status === "Requested")
        .reduce((total, row) => total + row.cents, 0);
      if (cents > rider.deposit - pending)
        fail("Refund exceeds the available demo deposit.", 409);
      append(state.refunds, {
        id: randomUUID(),
        rider: rider.id,
        cents,
        status: "Requested",
        at: now(),
      });
      break;
    }
    case "refund.approve":
    case "refund.reject": {
      const refund = item(state.refunds, data.id),
        rider = item(state.riders, refund.rider);
      if (refund.status !== "Requested")
        fail("This refund already has a decision.", 409);
      if (action === "refund.approve") {
        if (refund.cents > rider.deposit)
          fail("Insufficient demo deposit.", 409);
        rider.deposit -= refund.cents;
        recordPayment(state, rider, "Deposit refund", -refund.cents);
      }
      refund.status = action === "refund.approve" ? "Approved" : "Rejected";
      refund.decided = now();
      break;
    }
    case "message.save": {
      const record = {
        title: label(data.title, "message title"),
        body: label(data.body, "message", 500),
        rider:
          data.rider === "All riders"
            ? "All riders"
            : item(state.riders, data.rider).id,
      };
      if (!data.id)
        append(state.messages, {
          ...record,
          id: randomUUID(),
          status: "Draft",
          at: now(),
        });
      else {
        const message = item(state.messages, data.id);
        if (message.status !== "Draft") fail("Only drafts can be edited.", 409);
        Object.assign(message, record);
      }
      break;
    }
    case "message.send": {
      const message = item(state.messages, data.id);
      if (message.status !== "Draft")
        fail("This message has already been delivered in the demo.", 409);
      message.status = "Simulated delivery";
      message.sent = now();
      break;
    }
    case "message.delete":
      remove(state.messages, item(state.messages, data.id));
      break;
    case "service.add": {
      const bike = item(state.bikes, data.bike);
      const kind = choices(data.kind, ["Battery swap", "Relocation", "Repair"]);
      bikeAvailableForEdit(state, bike);
      if (kind === "Battery swap") {
        bike.battery = amount(data.battery, 100);
        bike.status = bike.battery > 30 ? "Available" : "Needs charging";
      }
      if (kind === "Relocation") {
        const point = item(state.points, data.point);
        bike.hub = point.name;
        bike.lat = point.lat;
        bike.lng = point.lng;
      }
      if (kind === "Repair" && data.ready === true) bike.status = "Available";
      append(state.service, {
        id: randomUUID(),
        bike: bike.id,
        kind,
        note: label(data.note, "work note", 200),
        operator: actor.name,
        at: now(),
      });
      break;
    }
    case "settings.save": {
      if (
        !Array.isArray(data.topUps) ||
        !data.topUps.length ||
        data.topUps.length > 10
      )
        fail("Enter 1 to 10 top-up amounts.");
      state.settings = {
        fare: amount(data.fare),
        deposit: amount(data.deposit, 100000),
        dispatch: amount(data.dispatch),
        topUps: [
          ...new Set(data.topUps.map((cents) => amount(cents, 100000, 1))),
        ],
      };
      break;
    }
    case "zone.save":
    case "point.save": {
      const record = {
        id: id(data.id),
        name: label(data.name, "name"),
        lat: coord(data.lat, 90),
        lng: coord(data.lng, 180),
      };
      const isZone = action === "zone.save";
      if (isZone)
        Object.assign(record, {
          rule: choices(data.rule, ["Allowed", "No riding", "No parking"]),
          radius: amount(data.radius, 2000, 5),
        });
      const list = isZone ? state.zones : state.points;
      const existing = list.find((entry) => entry.id === record.id);
      if (existing) Object.assign(existing, record);
      else add(list, record);
      break;
    }
    case "zone.delete":
      if (state.bikes.some((bike) => bike.zone === data.id))
        fail("Move bikes to another operating zone first.", 409);
      remove(state.zones, item(state.zones, data.id));
      break;
    case "point.delete":
      remove(state.points, item(state.points, data.id));
      break;
    case "staff.save": {
      if (data.id === "admin") fail("The demo administrator is retained.");
      const record = {
        id: id(data.id),
        name: label(data.name, "staff name"),
        role: choices(data.role, Object.keys(permissions)),
        active: data.active === true,
      };
      const staff = state.staff.find((entry) => entry.id === record.id);
      if (staff) Object.assign(staff, record);
      else add(state.staff, record);
      break;
    }
    case "staff.delete":
      if (data.id === "admin") fail("The demo administrator is retained.");
      remove(state.staff, item(state.staff, data.id));
      break;
  }
  log(state, actor, action, data.id || data.bike || data.rider || "", identity);
}

module.exports = { seed, permissions, apply, log, fail };
