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

test("every demo has a primary target and swaps preserve it across inventories", () => {
  assert.equal(GymTools.targets.size, 79);
  for(let i=0;i<79;i++){
    assert.ok(GymTools.targets.get(i).primary);
    for(const mode of Object.keys(gear)){
      for(const j of alternatives(i,mode,[1,3])){
        assert.ok(gear[mode].includes(j));
        assert.ok(![i,1,3].includes(j));
        assert.equal(GymTools.targets.get(i).primary,GymTools.targets.get(j).primary);
      }
    }
  }
  assert.ok(!alternatives(36,"gym").includes(32));
  assert.ok(!alternatives(4,"gym").includes(7));
  assert.deepEqual(alternatives(49,"gym"),[]);
});
import {readFileSync} from "node:fs";
import vm from "node:vm";
test("plan swaps persist, restore the original, and respect completed and pending sets",()=>{
 const html=readFileSync("index.html","utf8");
 const names=JSON.parse(readFileSync("demos.js","utf8").match(/const names=(\[.*?\]),cues=/)[1]);
 const ctx={GymTools,BMDemo:{names,cues:{},html:()=>""},window:{},p:{},db:{},d:0,x:0,
   state:{logs:{},swaps:{}},pendingSets:new Set(),save(){},render(){},
   bodyModeWeek:()=>[{location:"gym",exercises:[{name:names[0],other:names[2],sets:3},{name:names[2]}]}]};
 vm.runInNewContext(html.slice(html.indexOf("function plan(){"),html.indexOf("function logInput("))+html.slice(html.indexOf("function swapsFor("),html.indexOf("function move(i)")),ctx);
 const current=()=>ctx.plan()[0].exercises[0].name;
 for(const n of [2,4,99]){ctx.changeExercise(n);assert.equal(current(),names[0]);}
 ctx.changeExercise(1);assert.equal(current(),names[1]);
 ctx.pendingSets.add("0,0,0");ctx.changeExercise(0);assert.equal(current(),names[1]);
 ctx.pendingSets.clear();ctx.state.logs["0,0,0"]={done:true};ctx.changeExercise(0);assert.equal(current(),names[1]);
 ctx.state.logs={};ctx.changeExercise(0);assert.equal(current(),names[0]);
});
