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
  sources:[{title:'Municipal route outline',url:highlands},{title:'Water trails planning and permits',url:'https://www.algonquinhighlands.ca/explore-play/backcountry-camping-and-canoeing/'}],reviewed:'2026-12-03'
 },
 {
  id:'herb-ernest-gun-raven',name:'Herb, Ernest, Gun and Raven Lakes',park:'Haliburton Highlands Water Trails',province:'Ontario',region:'Ontario',kind:'route',
  description:'A short published lake itinerary with several carries and a return journey.',
  facts:['The municipal outline lists 10 km over one or two days.','Three listed carries are 182, 72 and 343 m. Return by the same route.'],
  planning:{distanceKm:10,durationDays:[1,2],portageRequired:true,longestPortageM:343,portageDescription:'Three listed carries; repeat on return',access:'Herb, Raven or Deer Lake'},
  tags:{water:'lakes',style:'either'},cautions:['Confirm the chosen launch, campsite and current route conditions with the trails office.'],
  sources:[{title:'Municipal route outline',url:highlands},{title:'Water trails planning and permits',url:'https://www.algonquinhighlands.ca/explore-play/backcountry-camping-and-canoeing/'}],reviewed:'2026-12-03'
 },
 {
  id:'big-hawk-clear-red-pine-nunikani',name:'Big Hawk, Clear, Red Pine and Nunikani loop',park:'Haliburton Highlands Water Trails',province:'Ontario',region:'Ontario',kind:'route',
  description:'A published loop linking four lakes over a long weekend.',
  facts:['The municipality lists approximately 20 km and two to three days.','Four published carries range from 210 to 651 m.'],
  planning:{distanceKm:20,distanceApproximate:true,durationDays:[2,3],portageRequired:true,longestPortageM:651,portageDescription:'Four listed carries; water levels can change their use',access:'Big Hawk Lake, Little Hawk Lake or Kennisis Lake Dam'},
  tags:{water:'lakes',style:'moving'},cautions:['Check the current map, water levels and launch before setting an itinerary.'],
  sources:[{title:'Municipal route outline',url:highlands},{title:'Water trails planning and permits',url:'https://www.algonquinhighlands.ca/explore-play/backcountry-camping-and-canoeing/'}],reviewed:'2026-12-03'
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
 }
];
