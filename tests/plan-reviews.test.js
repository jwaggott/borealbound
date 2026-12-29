import {recipes} from '../data/meals.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {planReviewContext,planReviewed,planReviewReasons} from '../data/plan-reviews.js';
import {exportJournal} from '../ui/journal.js';
import {journalReport} from '../ui/report.js';
const state=()=>({trip:{size:'4',days:'2',dateTbd:true},gearPlan:{items:{}},mealPlan:{choices:{},servings:{},packed:{},exclude:[]},food:{},office:{},gear:[],ui:{gearVisited:true,foodVisited:true,planReviews:{}}});
test('visits do not imply review; quantities invalidate review while packing does not',()=>{
 const s=state();assert.equal(planReviewed(s,'gear'),false);
 s.ui.planReviews.gear=planReviewContext(s,'gear');assert.equal(planReviewed(s,'gear'),true);
 s.gearPlan.items.pfds={packed:4};assert.equal(planReviewed(s,'gear'),true);
 s.gearPlan.items.pfds.needed=5;assert.equal(planReviewed(s,'gear'),false);
 assert.match(planReviewReasons(s,'gear')[0],/changed/);
 s.ui.planReviews.gear=planReviewContext(s,'gear');s.gearPlan.tentCapacity=3;assert.equal(planReviewed(s,'gear'),false);
 s.ui.planReviews.gear=planReviewContext(s,'gear');s.trip.size='6';assert.equal(planReviewed(s,'gear'),false);
});
test('menu changes invalidate food review and both exports explain the same status',()=>{
 const s=state();s.ui.planReviews.food=planReviewContext(s,'food');
 s.mealPlan.packed.oats=500;assert.equal(planReviewed(s,'food'),true);
 s.mealPlan.servings['0-breakfast']=2;assert.equal(planReviewed(s,'food'),false);
 const reason=planReviewReasons(s,'food')[0];
 assert.ok(exportJournal(s).generatedPlan.review.meals.includes(reason));assert.ok(journalReport(s).includes(reason));
 s.ui.planReviews.food=planReviewContext(s,'food');s.mealPlan.exclude=['milk'];assert.equal(planReviewed(s,'food'),false);
});

test('a changed recipe invalidates review even when its ID remains the same',()=>{
 const s=state();s.ui.planReviews.food=planReviewContext(s,'food');
 const ingredient=recipes.find(recipe=>recipe.id==='oats').ingredients[0],amount=ingredient.amount;
 try{ingredient.amount++;assert.equal(planReviewed(s,'food'),false);}finally{ingredient.amount=amount;}
 assert.equal(planReviewed(s,'food'),true);
});
