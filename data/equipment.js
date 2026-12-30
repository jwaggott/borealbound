import {tripCounts} from './trip.js';
import {nonNegativeNumber} from './numbers.js';
// Suggested planning quantities, not a complete equipment or legal compliance assessment.
export const gearSections = [
  {id:'water',title:'On the water',description:'Boats, paddles and the items kept with each canoe.',items:[
    ['canoes','Canoes','canoe','Use your actual boat capacity and loading plan. The starting estimate is two paddlers per canoe.'],
    ['paddles','Paddles','person','One properly sized paddle for each paddler.'],
    ['spare-paddles','Spare paddles','canoe','A usable replacement if a paddle breaks or is lost.'],
    ['pfds','PFDs or lifejackets','person','One appropriately sized, Canadian-approved device for each person. Wear it on the water.'],
    ['bailers','Bailers or manual pumps','canoe','Remove water from an open canoe. Check the equipment requirements for your craft.'],
    ['throw-lines','Buoyant heaving lines','canoe','Plan a line of at least 15 metres for each canoe and learn how to use it.'],
    ['whistles','Whistles','person','Keep a sound-signalling device accessible, rather than buried in a pack.']
  ]},
  {id:'sleep',title:'Shelter and sleep',description:'Enough sleeping space, dry insulation and protection from the ground.',items:[
    ['tents','Tents','tent','Divide the group by the sleeping capacity you enter. Include the correct poles, pegs and fly.'],
    ['bags','Sleeping bags','person','Choose insulation for the forecast overnight temperatures and keep it dry.'],
    ['mats','Sleeping mats','person','Ground insulation and cushioning for each sleeper.'],
    ['tarp','Rain tarp and cord','group','A shared dry area for camp tasks. Practise the setup before leaving.']
  ]},
  {id:'kitchen',title:'Cooking and water',description:'The equipment your suggested menu uses.',items:[
    ['stove','Camp stove','group','The suggested hot meals assume a working stove. Follow the manufacturer’s outdoor-use instructions.'],
    ['fuel','Compatible stove fuel','group','One planning entry for your fuel supply, not one canister. Calculate the amount from meals, stove use and conditions.'],
    ['pot','Cooking pot and lid','group','Choose capacity for the group portions shown in the meal plan.'],
    ['utensils','Eating bowl, mug and spoon set','person','A reusable eating set for each person.'],
    ['treatment','Water treatment system','group','A suitable filter or other treatment, used according to its instructions. Confirm a backup method.'],
    ['bottles','Refillable water bottles','person','Plan carrying capacity around the route and reliable water sources.'],
    ['food-storage','Food and scented-item storage','group','Arrange storage required by the park. An ordinary canoe barrel is not necessarily bear-resistant.']
  ]},
  {id:'clothes',title:'Clothing and dry storage',description:'Personal essentials to adapt to the season and weather.',items:[
    ['rain','Rain jacket and trousers set','person','A waterproof outer layer for paddling and time at camp.'],
    ['warm','Dry warm layer','person','Keep a warm layer protected for camp and changes in the weather.'],
    ['shoes','Secure paddling footwear','person','Footwear that stays on and suits landings and carries.'],
    ['drybags','Dry bag or waterproof pack liner','person','Protect sleeping gear, clothing and other items that must stay dry.'],
    ['sun','Sun and insect protection set','person','Hat, sunscreen and appropriate insect protection for your season and destination.']
  ]},
  {id:'navigation',title:'Navigation and emergencies',description:'Make a route-specific plan with someone who has the appropriate skills.',items:[
    ['map','Current route map and compass set','group','Carry a suitable map and know how to navigate. A destination profile is not a navigation map.'],
    ['light','Headlamp and spare power','person','A personal light for camp and unexpected delays. Check separate navigation-light requirements.'],
    ['firstaid','First aid kit','group','Adapt its contents and medications to the group, trip length and relevant training.'],
    ['repair','Canoe and gear repair kit','group','Repair materials suited to your boats, shelter and stove.'],
    ['comms','Emergency communication arrangement','group','Confirm a way to call for help where you are going; do not assume mobile service.']
  ]},
  {id:'camp',title:'Camp care and paperwork',description:'Small items and arrangements that are easy to miss.',items:[
    ['hygiene','Toiletries and hand-cleaning kit','person','Personal supplies, including menstrual products where needed. Follow park waste rules.'],
    ['waste','Waste bags and cleaning kit','group','Pack out waste and clean up according to park guidance.'],
    ['permits','Permits and reservation details','group','Carry required confirmation and check local rules before departure.'],
    ['trip-contact','Trip plan left with a contact','group','Share your intended route, return time and overdue-response plan with a trusted person.']
  ]}
];
export const allGear = gearSections.flatMap(section=>section.items.map(([id,name,basis,why])=>({id,name,basis,why,section:section.id})));
const count=(value,max)=>{const amount=nonNegativeNumber(value,max);return Number.isInteger(amount)?amount:null;};
export function groupNumbers(trip={}) {
 const {people,days}=tripCounts(trip);
 return {people:people!==null&&people>0?people:4,days:days!==null&&days>0?days:3};
}
export function gearSetup(trip,plan={}){
 const {people}=groupNumbers(trip),boats=count(plan.canoes,100),places=count(plan.tentCapacity,20);
 return {canoes:boats!==null&&boats>0?boats:Math.ceil(people/2),tentCapacity:places!==null&&places>0?places:2};
}
export function gearQuantity(item,trip,plan={}) {
 const {people}=groupNumbers(trip),{canoes,tentCapacity}=gearSetup(trip,plan);
 const base={person:people,canoe:canoes,tent:Math.ceil(people/tentCapacity),group:1}[item.basis];
 const saved=plan.items?.[item.id];
 if(saved?.source==='Not needed')return 0;
 return count(saved?.needed,1000)??base;
}
export function gearPacked(value){return count(value,1000)??0;}
export function gearEntries(trip,plan={}){
 const sources=['Not arranged','Already own','Borrow','Rent','Buy','Not needed'];
 return allGear.map(item=>{
  const saved=plan.items?.[item.id]||{},needed=gearQuantity(item,trip,plan),packed=gearPacked(saved.packed);
  return {...item,needed,packed,remaining:Math.max(0,needed-packed),source:sources.includes(saved.source)?saved.source:'Not arranged',owner:typeof saved.owner==='string'?saved.owner.trim():''};
 });
}
export function gearProgress(trip,plan={}) {
 const included=gearEntries(trip,plan).filter(item=>item.needed>0);
 return {packed:included.filter(item=>item.remaining===0).length,total:included.length};
}
export function packingGroups(trip,plan={}){
 const groups=new Map();
 for(const item of gearEntries(trip,plan).filter(item=>item.needed>0)){
  if(!groups.has(item.owner))groups.set(item.owner,[]);
  groups.get(item.owner).push(item);
 }
 return [...groups].map(([owner,items])=>({owner,items})).sort((a,b)=>!a.owner?1:!b.owner?-1:a.owner.localeCompare(b.owner));
}
export const gearSources=[
  {title:'Ontario Parks packing checklist',url:'https://www.ontarioparks.ca/ambassadors/campingessentials/campingchecklist'},
  {title:'Ontario Parks backcountry guidance',url:'https://www.ontarioparks.ca/backcountry/safetyandetiquette'},
  {title:'Transport Canada boating guide',url:'https://tc.canada.ca/sites/default/files/2026-10/tp-511-boating-guide-2026-en-acc.pdf'}
];
