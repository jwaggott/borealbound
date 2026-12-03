// Source facts are kept separate from editorial matching tags. No live availability data.
export const routes = [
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

export function matchRoutes(answers, catalogue = routes) {
  const notes = ['This first collection covers three Ontario destinations. Matches are places to research, not verified itineraries or a judgement of your group’s ability.', 'Travel time, budget, group limits, portage limits and dates have not been checked against these destinations. No bookings or live conditions are checked.'];
  if (answers.region && !['Ontario', 'Anywhere in Canada'].includes(answers.region)) {
    return {matches: [], notes: ['We do not have researched destinations in that region yet. Your answers are saved. Try Ontario or keep planning your own destination.']};
  }
  if (answers.water === 'Rivers') return {matches: [], notes: ['This starter collection covers lake-based trips. River itineraries need further research and are not included yet. Your river preference has been saved.']};
  if (answers.season === 'Winter') return {matches: [], notes: ['This collection is for open-water canoe trips. We have not researched winter paddling options. Your answers are saved.']};
  const matches = catalogue.map(route => {
    const reasons = ['Research collection covers Ontario.', 'Lake-based canoe planning.'];
    let score = 0;
    if (answers.water === 'Lakes') score += 1;
    if ((answers.campstyle === 'One basecamp' && route.tags.style === 'basecamp') || (answers.campstyle === 'Move between campsites' && route.tags.style === 'moving')) {
      score += 2;
      reasons.push(answers.campstyle === 'One basecamp' ? 'Our editorial shortlist favours a basecamp approach here.' : 'Our editorial shortlist favours researching a travelling itinerary here.');
    }
    return {route, reasons, score};
  }).sort((a, b) => b.score - a.score || a.route.name.localeCompare(b.route.name));
  return {matches, notes};
}
