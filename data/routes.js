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

export const ROUTE_COLLECTION_VERSION='2026-12-03-routes-2';
export const routes=[...destinationProfiles.map(route=>({...route,kind:'destination',region:'Ontario'})),...publishedRoutes];

export function matchRoutes(answers, catalogue = routes) {
  const region=answers.region||'Ontario';
  const notes=[
    'The collection includes Ontario and Nova Scotia. Published route outlines are separate from broader destination profiles; neither confirms suitability or current conditions.',
    'Travel time, budget, group limits and travel dates have not been checked. No bookings or live conditions are checked.'
  ];
  if(!['Ontario','Atlantic Canada','Anywhere in Canada'].includes(region))return {matches:[],notes:['No researched routes in that region yet. Your entries are saved. The current collection covers Ontario and Nova Scotia.']};
  if(answers.water==='Rivers')return {matches:[],notes:['River-focused itineraries have not been researched for this collection. Your river preference is saved.']};
  if(answers.season==='Winter')return {matches:[],notes:['This collection covers open-water trips. Winter paddling has not been researched.']};
  const carryValue=answers.maxPortageM;
  const carryLimit=carryValue!==undefined&&carryValue!==null&&carryValue!==''&&Number.isFinite(Number(carryValue))?Math.max(0,Number(carryValue)):null;
  const avoidCarries=answers.portages==='Avoid portages'||carryLimit===0;
  const requestedDays=Number(answers.days)||null;
  if(avoidCarries||carryLimit!==null)notes.push('Only options with published carry information meeting your preference are included. Unknown carry lengths are not treated as zero.');
  notes.push('Published durations are planning outlines, not a pace or safety assessment. Profiles with no published duration still need an itinerary.');
  const matches=[];
  for(const route of catalogue){
    if(region!=='Anywhere in Canada'&&(route.region||'Ontario')!==region)continue;
    const planning=route.planning;
    if(avoidCarries&&planning?.portageRequired!==false)continue;
    if(carryLimit!==null&&(!Number.isFinite(planning?.longestPortageM)||planning.longestPortageM>carryLimit))continue;
    const duration=planning?.durationDays;
    if(requestedDays&&duration&&(requestedDays<duration[0]||requestedDays>duration[1]))continue;
    const reasons=[`In your selected region: ${route.province}.`,'Lake-based paddling; check the specific waters and conditions.'];
    let score=0;
    if(requestedDays&&duration){score+=3;reasons.push(`Published outline fits your ${requestedDays}-day window.`);}
    if(avoidCarries){score+=2;reasons.push('The published shoreline option avoids portages.');}
    else if(carryLimit!==null){score+=2;reasons.push(`Published longest carry is within your ${carryLimit} m limit.`);}
    if((answers.campstyle==='One basecamp'&&route.tags.style==='basecamp')||(answers.campstyle==='Move between campsites'&&route.tags.style==='moving')){
      score+=2;reasons.push(answers.campstyle==='One basecamp'?'Our editorial shortlist favours a basecamp approach here.':'Our editorial shortlist favours a travelling itinerary here.');
    }
    matches.push({route,reasons,score});
  }
  matches.sort((a,b)=>b.score-a.score||a.route.name.localeCompare(b.route.name));
  return {matches,notes};
}
