import {planReviewContext} from '../data/plan-reviews.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {journalNextStep} from '../data/planning-next.js';
import {routes,ROUTE_COLLECTION_VERSION} from '../data/routes.js';
import {estimateContext} from '../data/route-filters.js';
const route=routes.find(route=>route.kind==='route'&&route.planning.durationDays.includes(2));
function planned(){
 const trip={size:'4',days:'2',dateTbd:true,experience:'days-2-3',portageExperience:'carry-1000-1999',movingWater:'ww-none',routeId:route.id};
 return {trip,ui:{selectedRouteContext:estimateContext(trip),selectedRouteVersion:ROUTE_COLLECTION_VERSION},itineraries:{[route.id]:{access:{launch:'Launch',returnType:'same-access'}}},office:{}};
}
test('guidance starts with details and route choice',()=>{
 assert.equal(journalNextStep({trip:{}}).area,'trip');
 const state=planned();delete state.trip.routeId;
 assert.match(journalNextStep(state).title,/Choose a route/);
});
test('selected route changes are reviewed before packing or food',()=>{
 const state=planned();state.trip.days='90';
 assert.match(journalNextStep(state).title,/Recheck/);
});
test('overnight stops precede optional equipment and menu review',()=>{
 const state=planned();assert.equal(journalNextStep(state).view,'plan');
 assert.deepEqual(journalNextStep(state).focus,{day:0,field:'campsite'});
 state.itineraries[route.id]={...state.itineraries[route.id],days:{0:{campsite:'Example site'}}};
 assert.match(journalNextStep(state).title,/Map out/);
 assert.deepEqual(journalNextStep(state).focus,{day:0,field:'start'});
 state.itineraries[route.id].days={0:{start:'Launch',finish:'Camp',campsite:'Example site'},1:{start:'Camp',finish:'Take-out'}};
 assert.equal(journalNextStep(state).area,'gear');
 state.ui.planReviews={gear:planReviewContext(state,'gear')};assert.equal(journalNextStep(state).area,'food');
 state.ui.planReviews.food=planReviewContext(state,'food');assert.equal(journalNextStep(state).area,'office');
});

test('access guidance starts with launch, then finish choice and the one-way return arrangement',()=>{
 const state=planned();delete state.itineraries[route.id].access;
 assert.equal(journalNextStep(state).focusAccess,'launch');
 state.itineraries[route.id].access={launch:'Launch'};assert.equal(journalNextStep(state).focusAccess,'returnType');
 state.itineraries[route.id].access.returnType='one-way';assert.equal(journalNextStep(state).focusAccess,'takeout');
 state.itineraries[route.id].access.takeout='Landing';assert.equal(journalNextStep(state).focusAccess,'returnPlan');
 state.itineraries[route.id].access.returnType='same-access';assert.equal(journalNextStep(state).focus.field,'campsite');
});
