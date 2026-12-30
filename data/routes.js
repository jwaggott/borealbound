import {tripCounts} from './trip.js';
import {nonNegativeNumber} from './numbers.js';
import {publishedRoutes} from './published-routes.js';
// Source facts are kept separate from editorial matching tags. No live availability data.
const destinationProfiles = [
  {
    id: 'bon-echo-joeperry', name: 'Joeperry and Pearson Lakes', park: 'Bon Echo Provincial Park', province: 'Ontario',
    description: 'Canoe-in camping on two lakes within Bon Echo. A place to research a lake-based trip rather than committing to a long circuit.',
    facts: ['Ontario Parks lists canoe-in campsites on Joeperry and Pearson Lakes.', 'Canoe rentals for registered Joeperry Lake campers are described by the park.'],
    tags: {water: 'lakes', style: 'basecamp'},
    cautions: ['Confirm the access carry, campsite location and rental arrangements with the park.', 'An exact itinerary and paddling distance still need to be chosen.'],
    sources: [
      {title: 'Ontario Parks camping information', url: 'https://www.ontarioparks.ca/park/bonecho/camping'},
      {title: 'Canoe rentals and facilities', url: 'https://www.ontarioparks.ca/park/bonecho/facilities'},
      {title: 'Park maps', url: 'https://www.ontarioparks.ca/park/bonecho/maps'}
    ], reviewed: '2026-12-03'
  },
  {
    id: 'kawartha-highlands', name: 'Kawartha Highlands lake network', park: 'Kawartha Highlands Provincial Park', province: 'Ontario',
    description: 'A canoe-access backcountry area in southern Ontario. Use the official canoe map to choose an access point and build a lake trip.',
    facts: ['Ontario Parks describes backcountry campsites accessible by canoe.', 'An interior camping permit is required.', 'The park offers a canoe route map through its office.'],
    tags: {water: 'lakes', style: 'either'},
    cautions: ['The network contains different trips; portages and distances depend on the route selected.', 'Confirm access, site availability and any motorboat activity for your chosen lakes.'],
    sources: [
      {title: 'Ontario Parks camping information', url: 'https://www.ontarioparks.ca/park/kawarthahighlands/camping'},
      {title: 'Paddling and route map information', url: 'https://www.ontarioparks.ca/park/kawarthahighlands/activities'},
      {title: 'Official park map', url: 'https://www.ontarioparks.ca/pdf/maps/kawarthahighlands/park_map.pdf'}
    ], reviewed: '2026-12-03'
  },
  {
    id: 'algonquin-network', name: 'Algonquin canoe network', park: 'Algonquin Provincial Park', province: 'Ontario',
    description: 'An extensive interconnected canoe network. Pick an access point and research a specific itinerary using the official canoe routes map.',
    facts: ['Ontario Parks describes more than 2,000 kilometres of canoe routes.', 'The official canoe map shows canoe connections, portages and backcountry campsites.'],
    tags: {water: 'lakes', style: 'moving'},
    cautions: ['The whole park is not one route or one difficulty level.', 'Choose daily distances, portages and campsites with current maps and park advice.'],
    sources: [
      {title: 'Ontario Parks backcountry information', url: 'https://www.ontarioparks.ca/park/algonquin/backcountry'},
      {title: 'Ontario Parks canoeing information', url: 'https://www.ontarioparks.ca/park/algonquin/backcountry/activities'},
      {title: 'Official canoe routes map', url: 'https://www.algonquinpark.on.ca/virtual/canoe_routes_map/'},
      {title: 'How the route network works', url: 'https://www.algonquinpark.on.ca/visit/camping/backcountry-canoe-trip-using-the-canoe-routes-network.php'}
    ], reviewed: '2026-12-03'
  }
];

export const ROUTE_COLLECTION_VERSION='2026-12-30-routes-4';
export const routes=[...destinationProfiles.map(route=>({...route,kind:'destination',region:'Ontario'})),...publishedRoutes];

