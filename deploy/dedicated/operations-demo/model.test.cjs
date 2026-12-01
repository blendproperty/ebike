"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { seed, apply } = require("./model.cjs");
function run(state, action, data, role = "admin") {
  return apply(
    state,
    action,
    data,
    state.staff.find((person) => person.id === role),
    "qa",
  );
}

test("demo wallet and deposit refund are separate, bounded and not charged twice", () => {
  const s = seed(),
    rider = s.riders[0];
  run(s, "wallet.credit", { id: rider.id, cents: 500 }, "finance");
  assert.equal(rider.wallet, 1000);
  assert.equal(rider.deposit, 1000);
  run(s, "refund.request", { id: rider.id, cents: 700 }, "finance");
  assert.throws(
    () => run(s, "refund.request", { id: rider.id, cents: 400 }, "finance"),
    /exceeds/,
  );
  run(s, "refund.approve", { id: s.refunds[0].id }, "finance");
  assert.equal(rider.deposit, 300);
  assert.equal(s.ledger[0].cents, -700);
  assert.throws(
    () => run(s, "refund.approve", { id: s.refunds[0].id }, "finance"),
    /already/,
  );
  assert.equal(rider.wallet, 1000);
});

test("demo role permissions enforce write access and manual ending frees a bike", () => {
  const s = seed();
  assert.throws(
    () => run(s, "trip.end", { id: "TR-01", note: "Example" }, "viewer"),
    { status: 403 },
  );
  assert.throws(
    () => run(s, "wallet.credit", { id: "R-01", cents: 500 }, "operator"),
    { status: 403 },
  );
  assert.throws(() => run(s, "bike.delete", { id: "DEMO-02" }), /active trip/);
  run(s, "trip.end", { id: "TR-01", note: "Example", waive: true }, "operator");
  assert.equal(s.trips[0].fee, 0);
  assert.equal(s.bikes[1].status, "Available");
  assert.throws(
    () => run(s, "trip.end", { id: "TR-01", note: "Example" }, "operator"),
    /already/,
  );
});

test("CSV accepts quoted records, and safety and maintenance rules affect the fleet", () => {
  const s = seed();
  run(s, "bike.import", {
    csv: 'id,name,serial,lock,battery,status,hub,zone,lat,lng\nDEMO-04,"Oak, Demo",IOT,LOCK,80,Available,Midpoint Hub,Precinct,-25.999594,28.123303',
  });
  assert.equal(s.bikes[0].name, "Oak, Demo");
  run(s, "zone.save", {
    id: "Precinct",
    name: "Restricted demo",
    rule: "No riding",
    lat: -26,
    lng: 28,
    radius: 50,
  });
  assert.throws(
    () => run(s, "trip.start", { rider: "R-02", bike: "DEMO-04" }),
    /no-riding/,
  );
  run(s, "bike.damage", { id: "DEMO-04", note: "Damaged" });
  assert.equal(s.bikes[0].status, "Unavailable");
  run(s, "service.add", {
    bike: "DEMO-04",
    kind: "Repair",
    note: "Fixed in demo",
    ready: true,
  });
  assert.equal(s.bikes[0].status, "Available");
});
