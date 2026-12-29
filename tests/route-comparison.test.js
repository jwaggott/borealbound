import test from 'node:test';
import assert from 'node:assert/strict';
import {comparedRoutes,comparisonMarkup} from '../ui/route-comparison.js';
const matches=Array.from({length:5},(_,id)=>({route:{id:String(id),name:'Route '+id}}));
test('comparison uses only current matching routes, ignores unknown IDs and caps at three',()=>{
 assert.deepEqual(comparedRoutes(matches,null),[]);
 assert.deepEqual(comparedRoutes(matches,['missing','2','2','4']).map(route=>route.id),['2','4']);
 assert.deepEqual(comparedRoutes(matches,['4','3','2','1']).map(route=>route.id),['1','2','3']);
 assert.equal(comparedRoutes([...matches,matches[0]],['0']).length,1);
});
test('comparison distinguishes unknown itinerary facts and escapes route data',()=>{
 assert.equal(comparisonMarkup([]),'');
 const html=comparisonMarkup([{id:'safe',name:'<script>test</script>',planning:{distanceKm:0,durationDays:[2,3],access:'A & B'}}]);
 assert.match(html,/0 km/);assert.match(html,/2–3 days/);assert.match(html,/Not published/);
 assert.match(html,/A &amp; B/);assert.doesNotMatch(html,/<script>/);
 assert.match(comparisonMarkup(matches.slice(0,1).map(item=>item.route)),/Depends on itinerary/);
});
