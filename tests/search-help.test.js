import test from 'node:test';
import assert from 'node:assert/strict';
import {emptySearchHelp} from '../data/search-help.js';
import {matchRoutes} from '../data/routes.js';
test('empty searches explain actual region, duration and water coverage',()=>{
 assert.match(emptySearchHelp({region:'Quebec'},[]).message,/no published route outlines for Quebec/i);
 assert.equal(emptySearchHelp({region:'Ontario',days:90},[]).action,'trip');
 assert.match(emptySearchHelp({region:'Ontario',water:'Rivers'},[]).message,/river-focused/);
});
test('estimate recovery distinguishes unknown estimates from trip matching',()=>{
 const answers={region:'Ontario',days:2};const matches=matchRoutes(answers).matches;
 const help=emptySearchHelp(answers,matches,{maxCost:'1',includeUnknown:false},{},answers);
 assert.equal(help.action,'estimates');assert.match(help.message,/no current estimate/);
});
