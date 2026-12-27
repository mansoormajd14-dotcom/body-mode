import test from "node:test";
import assert from "node:assert/strict";
import "../pulse-core.js";
import "../fuel.js";
import "../journey.js";
const date = "2026-12-27";
test("rest earns equal credit, extra sets cannot farm points", () => {
  const data = { water: { [date]: 250 }, journal: { [date]: { rest: true } } };
  const a = Journey.stats([], [{ date }, { date: "2026-12-26" }], data, date);
  assert.equal(a.current.score, 100);
  assert.equal(a.xp, 125);
  assert.equal(
    Journey.stats(
      [{ date }, { date }],
      [{ date }, { date: "2026-12-26" }],
      data,
      date,
    ).xp,
    125,
  );
  assert.equal(Journey.stats([], [], {}, date).xp, 0);
});
test("portion and rolling comparison exclude future logs", () => {
  assert.deepEqual(
    Fuel.totals([{ calories: 400, protein: 24 }, { calories: 100 }], 2),
    { calories: 250, protein: 12, carbs: 0, fat: 0 },
  );
  const rows = [{ date }, { date: "2026-12-28" }, { date: "2026-11-27" }];
  assert.deepEqual(Journey.span(rows, date, 30), [{ date }]);
  assert.deepEqual(Journey.span(rows, date, 30, 30), [rows[2]]);
});
