import test from 'node:test';
import assert from 'node:assert/strict';
import {groceryDocument} from '../ui/grocery-export.js';
import {planReviewContext,planReviewed} from '../data/plan-reviews.js';
test('grocery download scales portions, includes packed amounts and excludes skipped meals safely',()=>{
 const state={trip:{name:'<Trip>',size:5,days:1,dateTbd:true},mealPlan:{choices:{'0-breakfast':'oats','0-lunch':'none','0-dinner':'none','0-snack':'none'},servings:{'0-breakfast':2},packed:{oats:80}},food:{dietary_needs:'<script>notes</script>'}};
 const before=structuredClone(state),html=groceryDocument(state);
 for(const value of ['160 g','80 g','&lt;Trip&gt;','&lt;script&gt;notes','Apple and raisin porridge','Departure date TBD'])assert(html.includes(value),value);
 assert(!html.includes('Wheat tortillas'));assert(!/<script|<iframe|<img|<link/i.test(html));assert.deepEqual(state,before);
 state.mealPlan.choices['0-breakfast']='none';assert(groceryDocument(state).includes('No meals included'));
});
test('a malformed legacy TBD flag cannot hide departure-date changes from reviews',()=>{
 const s={trip:{size:4,days:2,dateTbd:'false',date:'2027-07-15'},gearPlan:{items:{}},mealPlan:{},ui:{planReviews:{}}};
 for(const type of ['gear','food'])s.ui.planReviews[type]=planReviewContext(s,type);
 s.trip.date='2027-07-16';assert(!planReviewed(s,'gear'));assert(!planReviewed(s,'food'));
});
