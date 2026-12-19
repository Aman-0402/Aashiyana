import assert from "node:assert/strict";
import { test } from "node:test";
import { emi, floorPlan, money, search, visitMessage, wallPieces } from "../src/logic.js";

const list = [
  { id: "1", deal: "buy", title: "Flat", area: "Chas", beds: 2, price: 3200000 },
  { id: "2", deal: "buy", title: "House", area: "Chas", beds: 4, price: 9500000 },
  { id: "3", deal: "rent", title: "Flat", area: "Chas", beds: 2, price: 11000 },
];
const ids = (f) => search(list, f).map((l) => l.id);

test("search by deal, bedrooms and budget", () => {
  assert.deepEqual(ids({ deal: "buy", beds: 0, max: 0 }), ["1", "2"]);
  assert.deepEqual(ids({ deal: "buy", beds: 3, max: 0 }), ["2"]);
  assert.deepEqual(ids({ deal: "buy", beds: 0, max: 5000000 }), ["1"]);
  assert.deepEqual(ids({ deal: "rent", beds: 1, max: 0 }), []);
  assert.deepEqual(ids({ deal: "all", beds: 2, max: 0 }), ["1", "3"]);
});

test("money and visit message", () => {
  assert.equal(money(3200000), "Rs 32 lakh");
  assert.equal(money(12500000), "Rs 1.25 crore");
  assert.equal(money(11000), "Rs 11,000");
  assert.equal(visitMessage("Aashiyana", list[2], { name: " Ravi ", date: "2026-12-20" }), "Site visit request for Aashiyana\nName: Ravi\nProperty: Flat, Chas\nPrice: Rs 11,000 per month\nVisit date: 20-12-2026");
});

test("loan payment", () => {
  assert.equal(Math.round(emi(2560000, 8.5, 20)), 22216);
});

test("floor plan fills the home with no overlaps", () => {
  for (const [beds, sqft] of [[1, 550], [2, 950], [3, 1400], [4, 2200]]) {
    const plan = floorPlan(beds, sqft);
    assert.equal(plan.rooms.filter((r) => r.kind === "bed").length, beds);
    const area = plan.rooms.reduce((sum, r) => sum + (r.x1 - r.x0) * (r.z1 - r.z0), 0);
    assert.ok(Math.abs(area - sqft * 0.0929) < 0.01, `${beds} BHK area`);
    for (const r of plan.rooms) assert.ok(r.x1 - r.x0 > 1.4 && r.z1 - r.z0 > 2, `${r.name} of ${beds} BHK is too small`);
  }
});

test("walls leave doorways open", () => {
  assert.deepEqual(wallPieces(0, 10, [[6, 7], [2, 3]]), [[0, 2], [3, 6], [7, 10]]);
  assert.deepEqual(wallPieces(0, 4, [[0, 1]]), [[1, 4]]);
});
