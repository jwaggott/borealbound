// Published outlines are starting references, not live route or campsite availability.
const highlands='https://www.algonquinhighlands.ca/explore-play/backcountry-camping-and-canoeing/canoe-routes/';
const keji='https://www.parcs.canada.ca/pn-np/ns/kejimkujik/activ/camping/arriere-back/ap-canoe-bc';
export const publishedRoutes=[
 {
  id:'st-nora-sherborne',name:'St. Nora to Sherborne Lake',park:'Haliburton Highlands Water Trails',province:'Ontario',region:'Ontario',kind:'route',
  description:'A published out-and-back outline with an overnight on connected lakes.',
  facts:['The municipality lists approximately 10 km and two days.','The published carry is 813 m, used again on return.'],
  planning:{distanceKm:10,distanceApproximate:true,durationDays:[2,2],portageRequired:true,longestPortageM:813,portageDescription:'813 m carry, repeated on return',access:'Frost Centre or Sherborne Lake'},
  tags:{water:'lakes',style:'either'},
  cautions:['The Sherborne access road is described as unsuitable for cars. Confirm current access.'],
  sources:[{title:'Municipal route outline',url:highlands},{title:'Water trails planning and permits',url:'https://www.algonquinhighlands.ca/explore-play/backcountry-camping-and-canoeing/'}],reviewed:'2026-12-21'
 },
 {
  id:'herb-ernest-gun-raven',name:'Herb, Ernest, Gun and Raven Lakes',park:'Haliburton Highlands Water Trails',province:'Ontario',region:'Ontario',kind:'route',
  description:'A short published lake itinerary with several carries and a return journey.',
  facts:['The municipal outline lists 10 km over one or two days.','Three listed carries are 182, 72 and 343 m. Return by the same route.'],
  planning:{distanceKm:10,durationDays:[1,2],portageRequired:true,longestPortageM:343,portageDescription:'Three listed carries; repeat on return',access:'Herb, Raven or Deer Lake'},
  tags:{water:'lakes',style:'either'},cautions:['Confirm the chosen launch, campsite and current route conditions with the trails office.'],
  sources:[{title:'Municipal route outline',url:highlands},{title:'Water trails planning and permits',url:'https://www.algonquinhighlands.ca/explore-play/backcountry-camping-and-canoeing/'}],reviewed:'2026-12-21'
 },
 {
  id:'big-hawk-clear-red-pine-nunikani',name:'Big Hawk, Clear, Red Pine and Nunikani loop',park:'Haliburton Highlands Water Trails',province:'Ontario',region:'Ontario',kind:'route',
  description:'A published loop linking four lakes over a long weekend.',
  facts:['The municipality lists approximately 20 km and two to three days.','Four published carries range from 210 to 651 m.'],
  planning:{distanceKm:20,distanceApproximate:true,durationDays:[2,3],portageRequired:true,longestPortageM:651,portageDescription:'Four listed carries; water levels can change their use',access:'Big Hawk Lake, Little Hawk Lake or Kennisis Lake Dam'},
  tags:{water:'lakes',style:'moving'},cautions:['Check the current map, water levels and launch before setting an itinerary.'],
  sources:[{title:'Municipal route outline',url:highlands},{title:'Water trails planning and permits',url:'https://www.algonquinhighlands.ca/explore-play/backcountry-camping-and-canoeing/'}],reviewed:'2026-12-21'
 },
 {
  id:'margaret-dan-mcewen',name:'Margaret, Dan, McEwen, Horse and Three Island Lakes',park:'Haliburton Highlands Water Trails',province:'Ontario',region:'Ontario',kind:'route',
  description:'A published small-lake route with a basecamp-and-explore option.',
  facts:['The municipality lists 9 km over one or two days.','Five listed carries are 338, 124, 213, 360 and 667 m.'],
  planning:{distanceKm:9,durationDays:[1,2],portageRequired:true,longestPortageM:667,portageDescription:'Five listed carries; longest 667 m',access:'Margaret Lake'},
  tags:{water:'lakes',style:'basecamp'},cautions:['Use Margaret Lake access; the municipality describes Dan Lake access road as unmaintained and not recommended for cars.','Portages bypass waterfalls on the Black River; follow the current map and do not paddle the falls.'],
  sources:[{title:'Municipal route outline',url:highlands},{title:'Water trails planning and permits',url:'https://www.algonquinhighlands.ca/explore-play/backcountry-camping-and-canoeing/'}],reviewed:'2026-12-21'
 },
 {
  id:'little-hawk-blackcat-clear',name:'Little Hawk, Blackcat, Clear and Big Hawk Lakes',park:'Haliburton Highlands Water Trails',province:'Ontario',region:'Ontario',kind:'route',
  description:'A two-day published lake route through Clear Lake Conservation Reserve.',
  facts:['The municipality lists 14 km over two days.','Six listed carries are 95, 97, 292, 70, 518 and 281 m.'],
  planning:{distanceKm:14,durationDays:[2,2],portageRequired:true,longestPortageM:518,portageDescription:'Six listed carries; longest 518 m',access:'Little Hawk Landing, 2029 Little Hawk Road'},
  tags:{water:'lakes',style:'moving'},cautions:['The municipality warns that winds can be strong on Little Hawk Lake.','Confirm the launch, campsites and conservation reserve guidance before departure.'],
  sources:[{title:'Municipal route outline',url:highlands},{title:'Water trails planning and permits',url:'https://www.algonquinhighlands.ca/explore-play/backcountry-camping-and-canoeing/'}],reviewed:'2026-12-21'
 },
 {
  id:'st-nora-kushog-sherborne',name:'St. Nora, Kushog, Kabakwa and Sherborne route',park:'Haliburton Highlands Water Trails',province:'Ontario',region:'Ontario',kind:'route',
  description:'A longer published route through Kabakwa, Saskatchewan, Big Brother and Big Hawk Lakes to Sherborne.',
  facts:['The municipality lists 24 km over two to four days.','Seven listed carries are 586, 1177, 107, 662, 1058, 212 and 291 m.'],
  planning:{distanceKm:24,durationDays:[2,4],portageRequired:true,longestPortageM:1177,portageDescription:'Seven listed carries; longest 1,177 m',access:'Frost Centre'},
  tags:{water:'lakes',style:'moving'},cautions:['One portage crosses Highway 35. The municipality calls for extreme caution at this crossing.','Confirm the full route and road crossing on the current map before planning daily travel.'],
  sources:[{title:'Municipal route outline',url:highlands},{title:'Water trails planning and permits',url:'https://www.algonquinhighlands.ca/explore-play/backcountry-camping-and-canoeing/'}],reviewed:'2026-12-21'
 },
 {
  id:'keji-big-dam-frozen-ocean',name:'Big Dam and Frozen Ocean',park:'Kejimkujik National Park and National Historic Site',province:'Nova Scotia',region:'Atlantic Canada',kind:'route',
  description:'A published circuit through lakes and connecting waters in Kejimkujik.',
  facts:['Parks Canada lists 26 km and suggests two or three days.','The outline includes seven portages.'],
  planning:{distanceKm:26,durationDays:[2,3],portageRequired:true,longestPortageM:null,portageDescription:'Seven carries; confirm lengths on the current map',access:'Big Dam Lake parking area via Portage Q'},
  tags:{water:'lakes',style:'moving'},cautions:['Check carry lengths, flowing-water sections, conditions and any shuttle arrangements before choosing an itinerary.'],
  sources:[{title:'Parks Canada route outlines',url:keji},{title:'Parks Canada paddling guidance',url:'https://parks.canada.ca/pn-np/ns/kejimkujik/activ/cano-kayak'}],reviewed:'2026-12-03'
 },
 {
  id:'keji-lake-shoreline',name:'Kejimkujik Lake shoreline',park:'Kejimkujik National Park and National Historic Site',province:'Nova Scotia',region:'Atlantic Canada',kind:'route',
  description:'A flexible shoreline exploration rather than a fixed-distance circuit.',
  facts:['Parks Canada describes shoreline and island exploration without portaging.'],
  planning:{distanceKm:null,durationDays:null,portageRequired:false,longestPortageM:0,portageDescription:'No carries in the published shoreline option',access:'Jakes Landing or Eel Weir below the lake'},
  tags:{water:'lakes',style:'either'},cautions:['Large-lake wind and waves remain important. Route length and camping need a separate itinerary.'],
  sources:[{title:'Parks Canada route outlines',url:keji},{title:'Parks Canada paddling guidance',url:'https://parks.canada.ca/pn-np/ns/kejimkujik/activ/cano-kayak'}],reviewed:'2026-12-03'
 },
 {
  id:'bowron-full-circuit',name:'Bowron Lake full canoe circuit',park:'Bowron Lake Park',province:'British Columbia',region:'Western Canada',kind:'route',
  description:'A remote canoe-and-portage circuit through lakes and connecting river sections in British Columbia. This outline is for the full circuit, not the shorter West Side trip.',
  facts:['BC Parks describes the full circuit as a 116 km chain of waterways and connecting land.','The park gives six to ten days for the full circuit.','BC Parks lists 10.8 km of portages in total; this is not the longest individual carry.'],
  planning:{distanceKm:116,distanceIncludesPortages:true,durationDays:[6,10],portageRequired:true,totalPortageKm:10.8,longestPortageM:null,portageDescription:'10.8 km of portages in total; individual lengths need map review',access:'Bowron Lake registration centre; the first circuit portage begins beside it'},
  tags:{water:'mixed',style:'moving'},
  cautions:['BC Parks calls for wilderness canoeing experience, boat control around river obstacles and practised capsize rescues. Trip length alone does not establish these skills.','The circuit includes fast-flowing Class I river sections, with high-volume water in flood. Review current river guidance, obstacles and conditions.','Cold lakes, wind, sudden storms and remote travel can delay the itinerary. There is no cellphone reception on the circuit.','Confirm current party-size rules, reservations, registration and orientation with BC Parks. Camping arrangements depend on the party type.'],
  booking:{url:'https://bcparks.ca/reservations/backcountry-camping/canoe-circuits/#bowron-lake-canoe-circuit',label:'Check circuit reservations and requirements with BC Parks'},
  sources:[{title:'BC Parks route and park information',url:'https://bcparks.ca/bowron-lake-park/'},{title:'BC Parks paddling and camping skills',url:'https://bcparks.ca/bowron-lake-park/paddling-camping-skills-bowron-lake-canoe-circuit'},{title:'BC Parks pre-trip booklet and access information',url:'https://nrs.objectstore.gov.bc.ca/kuwyyf/bowron_lake_canoe_circuit_brochure_cfd4cc7143.pdf'},{title:'Current BC Parks circuit reservations',url:'https://bcparks.ca/reservations/backcountry-camping/canoe-circuits/#bowron-lake-canoe-circuit'}],reviewed:'2026-12-30'
 }

];

for(const route of publishedRoutes.filter(route=>route.province==='Ontario')){
 route.booking={url:'https://www.algonquinhighlands.ca/explore-play/reserve-a-backcountry-campsite/',label:'Check campsites and book with the municipality'};
 route.sources.push({title:'Current conditions and notices',url:'https://www.algonquinhighlands.ca/explore-play/backcountry-camping-and-canoeing/notices-and-current-conditions/'},{title:'Camping rules and group arrangements',url:'https://www.algonquinhighlands.ca/explore-play/backcountry-camping-and-canoeing/faqs/'});
 route.cautions.push('Campsite permits are site- and date-specific. Check each campsite’s capacity and tent limit for your group; availability is not checked here.');
}
