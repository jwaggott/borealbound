import {routes,matchRoutes,ROUTE_COLLECTION_VERSION} from '../data/routes.js';
import {allGear,gearQuantity,gearProgress,groupNumbers} from '../data/equipment.js';
import {groceryList,quantityLabel,mealSlots,getMeal,mealServings} from '../data/meals.js';
import {mealSummary} from './meals.js';
import {escape as e,sourceLinks} from './shared.js';
function routeFacts(route){
 const p=route.planning;if(!p)return '<p class="form-note">Route length, duration and carries depend on the itinerary you choose.</p>';
 const distance=p.distanceKm?`${p.distanceApproximate?'About ':''}${p.distanceKm} km`:'Depends on itinerary';
 const duration=p.durationDays?(p.durationDays[0]===p.durationDays[1]?`${p.durationDays[0]} days`:`${p.durationDays[0]}–${p.durationDays[1]} days`):'Not fixed';
 return `<dl class="route-facts"><div><dt>Published distance</dt><dd>${distance}</dd></div><div><dt>Published duration</dt><dd>${duration}</dd></div><div><dt>Portages</dt><dd>${e(p.portageDescription)}</dd></div><div><dt>Access</dt><dd>${e(p.access)}</dd></div></dl>`;
}
export function journalInput(state){
 const {destination,routeId,...trip}=state.trip;
 return {trip,gearPlan:state.gearPlan,mealPlan:state.mealPlan,food:state.food,office:state.office};
}
export const journalSignature=state=>JSON.stringify(journalInput(state));
export function exportJournal(state){
 const {people,days}=groupNumbers(state.trip);
 return {...state,version:2,generatedPlan:{equipment:allGear.map(item=>({id:item.id,name:item.name,needed:gearQuantity(item,state.trip,state.gearPlan),packed:Number(state.gearPlan.items?.[item.id]?.packed||0),why:item.why,...state.gearPlan.items?.[item.id]})),meals:Array.from({length:days},(_,day)=>({day:day+1,meals:mealSlots.map(slot=>{const recipe=getMeal(state.mealPlan,day,slot);return {slot,recipe:recipe?.name||null,people:mealServings(state.mealPlan,`${day}-${slot}`,people)};})})),groceries:groceryList(state.mealPlan,people,days)}};
}
export function renderJournal({content,state,save,onSelect}){
 function draw(){
  const {people,days}=groupNumbers(state.trip);const progress=gearProgress(state.trip,state.gearPlan);
  const chosen=routes.find(route=>route.id===state.trip.routeId);
  const sum=['transport','permits','rentals','food','other'].reduce((n,k)=>n+(Number(state.office[k])||0),0);
  const money=n=>n.toLocaleString('en-CA',{style:'currency',currency:'CAD'});
  const sent=Boolean(state.ui.journalSnapshot?.trip);
  const changed=sent&&state.ui.submittedSignature!==journalSignature(state);
  const ready=Boolean(state.ui.tripComplete||state.trip.destination);
  const researchChanged=sent&&state.ui.routeCollectionVersion!==ROUTE_COLLECTION_VERSION;
  const view=state.ui.journalView||'review';
  content.innerHTML=`<p class="eyebrow">Your journal</p><h1>${e(state.trip.name||'Ready to find a trip?')}</h1><p class="intro">Check your entries, then send the journal to build a trip shortlist. You can change the plan and send it again.</p>
   <nav class="section-nav" aria-label="Journal views"><button data-journal-view="review" ${view==='review'?'aria-current="page"':''}>Journal entries</button>${sent?`<button data-journal-view="results" ${view==='results'?'aria-current="page"':''}>Trip suggestions</button>`:''}</nav>
   ${researchChanged?'<p class="research-note">The route collection has been updated. Send your journal again to refresh the research.</p>':''}
   ${changed?'<p class="research-note">Your journal has changed since it was last sent. Send it again to refresh the suggestions.</p>':''}
   ${view==='review'?`<div class="journal-entries"><section><div class="entry-heading"><h2>Trip details</h2><button class="text-button" data-next="trip">Edit trip</button></div><dl class="journal-facts"><div><dt>Group</dt><dd>${people} people · ${e(state.trip.group||'Not specified')}</dd></div><div><dt>Time</dt><dd>${days} days · ${e(state.trip.date||state.trip.season||'Dates flexible')}</dd></div><div><dt>Starting from</dt><dd>${e(state.trip.start||'Not specified')}</dd></div><div><dt>Experience</dt><dd>${e(state.trip.experience||'Not specified')}</dd></div><div><dt>Preferences</dt><dd>${e(state.trip.water||'Lakes')} · ${e(state.trip.campstyle||'Not specified')}</dd></div><div><dt>Region</dt><dd>${e(state.trip.region||'Ontario')}</dd></div></dl>${state.trip.notes?`<p>${e(state.trip.notes)}</p>`:''}</section>
   <section><div class="entry-heading"><h2>Gear and supplies</h2><button class="text-button" data-next="gear">Edit gear</button></div><p>${progress.packed} of ${progress.total} item quantities packed. Packing progress is not a readiness assessment.</p><details><summary>View itemized packing plan</summary><ul>${allGear.map(item=>`<li>${item.name} — ${gearQuantity(item,state.trip,state.gearPlan)} planned, ${Number(state.gearPlan.items?.[item.id]?.packed||0)} packed${state.gearPlan.items?.[item.id]?.owner?' · '+e(state.gearPlan.items[item.id].owner):''}</li>`).join('')}</ul></details></section>
   <section><div class="entry-heading"><h2>Meals</h2><button class="text-button" data-next="food">Edit meals</button></div><p>${people*days} person-days to plan for, with travel-day meals editable in the menu.</p>${mealSummary(state)}${Object.entries(state.food).filter(([,v])=>typeof v==='string'&&v.trim()).map(([k,v])=>`<p><strong>${e(k.replaceAll('_',' '))}</strong><br>${e(v)}</p>`).join('')}<details><summary>Combined grocery list</summary><ul>${groceryList(state.mealPlan,people,days).map(item=>`<li>${e(item.name)} — ${quantityLabel(item.amount,item.unit)}</li>`).join('')}</ul></details></section>
   <section><div class="entry-heading"><h2>Costs and transportation</h2><button class="text-button" data-next="office">Edit costs</button></div><p>Entered group costs: ${money(sum)}.${state.trip.budget?' Group target: '+money(Number(state.trip.budget)*people)+'.':''}</p><p>${e(state.office.notes||'No travel notes yet.')}</p></section></div>`:''}
   ${view==='results'&&sent?renderResults(state.ui.journalSnapshot):''}
   ${chosen?`<section class="selected-trip"><p class="eyebrow">Selected destination</p><h2>${e(chosen.name)}</h2><p>${e(chosen.description)}</p>${sourceLinks(chosen.sources)}</section>`:state.trip.destination?`<p class="research-note">Saved destination: ${e(state.trip.destination)}</p>`:''}
   <div class="journal-send"><div><h2>${sent?'Update your trip suggestions':'Find trips from these entries'}</h2><p>${ready?'Your answers will be used to shortlist the researched destinations.':'Finish the Trip questions first. Gear, meals and costs can be adjusted at any time.'}</p></div><button class="primary" id="send-journal" ${ready?'':'disabled'}>Send journal <span aria-hidden="true">→</span></button></div>
   <div class="actions"><button class="secondary" id="export">Export journal</button><button class="secondary" id="print">Print journal</button></div>`;
  content.querySelectorAll('[data-journal-view]').forEach(button=>button.onclick=()=>{state.ui.journalView=button.dataset.journalView;save();draw();});
  content.querySelector('#send-journal').onclick=()=>{
   if(!ready)return;
   state.ui.journalSnapshot=JSON.parse(JSON.stringify(journalInput(state)));
   state.ui.submittedSignature=journalSignature(state);state.ui.routeCollectionVersion=ROUTE_COLLECTION_VERSION;state.ui.showAllMatches=false;state.ui.journalView='results';save();draw();
   const heading=content.querySelector('#suggestions-title');if(heading){heading.tabIndex=-1;heading.focus();}
  };
  content.querySelector('#show-more-routes')?.addEventListener('click',()=>{state.ui.showAllMatches=true;save();draw();});
  content.querySelectorAll('[data-select-route]').forEach(button=>button.onclick=()=>{
   const route=routes.find(r=>r.id===button.dataset.selectRoute);onSelect(route);state.ui.journalView='review';save();draw();
  });
  content.querySelector('#export').onclick=()=>{const blob=new Blob([JSON.stringify(exportJournal(state),null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='boreal-bound-journal.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
  content.querySelector('#print').onclick=()=>{const details=[...content.querySelectorAll('details')];const previous=details.map(d=>d.open);details.forEach(d=>d.open=true);window.addEventListener('afterprint',()=>details.forEach((d,i)=>d.open=previous[i]),{once:true});window.print();};
 }
 function renderResults(snapshot){
  const {matches,notes}=matchRoutes(snapshot.trip);const {people,days}=groupNumbers(snapshot.trip);
  return `<section class="journal-results"><h2 id="suggestions-title">Trip suggestions from your journal</h2><p>${people} people · ${days} days · ${e(snapshot.trip.region||'Ontario')}. We check region, water preference, published trip lengths and any carry limit you enter. Trip style helps order the shortlist.</p><details class="matching-limits"><summary>What has and hasn’t been matched</summary>${notes.map(note=>`<p>${e(note)}</p>`).join('')}<p>Your gear and menu are attached to the plan. They do not determine route suitability. Driving times, total trip prices and campsite availability still need research.</p></details>${matches.length?`<p class="form-note">Showing ${state.ui.showAllMatches?matches.length:Math.min(3,matches.length)} of ${matches.length} researched options.</p>`+matches.slice(0,state.ui.showAllMatches?matches.length:3).map(({route,reasons})=>`<article class="route-option"><p class="eyebrow">${route.kind==='route'?'Published route outline':'Destination profile'} · ${e(route.province)}</p><h2>${e(route.name)}</h2><p class="form-note">${e(route.park)}</p>${routeFacts(route)}<p>${e(route.description)}</p><h3>Why it’s here</h3><ul>${reasons.map(reason=>`<li>${e(reason)}</li>`).join('')}</ul><details><summary>Route research and next checks</summary><ul>${[...route.facts,...route.cautions].map(fact=>`<li>${e(fact)}</li>`).join('')}</ul>${sourceLinks(route.sources)}<p>Sources reviewed ${route.reviewed}. Confirm your itinerary, access, campsites and conditions with current maps and the managing organization.</p></details><button class="primary" data-select-route="${route.id}">Use this trip</button></article>`).join('')+(matches.length>3&&!state.ui.showAllMatches?'<button class="secondary" id="show-more-routes">See more researched options</button>':''):'<p class="empty">No researched matches yet for these preferences. Adjust your region, days or carry preference in Trip, or keep the journal for later.</p>'}</section>`;
 }
 draw();
}
