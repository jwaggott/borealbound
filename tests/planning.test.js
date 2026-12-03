import test from 'node:test';
import assert from 'node:assert/strict';
import {allGear,gearQuantity,gearProgress} from '../data/equipment.js';
import {allowedRecipes,groceryList,getMeal,mealSlots} from '../data/meals.js';
test('group gear scales by people, canoe count and sleeping capacity',()=>{
 const get=id=>allGear.find(x=>x.id===id);
 assert.equal(gearQuantity(get('pfds'),{size:5}),5);
 assert.equal(gearQuantity(get('bailers'),{size:5}),3);
 assert.equal(gearQuantity(get('tents'),{size:5},{tentCapacity:3}),2);
 assert.equal(gearQuantity(get('bailers'),{size:5},{canoes:2}),2);
 assert.equal(gearQuantity(get('pfds'),{size:5},{items:{pfds:{needed:6}}}),6);
 assert.equal(gearProgress({size:5},{items:{pfds:{packed:4}}}).packed,0);
 assert.equal(gearProgress({size:5},{items:{pfds:{packed:5}}}).packed,1);
});
test('ingredient exclusions and vegan no-stove preference have usable options in every slot',()=>{
 for(const slot of mealSlots){
  const options=allowedRecipes(slot,{diet:'vegan',exclude:['gluten','milk'],noStove:true});
  assert(options.length,slot);
  assert(options.every(r=>r.vegan&&!r.allergens.includes('gluten')&&!r.allergens.includes('milk')));
 }
});
test('shopping totals scale, skipped meals disappear and chosen portions override group size',()=>{
 const plan={choices:{'0-breakfast':'oats','0-lunch':'none','0-dinner':'none','0-snack':'none'}};
 assert.equal(groceryList(plan,4,1).find(x=>x.id==='oats').amount,320);
 const custom={...plan,servings:{'0-breakfast':2}};
 assert.equal(groceryList(custom,4,1).find(x=>x.id==='oats').amount,160);
 assert.equal(getMeal(plan,0,'lunch'),null);
 assert.equal(groceryList({...plan,choices:{...plan.choices,'0-breakfast':'none'}},4,1).length,0);
});
test('excluded gear does not count as packed or required',()=>{
 const base=gearProgress({size:4},{});
 const excluded=gearProgress({size:4},{items:{tarp:{needed:0,packed:0}}});
 assert.equal(excluded.total,base.total-1);
 assert.equal(excluded.packed,0);
});
