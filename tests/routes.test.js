import test from 'node:test';
import assert from 'node:assert/strict';
import {routes, matchRoutes} from '../data/routes.js';
test('unsupported requests return no fabricated substitutes',()=>{
 for(const answers of [{region:'Quebec'},{water:'Rivers'},{season:'Winter'}]) {
  const result=matchRoutes(answers);
  assert.equal(result.matches.length,0);
  assert(result.notes.length);
 }
});
test('style preferences order the sourced collection without claiming suitability',()=>{
 assert.equal(matchRoutes({campstyle:'One basecamp'}).matches[0].route.id,'bon-echo-joeperry');
 assert.equal(matchRoutes({campstyle:'Move between campsites'}).matches[0].route.id,'algonquin-network');
 assert(matchRoutes({budget:'1',maxDrive:'0'}).notes.some(n=>n.includes('not been checked')));
});
test('every destination has a unique ID, source links and review date',()=>{
 assert.equal(new Set(routes.map(r=>r.id)).size,routes.length);
 for(const route of routes){assert(route.sources.length>=2);assert.match(route.reviewed,/^\d{4}-\d{2}-\d{2}$/);for(const s of route.sources)assert.equal(new URL(s.url).protocol,'https:');}
});

test('published durations are checked without pretending broad profiles have fixed lengths',()=>{
 const results=matchRoutes({region:'Ontario',days:3}).matches;
 assert(results.some(x=>x.route.id==='big-hawk-clear-red-pine-nunikani'));
 assert(!results.some(x=>x.route.id==='st-nora-sherborne'));
 assert(results.some(x=>x.route.kind==='destination'));
});
test('carry limits exclude unknown lengths and do not treat them as zero',()=>{
 const results=matchRoutes({region:'Ontario',days:2,maxPortageM:350}).matches;
 assert.equal(results.length,1);
 assert.equal(results[0].route.id,'herb-ernest-gun-raven');
 assert.equal(matchRoutes({region:'Ontario',days:2,portages:'Avoid portages'}).matches.length,0);
 const atlantic=matchRoutes({region:'Atlantic Canada',days:3,maxPortageM:0}).matches;
 assert.equal(atlantic.length,1);assert.equal(atlantic[0].route.id,'keji-lake-shoreline');
});
test('lake dimensions are not substituted for route distance',()=>{
 const lake=routes.find(route=>route.id==='keji-lake-shoreline');
 assert.equal(lake.planning.distanceKm,null);
 assert.equal(lake.planning.durationDays,null);
});
