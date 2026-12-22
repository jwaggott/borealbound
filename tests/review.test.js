import test from 'node:test';
import assert from 'node:assert/strict';
import {selectedRouteReview,costReviewReasons} from '../data/review.js';
import {estimateContext} from '../data/route-filters.js';
import {ROUTE_COLLECTION_VERSION} from '../data/routes.js';
import {journalReport} from '../ui/report.js';
import {exportJournal} from '../ui/journal.js';
const makeState=()=>{
 const trip={size:4,days:2,dateTbd:true,experience:'days-2-3',portageExperience:'carry-250-499',movingWater:'ww-none',routeId:'herb-ernest-gun-raven'};
 return {trip,ui:{selectedRouteContext:estimateContext(trip),selectedRouteVersion:ROUTE_COLLECTION_VERSION},office:{transport:100,permits:50,rentals:0,food:50,other:0,estimateRouteId:trip.routeId,estimateContext:estimateContext(trip)},itineraries:{[trip.routeId]:{days:{0:{notes:'Keep this note'}}}},gearPlan:{items:{}},mealPlan:{},food:{}};
};
test('unchanged selected route and costs remain current',()=>{
 const state=makeState();assert.deepEqual(selectedRouteReview(state),[]);assert.deepEqual(costReviewReasons(state.office,state.trip),[]);
 state.gearPlan.items.pfds={packed:4};state.office.food=75;
 assert.deepEqual(selectedRouteReview(state),[]);
});
test('edited duration, preferences and research invalidate the saved route',()=>{
 const state=makeState();state.trip.days=4;
 assert(selectedRouteReview(state).some(reason=>reason.includes('outside')));
 state.trip.days=2;state.ui.routePreferences={portages:'Avoid portages'};
 assert(selectedRouteReview(state).some(reason=>reason.includes('preferences')));
 state.ui.routePreferences={};state.ui.selectedRouteVersion='old-collection';
 assert(selectedRouteReview(state).some(reason=>reason.includes('research')));
});
test('applied cost estimates require review after context or route changes without losing figures',()=>{
 const state=makeState();state.trip.size=6;state.trip.days=3;
 assert(costReviewReasons(state.office,state.trip).some(reason=>reason.includes('group size')&&reason.includes('trip length')));
 state.trip.routeId='st-nora-sherborne';assert(costReviewReasons(state.office,state.trip).some(reason=>reason.includes('different')));
 assert.equal(state.office.transport,100);
 delete state.office.estimateContext;assert(costReviewReasons(state.office,state.trip).some(reason=>reason.includes('older')));
});
test('unknown saved routes remain exportable with clear review reasons',()=>{
 const state=makeState();state.trip.routeId='removed-route';
 assert(selectedRouteReview(state).some(reason=>reason.includes('no longer')));
 const exported=exportJournal(state);assert.equal(exported.generatedPlan.selectedRoute,null);assert(exported.generatedPlan.review.route.length);
});
test('readable and JSON exports carry the same review requirements and preserve itinerary notes',()=>{
 const state=makeState();state.trip.days=3;
 const json=exportJournal(state);const html=journalReport(state);
 assert(json.generatedPlan.review.route.some(reason=>reason.includes('outside')));assert(json.generatedPlan.review.costs.length);
 assert(html.includes('Review selected route')&&html.includes('Review cost estimates'));
 assert(html.includes('Keep this note'));assert.equal(json.generatedPlan.itinerary[0].notes,'Keep this note');
});
