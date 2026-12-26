import test from "node:test";
import assert from "node:assert/strict";
import "../gym.js";
import "../pulse-core.js";
const { plates, max, alternatives, gear } = GymTools;
test("plate pairs include bar and reject impossible totals", () => {
  assert.equal(plates(80, 20), "1 × 25 + 1 × 5 kg per side");
  assert.equal(plates(20, 20), "Bar only");
  assert.match(plates(81, 20), /Cannot/);
  assert.match(plates(10, 20), /Check/);
});
test("rep estimate only accepts low rep ranges", () => {
  assert.equal(max(80, 1), 80);
  assert.equal(max(90, 10), 120);
  assert.equal(max(100, 11), null);
});
test("swaps match movement, inventory and existing picks", () => {
  assert.ok(alternatives(19, "home", [19, 51]).includes(68));
  assert.ok(!alternatives(19, "home", [19, 51]).includes(17));
  for (const g of ["home", "gym", "dumbbells"])
    for (const i of PulseCore.workout(30, g, "all"))
      assert.ok(gear[g].includes(i));
  assert.equal(new Set(gear.gym).size, 79);
});
