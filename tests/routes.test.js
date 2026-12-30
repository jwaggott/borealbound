import test from 'node:test';
import assert from 'node:assert/strict';
import {routes, matchRoutes, routeExperienceChecks} from '../data/routes.js';
test('unsupported requests return no fabricated substitutes',()=>{
 for(const answers of [{region:'Quebec'},{water:'Rivers'},{season:'Winter'}]) {
  const result=matchRoutes(answers);
  assert.equal(result.matches.length,0);
  assert(result.notes.length);
 }
});
test('style preferences order the sourced collection without claiming suitability',()=>{
 assert.equal(matchRoutes({campstyle:'One basecamp'}).matches[0].route.tags.style,'basecamp');
 assert.equal(matchRoutes({campstyle:'Move between campsites'}).matches[0].route.tags.style,'moving');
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
 assert(results.every(x=>x.route.kind==='route'));
 assert.equal(matchRoutes({region:'Ontario',days:3}).destinations.length,3);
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

test('six Ontario routes have published itinerary facts and booking links',()=>{
 const ontario=routes.filter(r=>r.kind==='route'&&r.province==='Ontario');
 assert.equal(ontario.length,6);
 for(const route of ontario){assert(route.planning.distanceKm>0);assert(route.planning.longestPortageM>0);assert(route.planning.durationDays.length===2);assert(route.booking.url.startsWith('https:'));assert.equal(route.reviewed,'2026-12-21');}
 assert.equal(matchRoutes({region:'Ontario',days:30}).matches.length,0);
});
test('experience checks identify extended trip lengths and carries without claiming suitability',()=>{
 const route=routes.find(r=>r.id==='st-nora-sherborne');
 const checks=routeExperienceChecks(route,{days:4,experience:'days-2-3',portageExperience:'carry-250-499'});
 assert(checks.some(s=>s.includes('longer')));assert(checks.some(s=>s.includes('813 m')));
 assert(routeExperienceChecks(route,{days:2,experience:'days-30-59',portageExperience:'carry-5000-plus'}).some(s=>s.includes('does not establish suitability')));
 assert(routeExperienceChecks(route,{experience:'days-none',portageExperience:'carry-none'}).some(s=>s.includes('practice paddles')));
});

test('recorded carry history orders routes without excluding all unfamiliar carries',()=>{
 const matched=matchRoutes({region:'Ontario',days:2,portageExperience:'carry-none'}).matches;
 assert.equal(matched[0].route.id,'herb-ernest-gun-raven');assert.equal(matched.length,6);
});

test('short-carry preferences do not rank missing carry measurements as zero',()=>{
 const result=matchRoutes({region:'Anywhere in Canada',days:3,portages:'Some short carries'});
 const unknown=result.matches.findIndex(({route})=>!Number.isFinite(route.planning.longestPortageM));
 assert.ok(unknown>=0);
 assert.ok(result.matches.slice(unknown).every(({route})=>!Number.isFinite(route.planning.longestPortageM)));
 const route=result.matches[unknown].route;
 assert.ok(routeExperienceChecks(route,{portageExperience:'carry-1000-1999'}).some(note=>note.includes('unavailable')));
 const malformed=matchRoutes({region:'Ontario',days:2,maxPortageM:false});
 assert.ok(malformed.matches.length>0);
});

test('Bowron full circuit uses official duration, mixed waterways and aggregate portage facts honestly',()=>{
 const route=routes.find(route=>route.id==='bowron-full-circuit');
 assert.equal(route.planning.distanceKm,116);assert.equal(route.planning.distanceIncludesPortages,true);assert.equal(route.planning.totalPortageKm,10.8);assert.equal(route.planning.longestPortageM,null);
 assert.deepEqual(route.planning.durationDays,[6,10]);assert.equal(route.tags.water,'mixed');
 const result=matchRoutes({region:'Western Canada',days:7,water:'Either'});assert.equal(result.matches.length,1);assert.equal(result.matches[0].route.id,route.id);
 assert.ok(result.matches[0].reasons.some(reason=>reason.includes('river sections')));
 assert.equal(matchRoutes({region:'Western Canada',days:3}).matches.length,0);
 assert.equal(matchRoutes({region:'Western Canada',days:7,water:'Lakes'}).matches.length,0);
 assert.equal(matchRoutes({region:'Western Canada',days:7,maxPortageM:20000}).matches.length,0);
 assert.ok(route.cautions.some(note=>note.includes('wilderness')));assert.ok(route.cautions.some(note=>note.includes('Class I')));
});
