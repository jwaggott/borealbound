import test from 'node:test';
import assert from 'node:assert/strict';
import {missingTripFields,validDeparture,departureLabel,experienceLabel} from '../data/trip.js';
import {estimateContext,routeEstimate,filterEstimatedRoutes,preferenceAnswers} from '../data/route-filters.js';
const trip={group:'Friends',size:4,days:3,dateTbd:true,experience:'one-two',portageExperience:'pack',movingWater:'none',start:'Toronto'};
test('blank or vague legacy answers cannot submit a journal',()=>{
 assert(missingTripFields({}).length>=7);
 assert(missingTripFields({...trip,experience:'Experienced group'}).includes('overnight canoe trips completed'));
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
 assert.equal(experienceLabel('experience','one-two'),'1–2 overnight canoe trips');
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
