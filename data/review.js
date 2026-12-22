import {routes,matchRoutes,ROUTE_COLLECTION_VERSION} from './routes.js';
import {preferenceAnswers,estimateContext} from './route-filters.js';
import {missingTripFields} from './trip.js';
export const contextChanges=(before,trip)=>{
 const now=estimateContext(trip);
 return [['origin','starting town'],['people','group size'],['days','trip length'],['date','departure date']].filter(([key])=>before[key]!==now[key]).map(([,label])=>label);
};
export function selectedRouteReview(state){
 const route=routes.find(route=>route.id===state.trip?.routeId);if(!route)return state.trip?.routeId?['This saved route is no longer in the current collection. Choose a researched route again.']:[];
 const reasons=[];const trip=state.trip||{};const ui=state.ui||{};
 if(missingTripFields(trip).length)reasons.push('Complete the required trip details before rechecking this route.');
 const duration=route.planning?.durationDays;
 if(duration&&Number(trip.days)&&(Number(trip.days)<duration[0]||Number(trip.days)>duration[1]))reasons.push(`Your ${Number(trip.days)}-day plan is outside this route’s published ${duration[0]===duration[1]?duration[0]:duration.join('–')}-day outline.`);
 else if(!matchRoutes(preferenceAnswers(trip,ui.routePreferences)).matches.some(match=>match.route.id===route.id))reasons.push('This choice does not match your current region, water or portage preferences.');
 const context=ui.selectedRouteContext||(ui.journalSnapshot?.trip?estimateContext(ui.journalSnapshot.trip):null);
 if(context){const changed=contextChanges(context,trip);if(changed.length)reasons.push('Changed since this route was chosen: '+changed.join(', ')+'.');}
 else reasons.push('This saved route has not been checked against the current trip details.');
 const version=ui.selectedRouteVersion||ui.routeCollectionVersion;
 if(version!==ROUTE_COLLECTION_VERSION)reasons.push('The route research has changed since this choice was saved.');
 return reasons;
}
export function costReviewReasons(office={},trip={}){
 if(!office.estimateRouteId)return [];
 const reasons=[];
 if(office.estimateRouteId!==trip.routeId)reasons.push('These amounts came from a different selected route.');
 if(!office.estimateContext)reasons.push('This older estimate has no saved date, duration or group context.');
 else {const changed=contextChanges(office.estimateContext,trip);if(changed.length)reasons.push('Review costs after changes to your '+changed.join(', ')+'.');}
 return reasons;
}
