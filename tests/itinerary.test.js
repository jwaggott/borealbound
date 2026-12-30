import test from 'node:test';
import assert from 'node:assert/strict';
import {itineraryDays,itineraryProgress,bookingContext,itineraryContinuityWarnings} from '../data/itinerary.js';
import {costSummary} from '../data/costs.js';
test('itineraries use calendar days and one fewer overnight, including leap years',()=>{
 const days=itineraryDays({days:3,date:'2028-02-28'});
 assert.deepEqual(days.map(day=>day.date),['2028-02-28','2028-02-29','2028-03-01']);
 assert.equal(days.filter(day=>day.overnight).length,2);assert.equal(days[2].campsite,null);
 assert.equal(itineraryDays({days:1,dateTbd:true})[0].date,null);
 assert.equal(itineraryDays({days:0}).length,0);assert.equal(itineraryDays({days:91}).length,0);
});
test('bookings require reconfirmation after date or campsite changes',()=>{
 const trip={days:3,date:'2027-07-15'};
 const plan={days:{0:{campsite:'Site 12',booking:'booked',bookingContext:bookingContext('2027-07-15','Site 12')}}};
 assert.equal(itineraryProgress(trip,plan).booked,1);
 assert.equal(itineraryProgress({...trip,date:'2027-07-16'},plan).booked,0);
 assert.equal(itineraryProgress(trip,{days:{0:{...plan.days[0],campsite:'Site 18'}}}).booked,0);
 assert.equal(itineraryDays({...trip,days:1},plan)[0].campsite,null);
 assert.equal(itineraryDays(trip,plan)[0].campsite,'Site 12');
});
test('costs separate unknown, partial and complete totals and handle zero explicitly',()=>{
 assert.equal(costSummary({},4).perPerson,null);assert.equal(costSummary({},4).complete,false);
 assert.equal(costSummary({transport:'125'},4).perPerson,31.25);
 assert.equal(costSummary({transport:'125'},4).complete,false);
 const full={transport:'125',permits:'50',rentals:'0',food:'100',other:'0'};
 assert.deepEqual(costSummary(full,4),{entered:5,complete:true,total:275,perPerson:68.75});
 assert.equal(costSummary({...full,other:'-2'},4).complete,false);
 assert.equal(costSummary(full,0).perPerson,null);
 assert.equal(costSummary({...full,food:'broken'},4).entered,4);
});

test('travel progress requires both ends and distinguishes missing distances from zero',()=>{
 const trip={days:3,dateTbd:true};
 const plan={days:{0:{start:'Launch',finish:'Camp',distanceKm:'7.5'},1:{start:'Camp',distanceKm:''},2:{start:'Rest camp',finish:'Rest camp',distanceKm:'0'}}};
 const progress=itineraryProgress(trip,plan);
 assert.equal(progress.travelDays,2);assert.equal(progress.distanceDays,2);assert.equal(progress.distanceKm,7.5);
 assert.equal(itineraryProgress(trip,{}).distanceDays,0);
 assert.equal(itineraryProgress(trip,{days:{0:{start:'  ',finish:'Camp'}}}).travelDays,0);
});

test('malformed saved paddling distances stay unknown instead of becoming zero',()=>{
 for(const value of [null,false,[],{},'  ',-1,1001,'NaN'])assert.equal(itineraryDays({days:1},{days:{0:{distanceKm:value}}})[0].distanceKm,null);
 assert.equal(itineraryDays({days:1},{days:{0:{distanceKm:0}}})[0].distanceKm,0);
});

test('invalid recovered durations do not create an invented daily itinerary',()=>{
 for(const days of [true,false,[],[2],{},'0x10',null,'',1.5,Infinity,-1])assert.deepEqual(itineraryDays({days}),[]);
 assert.equal(itineraryDays({days:'2'}).length,2);
});

test('daily connections compare entered labels without changing places or inventing geography',()=>{
 const trip={days:3},plan={days:{0:{finish:'Site 12',campsite:'Site 18'},1:{start:'Site 12',finish:'  NORTH  CAMP ',campsite:'North camp'},2:{start:'north camp'}}};
 const before=structuredClone(plan),warnings=itineraryContinuityWarnings(trip,plan);
 assert.equal(warnings.length,2);assert(warnings[0].startsWith('Day 1'));assert(warnings[1].startsWith('Day 2'));
 assert.deepEqual(plan,before);assert.deepEqual(itineraryContinuityWarnings(trip,{}),[]);
 plan.days[0].finish='Site 18';plan.days[1].start='site 18';assert.deepEqual(itineraryContinuityWarnings(trip,plan),[]);
});
