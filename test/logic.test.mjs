import assert from "node:assert/strict";
import { test } from "node:test";
import { money, search, visitMessage } from "../src/logic.js";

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
});

test("money and visit message", () => {
  assert.equal(money(3200000), "Rs 32 lakh");
  assert.equal(money(12500000), "Rs 1.25 crore");
  assert.equal(money(11000), "Rs 11,000");
  assert.equal(visitMessage("Aashiyana", list[2], { name: " Ravi ", date: "2026-12-20" }), "Site visit request for Aashiyana\nName: Ravi\nProperty: Flat, Chas\nPrice: Rs 11,000 per month\nVisit date: 20-12-2026");
});
