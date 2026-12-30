import test from 'node:test';
import assert from 'node:assert/strict';
import {missingTripFields,validDeparture,departureLabel,experienceLabel,tripCounts} from '../data/trip.js';
import {estimateContext,routeEstimate,filterEstimatedRoutes,preferenceAnswers} from '../data/route-filters.js';
const trip={size:4,days:3,dateTbd:true,experience:'days-2-3',portageExperience:'carry-250-499',movingWater:'ww-none',start:'Toronto'};
test('blank or vague legacy answers cannot submit a journal',()=>{
 assert(missingTripFields({}).length>=6);
 assert(missingTripFields({...trip,experience:'Experienced group'}).includes('longest canoe trip completed'));
 assert.deepEqual(missingTripFields(trip),[]);
 assert(missingTripFields({...trip,size:0}).includes('group size'));
 assert(missingTripFields({...trip,days:''}).includes('days on the water'));
});
test('explicit TBD and valid dates work without a season or flexibility answer',()=>{
 assert.equal(departureLabel(trip),'Departure date TBD');
 assert(validDeparture('2027-07-15'));
 assert(!validDeparture('2027-02-30'));
 assert(missingTripFields({...trip,dateTbd:false,date:''}).includes('departure date or TBD'));
 assert.deepEqual(missingTripFields({...trip,dateTbd:false,date:'2027-07-15'}),[]);
 assert.equal(experienceLabel('experience','days-2-3'),'2–3 days');
});
test('post-result estimate filters distinguish unknown values from zero',()=>{
 const matches=[{route:{id:'a'}},{route:{id:'b'}},{route:{id:'c'}}];
 const estimates={a:{...estimateContext(trip),roadKm:100,costPerPerson:250},b:{...estimateContext(trip),roadKm:300,costPerPerson:100}};
 assert.deepEqual(filterEstimatedRoutes(matches,{maxKm:150,includeUnknown:false},estimates,trip).map(m=>m.route.id),['a']);
 assert.deepEqual(filterEstimatedRoutes(matches,{maxCost:150,includeUnknown:false},estimates,trip).map(m=>m.route.id),['b']);
 assert.deepEqual(filterEstimatedRoutes(matches,{maxKm:150,includeUnknown:true},estimates,trip).map(m=>m.route.id),['a','c']);
 assert.equal(routeEstimate({...estimateContext(trip),roadKm:'',costPerPerson:''},trip).roadKm,null);
 assert.equal(routeEstimate({...estimateContext(trip),roadKm:0,costPerPerson:0},trip).costPerPerson,0);
});
test('changing departure context invalidates the affected saved estimates',()=>{
 const saved={...estimateContext(trip),roadKm:100,costPerPerson:250};
 assert.equal(routeEstimate(saved,{...trip,start:'Ottawa'}).roadKm,null);
 assert.equal(routeEstimate(saved,{...trip,size:6}).costPerPerson,null);
 assert.equal(routeEstimate(saved,{...trip,size:6}).roadKm,100);
 const answers=preferenceAnswers({...trip,season:'Winter',maxDrive:2},{region:'Atlantic Canada'});
 assert.equal(answers.region,'Atlantic Canada');assert(!('season' in answers));assert(!('maxDrive' in answers));
});

test('recovered boolean and structured trip counts cannot bypass required details or validate cost estimates',()=>{
 for(const value of [true,false,[],[2],{},'0x10',null,'',1.5,Infinity,-1]){
  assert(missingTripFields({...trip,size:value}).includes('group size'),String(value));
  assert(missingTripFields({...trip,days:value}).includes('days on the water'),String(value));
  const broken={...trip,size:value};
  assert.equal(routeEstimate({...estimateContext(broken),costPerPerson:1},broken).costPerPerson,null);
 }
 assert.deepEqual(tripCounts({...trip,size:'5',days:'2'}),{people:5,days:2});
 assert.equal(estimateContext({...trip,dateTbd:'false',date:'2027-07-15'}).date,'2027-07-15');
});
