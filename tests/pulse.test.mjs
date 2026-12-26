import test from "node:test";
import assert from "node:assert/strict";
import "../pulse-core.js";
const C = globalThis.PulseCore;
test("rolling week, previous loads, yesterday streak and leap date", () => {
  const rows = ["2024-02-21", "2024-02-28", "2024-02-29"].map((date, i) => ({
    date,
    reps: 10,
    weight_kg: 10 + i,
    exercise_name: "Squat",
  }));
  assert.deepEqual(C.report(rows.reverse(), "2024-03-01"), {
    streak: 2,
    sets: 2,
    days: 2,
    volume: 230,
    byMuscle: { Legs: 2 },
    records: [
      ["Squat", 11, "kg"],
      ["Squat", 12, "kg"],
    ],
  });
  assert.equal(C.report([], "2026-01-01").streak, 0);
});
test("bodyweight record uses reps, identical sets do not earn records", () => {
  const rows = [4, 5, 5].map((reps) => ({
    date: "2026-01-01",
    reps,
    weight_kg: 0,
    exercise_name: "Push-up",
  }));
  assert.deepEqual(C.report(rows, "2026-01-01").records, [
    ["Push-up", 5, "reps"],
  ]);
});
test("equipment, time, focus and progression", () => {
  for (const gear of ["gym", "home", "dumbbells"]) {
    const all = C.workout(30, gear, "all");
    assert.equal(C.workout(12, gear, "all").length, 3);
    assert.equal(
      new Set([
        ...C.workout(30, gear, "upper"),
        ...C.workout(30, gear, "lower"),
      ]).size,
      all.length,
    );
  }
  assert.match(C.suggestion({ reps: 12, weight_kg: 40 }), /41 kg/);
});
