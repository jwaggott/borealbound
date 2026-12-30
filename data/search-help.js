import {routes,matchRoutes} from './routes.js';
import {routeEstimate} from './route-filters.js';

// Diagnose the current collection without changing the user's requirements.
export function emptySearchHelp(answers, matches, filters = {}, estimates = {}, trip = {}) {
  if (matches.length) {
    const distanceActive = filters.maxKm !== '' && filters.maxKm !== undefined && filters.maxKm !== null;
    const costActive = filters.maxCost !== '' && filters.maxCost !== undefined && filters.maxCost !== null;
    const unknown = matches.filter(({route}) => {
      const estimate = routeEstimate(estimates[route.id], trip);
      return (distanceActive && estimate.roadKm === null) || (costActive && estimate.costPerPerson === null);
    }).length;
    return {
      message: `${matches.length} route outlines fit your trip details, but the distance or cost filters hide them.${unknown && filters.includeUnknown === false ? ` ${unknown} have no current estimate for an active limit.` : ''}`,
      action: 'estimates',
    };
  }
  const regions = [...new Set(routes.filter(route => route.kind === 'route').map(route => route.region || 'Ontario'))];
  if (answers.region !== 'Anywhere in Canada' && !regions.includes(answers.region)) {
    return {message:`The researched route collection currently covers ${regions.join(' and ')}. There are no published route outlines for ${answers.region} in this collection yet.`,action:'preferences'};
  }
  if (answers.water === 'Rivers') {
    return {message:'There are no river-focused outlines in this collection. Mixed lake-and-river circuits are not treated as river-only trips.',action:'preferences'};
  }
  const regional=routes.filter(route=>route.kind==='route'&&(answers.region==='Anywhere in Canada'||(route.region||'Ontario')===answers.region));
  if(answers.water==='Lakes'&&regional.length&&!regional.some(route=>route.tags.water==='lakes'))return {message:'The researched outlines in this region include mixed lake-and-river travel. There is no lake-based outline for that preference in this collection yet.',action:'preferences'};
  const otherDurations = matchRoutes({...answers,days:undefined}).matches;
  if (otherDurations.length) {
    const durations = [...new Set(otherDurations.map(({route}) => route.planning.durationDays[0]===route.planning.durationDays[1]?String(route.planning.durationDays[0]):route.planning.durationDays.join('–')))];
    return {message:`The collection has no outline for your ${answers.days}-day trip with these preferences. Other matching outlines have published durations of ${durations.join(', ')} days. Keep your dates if they matter and research a different itinerary.`,action:'trip'};
  }
  const withCarries = matchRoutes({...answers,portages:'Not sure',maxPortageM:''}).matches;
  if (withCarries.length) {
    return {message:`${withCarries.length} outlines match your region and duration, but do not meet the carry requirements or lack the published carry information needed to check them. Review your requirements and the route sources before making a choice.`,action:'preferences'};
  }
  return {message:'This small researched collection has no route outline for that combination of trip length and preferences. Review the details or research an itinerary with the managing organisation.',action:'trip'};
}