export function matchRoutes(answers, catalogue = routes) {
  const region=answers.region||'Ontario';
  const outlines=catalogue.filter(route=>route.kind==='route'),provinces=[...new Set(outlines.map(route=>route.province))],regions=new Set(outlines.map(route=>route.region||'Ontario'));
  const notes=[
    `These are sourced route outlines in ${provinces.join(', ')}. Published durations and carries inform this shortlist; current conditions and campsite availability are not checked.`,
    'Travel time, budget, group limits and travel dates have not been checked. No bookings or live conditions are checked.'
  ];
  if(region!=='Anywhere in Canada'&&!regions.has(region))return {matches:[],notes:[`No researched routes in that region yet. Your entries are saved. The current collection covers ${provinces.join(', ')}.`]};
  if(answers.water==='Rivers'&&!outlines.some(route=>route.tags.water==='rivers'))return {matches:[],notes:['River-focused itineraries have not been researched for this collection. Your river preference is saved.']};
  if(answers.season==='Winter')return {matches:[],notes:['This collection covers open-water trips. Winter paddling has not been researched.']};
  const carryValue=answers.maxPortageM;
  const carryLimit=nonNegativeNumber(carryValue);
  const avoidCarries=answers.portages==='Avoid portages'||carryLimit===0;
  const requestedDays=tripCounts(answers).days;
  if(avoidCarries||carryLimit!==null)notes.push('Only options with published carry information meeting your preference are included. Unknown carry lengths are not treated as zero.');
  notes.push('Published durations are planning outlines, not a pace or safety assessment. Profiles with no published duration still need an itinerary.');
  const matches=[];
  const destinations=[];
  for(const route of catalogue){
    if(region!=='Anywhere in Canada'&&(route.region||'Ontario')!==region)continue;
    const planning=route.planning;
    if(answers.water==='Lakes'&&route.tags.water!=='lakes'||answers.water==='Rivers'&&route.tags.water!=='rivers')continue;
    if(route.kind==='destination'){if(!avoidCarries&&carryLimit===null)destinations.push(route);continue;}
    if(avoidCarries&&planning?.portageRequired!==false)continue;
    if(carryLimit!==null&&(!Number.isFinite(planning?.longestPortageM)||planning.longestPortageM>carryLimit))continue;
    const duration=planning?.durationDays;
    if(requestedDays&&duration&&(requestedDays<duration[0]||requestedDays>duration[1]))continue;
    const waterReason=route.tags.water==='mixed'?'Includes lakes and river sections; review the published river guidance and current conditions.':route.tags.water==='rivers'?'River-focused paddling; review current flows and route guidance.':'Lake-based paddling; check the specific waters and conditions.';
    const reasons=[`In your selected region: ${route.province}.`,waterReason];
    let score=0;
    if(answers.portages==='Some short carries'&&Number.isFinite(planning?.longestPortageM)){score-=Math.ceil(planning.longestPortageM/250);}
    if(requestedDays&&duration){score+=3;reasons.push(`Published outline fits your ${requestedDays}-day window.`);}
    const pastCarry=recordedCarryLimit(answers.portageExperience);
    if(pastCarry!==undefined&&planning?.longestPortageM>pastCarry)score-=Math.min(4,Math.ceil((planning.longestPortageM-pastCarry)/250));
    if(avoidCarries){score+=2;reasons.push('The published shoreline option avoids portages.');}
    else if(carryLimit!==null){score+=2;reasons.push(`Published longest carry is within your ${carryLimit} m limit.`);}
    if((answers.campstyle==='One basecamp'&&route.tags.style==='basecamp')||(answers.campstyle==='Move between campsites'&&route.tags.style==='moving')){
      score+=2;reasons.push(answers.campstyle==='One basecamp'?'Our editorial shortlist favours a basecamp approach here.':'Our editorial shortlist favours a travelling itinerary here.');
    }
    matches.push({route,reasons,score});
  }
  matches.sort((a,b)=>{
    if(answers.portages==='Some short carries'){
      const knownA=Number.isFinite(a.route.planning?.longestPortageM),knownB=Number.isFinite(b.route.planning?.longestPortageM);
      if(knownA!==knownB)return knownA?-1:1;
    }
    return b.score-a.score||a.route.name.localeCompare(b.route.name);
  });
  return {matches,destinations,notes};
}

function recordedCarryLimit(value){return {'carry-none':0,'carry-under-250':249,'carry-250-499':499,'carry-500-999':999,'carry-1000-1999':1999,'carry-2000-4999':4999,'carry-5000-plus':Infinity}[value];}
// Compare recorded history with published demands; this does not certify ability.
export function routeExperienceChecks(route,trip={}){
 const checks=[];
 const pastDays={'days-none':0,'days-1':1,'days-2-3':3,'days-4-7':7,'days-8-14':14,'days-15-29':29,'days-30-59':59,'days-60-plus':Infinity}[trip.experience];
 const pastCarry=recordedCarryLimit(trip.portageExperience);
 if(pastDays===0)checks.push('You have not recorded a completed canoe trip. Plan practice paddles and review this itinerary with an experienced trip leader.');
 else if(pastDays!==undefined&&Number(trip.days)>pastDays)checks.push('This plan is longer than the longest trip range you recorded. Review daily travel and rest days before choosing it.');
 if(pastCarry!==undefined&&Number.isFinite(route.planning?.longestPortageM)&&route.planning.longestPortageM>pastCarry)checks.push(`The published longest carry (${route.planning.longestPortageM} m) exceeds the portage range you recorded. Review the carry, load and group support.`);
 if(route.planning?.portageRequired&&!Number.isFinite(route.planning.longestPortageM))checks.push('The longest carry is unavailable in this collection. Check current map measurements before comparing the route with your carry limit or experience.');
 if(pastCarry===undefined&&route.planning?.portageRequired)checks.push('Your portage history is uncertain. Review the published carries before choosing this route.');
 if(!checks.length)checks.push('Your recorded experience does not establish suitability. Review wind, navigation, daily distance and the needs of everyone in the group.');
 return checks;
}
