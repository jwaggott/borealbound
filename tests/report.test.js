import test from 'node:test';
import assert from 'node:assert/strict';
import {journalReport,reportDocument} from '../ui/report.js';
const state={trip:{name:'Practice <trip>',size:4,days:2,dateTbd:true,experience:'days-2-3',portageExperience:'carry-250-499',movingWater:'ww-none',routeId:'herb-ernest-gun-raven'},gearPlan:{items:{pfds:{packed:4,owner:'Sam & Alex'}}},mealPlan:{choices:{},packed:{oats:320}},office:{transport:125},food:{dietary_needs:'Check package labels'},itineraries:{'herb-ernest-gun-raven':{days:{0:{start:'Herb Lake',campsite:'Site 12',notes:'<script>alert(1)</script>'}}}}};
test('readable journal includes chosen route, daily plan, costs, equipment, recipes and groceries',()=>{
 const report=journalReport(state);
 for(const value of ['Herb, Ernest, Gun and Raven Lakes','Site 12','Costs and transportation','Entered subtotal','Gear and packing','Sam &amp; Alex','Meals and cooking','Cook the oats','Grocery list','320 g','Check package labels'])assert(report.includes(value),value);
 assert(report.includes('Not entered'));assert(report.includes('Unconfirmed'));
 assert(!report.includes('<script>'));assert(report.includes('&lt;script&gt;'));
 assert(!report.includes('Estimated group total'));
});
test('standalone document has no runtime dependencies and constrains active content',()=>{
 const report=reportDocument(state);
 assert(report.startsWith('<!doctype html>'));assert(report.includes('default-src \'none\''));
 assert(report.includes('<title>Practice &lt;trip&gt;</title>'));
 assert(!/<script|<iframe|<img\b|<link\b/i.test(report));
});
test('unfinished journals and older destination notes remain readable',()=>{
 const report=journalReport({trip:{destination:'Older destination'},gearPlan:{},mealPlan:{},office:{}});
 assert(report.includes('<strong>Draft:</strong>'));assert(report.includes('Older destination'));
 assert(report.includes('No route selected yet.')===false);
 assert(report.includes('Not estimated'));
});
