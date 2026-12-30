import {missingAccessFields} from './access.js';
import {planReviewed} from './plan-reviews.js';
import {missingTripFields} from './trip.js';
import {routes} from './routes.js';
import {itineraryProgress,itineraryDays} from './itinerary.js';
import {costSummary} from './costs.js';
import {selectedRouteReview,costReviewReasons} from './review.js';

export function journalNextStep(state) {
  const trip=state.trip || {};
  if (missingTripFields(trip).length) return {title:'Tell us about your trip',text:'Add your group size, time on the water and experience to start comparing routes.',area:'trip',action:'Complete trip details'};
  const route=routes.find(candidate=>candidate.id===trip.routeId);
  if (!route) return {title:'Choose a route before packing',text:'Compare published distance, carries and access. Choose a route, then build the gear and meal plan around it.'};
  if (selectedRouteReview(state).length) return {title:'Recheck your selected route',text:'Trip details or research have changed. Review the warnings before continuing with this route.',view:'plan',action:'Review route changes'};
  const plan=state.itineraries?.[route.id];
  const accessMissing=missingAccessFields(plan);
  if(accessMissing.length)return {title:'Plan your launch and return',text:'Choose the access points and work out how people, boats and vehicles will get back.',view:'plan',action:'Plan launch and return',focusAccess:accessMissing[0]};
  const itinerary=itineraryProgress(trip,plan),days=itineraryDays(trip,plan);
  const missingCamp=days.find(day=>day.overnight&&!day.campsite.trim());
  const missingTravel=days.find(day=>!day.start.trim()||!day.finish.trim());
  if (itinerary.campsites<itinerary.nights) return {title:'Plan your overnight stops',text:`${itinerary.campsites} of ${itinerary.nights} overnight sites entered. Use current maps and campsite information to choose each stop.`,view:'plan',action:'Plan overnight stops',focus:{day:missingCamp.day-1,field:'campsite'}};
  if (itinerary.travelDays<itinerary.days) return {title:'Map out each day’s travel',text:`${itinerary.travelDays} of ${itinerary.days} days have a start and finish. Use a current map to connect the launch, overnight stops and take-out, allowing time for portages and breaks.`,view:'plan',action:'Plan daily travel',focus:{day:missingTravel.day-1,field:missingTravel.start.trim()?'finish':'start'}};
  if (!planReviewed(state,'gear')) return {title:'Review equipment needs',text:'Check the shared and personal equipment for your route before arranging rentals or packing.',area:'gear',action:'Review equipment'};
  if (!planReviewed(state,'food')) return {title:'Review the suggested menu',text:'The starter menu is a suggestion. Check meals, dietary requirements and quantities for your group.',area:'food',action:'Review meals'};
  if (!costSummary(state.office,trip.size).complete || costReviewReasons(state.office,trip).length) return {title:'Complete your cost estimate',text:'Review transport, permits, rentals, food and other costs. Enter zero only where no cost is expected.',area:'office',action:'Review costs'};
  return {title:'Review your trip before booking',text:'Recheck dates, campsites, access and current conditions. Filled-in planning sections do not confirm suitability or availability.',view:'plan',action:'Review trip plan'};
}
