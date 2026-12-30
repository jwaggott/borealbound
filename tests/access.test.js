import test from 'node:test';
import assert from 'node:assert/strict';
import {accessPlan,missingAccessFields,accessReviewReasons} from '../data/access.js';
import {itineraryCopySuggestions,itineraryAccessWarnings} from '../data/itinerary.js';
import {routes} from '../data/routes.js';
import {journalReport} from '../ui/report.js';
import {exportJournal} from '../ui/journal.js';
test('same-access plans derive the take-out without deleting a previous one-way arrangement',()=>{
 const plan={access:{launch:' Launch A ',returnType:'one-way',takeout:'Landing B',returnPlan:'Second vehicle',notes:'Parking pass'},days:{}};
 assert.deepEqual(missingAccessFields(plan),[]);
 const before=structuredClone(plan);assert.equal(accessPlan(plan).takeout,'Landing B');assert.deepEqual(plan,before);
 plan.access.returnType='same-access';assert.equal(accessPlan(plan).takeout,'Launch A');assert.equal(accessPlan(plan).returnPlan,'');assert.equal(plan.access.takeout,'Landing B');
 plan.access.returnType='';assert.equal(accessPlan(plan).takeout,'');assert.deepEqual(missingAccessFields(plan),['returnType']);
});
test('access is required after route selection, and malformed legacy values never become invented places',()=>{
 assert.deepEqual(missingAccessFields({}),['launch','returnType']);
 assert.deepEqual(missingAccessFields({access:{launch:'A',returnType:'one-way'}}),['takeout','returnPlan']);
 assert.deepEqual(accessPlan({access:{launch:42,takeout:{},returnType:'unknown',notes:false}}),{launch:'',takeout:'',returnType:'',returnPlan:'',notes:''});
 assert.equal(accessReviewReasons({}).length,2);
});
test('itinerary shortcuts use entered access points only for empty launch and final finish fields',()=>{
 const plan={access:{launch:'Launch',returnType:'one-way',takeout:'Landing',returnPlan:'Shuttle'},days:{0:{},1:{}}};
 const suggestions=itineraryCopySuggestions({days:2},plan);
 assert.deepEqual(suggestions,[{day:0,field:'start',value:'Launch',sourceField:'launch'},{day:1,field:'finish',value:'Landing',sourceField:'takeout'}]);
 plan.days[0].start='Manual start';plan.days[1].finish='Manual finish';assert.deepEqual(itineraryCopySuggestions({days:2},plan),[]);
});
test('JSON and readable exports share effective access facts while preserving legacy notes',()=>{
 const route=routes.find(route=>route.kind==='route');
 const state={trip:{routeId:route.id,size:2,days:2,dateTbd:true},office:{notes:'Legacy travel note'},food:{},gearPlan:{items:{}},mealPlan:{choices:{},exclude:[]},ui:{},itineraries:{[route.id]:{access:{launch:'<Launch>',returnType:'one-way',takeout:'Landing',returnPlan:'Pickup & shuttle',notes:'Parking permit'}}}};
 const data=exportJournal(state),html=journalReport(state);
 assert.deepEqual(data.generatedPlan.review.access,[]);assert.equal(data.generatedPlan.access.returnPlan,'Pickup & shuttle');
 assert.match(html,/&lt;Launch&gt;/);assert.match(html,/Pickup &amp; shuttle/);assert.match(html,/Legacy travel note/);assert.match(html,/Parking permit/);
 delete state.itineraries[route.id].access.returnPlan;assert.equal(exportJournal(state).generatedPlan.review.access.length,1);assert.match(journalReport(state),/Add return arrangement/);
});

test('changed access labels flag daily-plan differences without changing manual entries',()=>{
 const plan={access:{launch:'Our Launch',returnType:'one-way',takeout:'Landing',returnPlan:'Shuttle'},days:{0:{start:' our   launch '},1:{finish:'Landing'}}};
 assert.deepEqual(itineraryAccessWarnings({days:2},plan),[]);
 plan.access.launch='Different launch';plan.access.takeout='Another landing';
 const warnings=itineraryAccessWarnings({days:2},plan);assert.equal(warnings.length,2);assert.equal(plan.days[0].start,' our   launch ');assert.equal(plan.days[1].finish,'Landing');
});
