import test from 'node:test';
import assert from 'node:assert/strict';
import {itineraryCopySuggestions} from '../data/itinerary.js';
test('itinerary shortcuts use entered places and never overwrite an existing start or finish',()=>{
 const trip={days:'3',dateTbd:true};
 const plan={days:{0:{start:'Launch',campsite:'Camp A'},1:{campsite:'Camp B'},2:{finish:'Take-out'}}};
 const before=structuredClone(plan);
 assert.deepEqual(itineraryCopySuggestions(trip,plan),[
  {day:0,field:'finish',value:'Camp A',sourceDay:1,sourceField:'campsite'},
  {day:1,field:'start',value:'Camp A',sourceDay:1,sourceField:'campsite'},
  {day:1,field:'finish',value:'Camp B',sourceDay:2,sourceField:'campsite'},
  {day:2,field:'start',value:'Camp B',sourceDay:2,sourceField:'campsite'}
 ]);
 assert.deepEqual(plan,before);
 plan.days[0].finish='Actual landing';plan.days[1].start='Different launch';
 const suggestions=itineraryCopySuggestions(trip,plan);
 assert.ok(!suggestions.some(item=>item.day===0||item.day===1&&item.field==='start'));
 delete plan.days[1].start;
 assert.deepEqual(itineraryCopySuggestions(trip,plan).find(item=>item.day===1&&item.field==='start'),{day:1,field:'start',value:'Actual landing',sourceDay:1,sourceField:'finish'});
});
test('empty, single-day and shortened itineraries never invent launch, campsite or take-out entries',()=>{
 assert.deepEqual(itineraryCopySuggestions({days:3},{}),[]);
 assert.deepEqual(itineraryCopySuggestions({days:1},{days:{0:{campsite:'Old camp'},1:{finish:'Old finish'}}}),[]);
 assert.deepEqual(itineraryCopySuggestions({days:0},{}),[]);
});
