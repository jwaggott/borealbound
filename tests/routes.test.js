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
