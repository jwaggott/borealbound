import test from 'node:test';
import assert from 'node:assert/strict';
import {nonNegativeNumber} from '../data/numbers.js';
import {costSummary} from '../data/costs.js';
import {estimateContext,routeEstimate} from '../data/route-filters.js';
test('unknown numeric entries never turn into zero through coercion',()=>{
 for(const value of [null,undefined,false,true,[],{},'', ' ', '0x10',Infinity,NaN,'not entered',-1])assert.equal(nonNegativeNumber(value),null,String(value));
 for(const value of [0,'0','0.00'])assert.equal(nonNegativeNumber(value),0);
 assert.equal(nonNegativeNumber(' 2.5e2 '),250);assert.equal(nonNegativeNumber('1001',1000),null);
});
test('cost completion and route estimates reject malformed saved values',()=>{
 const costs={transport:false,permits:'0',rentals:'0',food:'50',other:'0'};
 assert.deepEqual(costSummary(costs,4),{entered:4,complete:false,total:50,perPerson:12.5});
 assert.equal(costSummary({...costs,transport:'1000001'},4).complete,false);
 const trip={size:'4',days:'2',start:'Toronto',dateTbd:true};
 assert.deepEqual(routeEstimate({...estimateContext(trip),roadKm:[],costPerPerson:' '},trip),{roadKm:null,costPerPerson:null});
});
