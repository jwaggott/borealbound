import test from 'node:test';
import assert from 'node:assert/strict';
import {allGear,gearQuantity,gearPacked,gearSetup,gearProgress,gearEntries,packingGroups} from '../data/equipment.js';
import {exportJournal} from '../ui/journal.js';
import {journalReport} from '../ui/report.js';
import {packingHandoffDocument} from '../ui/gear-handoff.js';
import {planReviewContext,planReviewed} from '../data/plan-reviews.js';
const pfd=allGear.find(item=>item.id==='pfds');
function state(){return {trip:{size:4,days:2,dateTbd:true,name:'Group trip'},gearPlan:{items:{}},mealPlan:{choices:{},exclude:[]},food:{},office:{},ui:{}};}
test('malformed gear overrides never hide suggested equipment or falsely count it packed',()=>{
 for(const value of [null,false,true,[],{},' ','0x10',Infinity,-1,1.5,1001]){
  assert.equal(gearQuantity(pfd,{size:4},{items:{pfds:{needed:value}}}),4,String(value));
  assert.equal(gearPacked(value),0,String(value));
 }
 assert.equal(gearQuantity(pfd,{size:4},{items:{pfds:{needed:'0'}}}),0);
 assert.equal(gearQuantity(pfd,{size:4},{items:{pfds:{source:'Not needed'}}}),0);
 assert.deepEqual(gearSetup({size:4},{canoes:true,tentCapacity:[]}),{canoes:2,tentCapacity:2});
 assert.equal(gearProgress({size:4},{items:{pfds:{packed:Infinity}}}).packed,0);
});
test('canonical equipment exports cannot be replaced by arbitrary raw metadata',()=>{
 const s=state();s.gearPlan.items.pfds={id:'wrong',name:'wrong',needed:false,packed:true,owner:42,source:'invented'};
 const row=exportJournal(s).generatedPlan.equipment.find(item=>item.id==='pfds');
 assert.equal(row.name,'PFDs or lifejackets');assert.equal(row.needed,4);assert.equal(row.packed,0);assert.equal(row.owner,'');assert.equal(row.source,'Not arranged');
 assert.equal(s.gearPlan.items.pfds.id,'wrong');assert.match(journalReport(s),/PFDs or lifejackets/);
});
test('handoff groups only included gear and escapes owners while preserving raw plans',()=>{
 const s=state();s.gearPlan.items={canoes:{owner:' Sam ',source:'Rent',packed:1},tarp:{needed:0},pfds:{owner:'<Alex>',packed:2}};
 const before=structuredClone(s),groups=packingGroups(s.trip,s.gearPlan);
 assert.equal(groups.at(-1).owner,'');assert.ok(!groups.flatMap(group=>group.items).some(item=>item.id==='tarp'));
 assert.equal(groups.find(group=>group.owner==='Sam').items[0].remaining,1);
 const html=packingHandoffDocument(s);assert.match(html,/&lt;Alex&gt;/);assert.doesNotMatch(html,/<Alex>/);assert.doesNotMatch(html,/<script/);assert.match(html,/still to pack/);assert.match(html,/Departure date TBD/);assert.deepEqual(s,before);
});
test('changing responsibility invalidates equipment review while marking packed does not',()=>{
 const s=state();s.ui.planReviews={gear:planReviewContext(s,'gear')};s.gearPlan.items.canoes={packed:1};assert.equal(planReviewed(s,'gear'),true);
 s.gearPlan.items.canoes.owner='Sam';assert.equal(planReviewed(s,'gear'),false);
 assert.equal(gearEntries(s.trip,s.gearPlan).find(item=>item.id==='canoes').owner,'Sam');
});
