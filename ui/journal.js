import {nonNegativeNumber} from '../data/numbers.js';
import {accessPlan,accessReviewReasons} from '../data/access.js';
import {accessMarkup,bindAccess} from './access.js';
import {comparedRoutes,comparisonMarkup} from './route-comparison.js';
import {planReviewReasons} from '../data/plan-reviews.js';
import {journalNextStep} from '../data/planning-next.js';
import {emptySearchHelp} from '../data/search-help.js';
import {missingTripFields,experienceLabel,departureLabel} from '../data/trip.js';
import {preferenceAnswers,estimateContext,routeEstimate,filterEstimatedRoutes} from '../data/route-filters.js';
import {animatePage} from './transitions.js';
import {routes,matchRoutes,routeExperienceChecks,ROUTE_COLLECTION_VERSION} from '../data/routes.js';
import {allGear,gearQuantity,gearProgress,groupNumbers} from '../data/equipment.js';
import {groceryList,quantityLabel,mealSlots,getMeal,mealServings} from '../data/meals.js';
import {itineraryDays,itineraryAccessWarnings} from '../data/itinerary.js';
import {costSummary,costEntries} from '../data/costs.js';
import {itineraryMarkup,bindItinerary} from './itinerary.js';
import {printJournal,downloadReadableJournal} from './report.js';
import {selectedRouteReview,costReviewReasons} from '../data/review.js';
import {mealSummary} from './meals.js';
import {escape as e,sourceLinks} from './shared.js';
function routeFacts(route){
 const p=route.planning;if(!p)return '<p class="form-note">Route length, duration and carries depend on the itinerary you choose.</p>';
 const distance=p.distanceKm?`${p.distanceApproximate?'About ':''}${p.distanceKm} km${p.distanceIncludesPortages?' including portages':''}`:'Depends on itinerary';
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
 return {...state,version:3,generatedPlan:{review:{access:state.trip.routeId?[...accessReviewReasons(state.itineraries?.[state.trip.routeId]),...itineraryAccessWarnings(state.trip,state.itineraries?.[state.trip.routeId])]:[],route:selectedRouteReview(state),costs:costReviewReasons(state.office,state.trip),equipment:planReviewReasons(state,'gear'),meals:planReviewReasons(state,'food')},selectedRoute:routes.find(route=>route.id===state.trip.routeId)||null,access:state.trip.routeId?accessPlan(state.itineraries?.[state.trip.routeId]):null,itinerary:state.trip.routeId?itineraryDays(state.trip,state.itineraries?.[state.trip.routeId]):[],costs:{...costSummary(state.office,state.trip.size),categories:costEntries(state.office)},equipment:allGear.map(item=>({id:item.id,name:item.name,needed:gearQuantity(item,state.trip,state.gearPlan),packed:Number(state.gearPlan.items?.[item.id]?.packed||0),why:item.why,...state.gearPlan.items?.[item.id]})),meals:Array.from({length:days},(_,day)=>({day:day+1,meals:mealSlots.map(slot=>{const recipe=getMeal(state.mealPlan,day,slot);return {slot,recipe:recipe?.name||null,people:mealServings(state.mealPlan,`${day}-${slot}`,people)};})})),groceries:groceryList(state.mealPlan,people,days)}};
}
export function renderJournal({content,state,save,onSelect}){
 function draw(transition=false){
  const {people,days}=groupNumbers(state.trip);const progress=gearProgress(state.trip,state.gearPlan);
  const chosen=routes.find(route=>route.id===state.trip.routeId);
  const routeReview=selectedRouteReview(state);
  const costs=costSummary(state.office,state.trip.size);
  const budget=nonNegativeNumber(state.trip.budget,1000000),size=nonNegativeNumber(state.trip.size,100);
  const budgetTarget=budget!==null&&Number.isInteger(size)&&size>0?budget*size:null;
  const money=n=>n.toLocaleString('en-CA',{style:'currency',currency:'CAD'});
  const sent=Boolean(state.ui.journalSnapshot?.trip);
  const changed=sent&&state.ui.submittedSignature!==journalSignature(state);
  const missing=missingTripFields(state.trip);
  const ready=missing.length===0;
  const researchChanged=sent&&state.ui.routeCollectionVersion!==ROUTE_COLLECTION_VERSION;
  const requestedView=state.ui.journalView||'review';
  const view=requestedView==='plan'&&chosen?'plan':requestedView==='results'&&sent?'results':'review';
  const nextStep=journalNextStep(state);
  const nextStepPanel=`<section class="planning-next"><h2>${nextStep.title}</h2><p>${nextStep.text}</p>${nextStep.area?`<button class="secondary" data-next="${nextStep.area}">${nextStep.action} →</button>`:nextStep.view?`<button class="secondary" data-journal-view="${nextStep.view}" ${nextStep.focus?`data-itinerary-day="${nextStep.focus.day}" data-itinerary-field="${nextStep.focus.field}"`:""} ${nextStep.focusAccess?`data-access-field="${nextStep.focusAccess}"`:""}>${nextStep.action} →</button>`:''}</section>`;
  const sendPanel=`<div class="journal-send"><div><h2>${sent?'Refresh trip suggestions':'Find trips'}</h2>${ready?'':'<p>Complete these Trip entries first: '+missing.join(', ')+'.</p>'}</div><button class="primary" id="send-journal" ${ready?'':'disabled'}>Send journal <span aria-hidden="true">→</span></button></div>`;
  content.innerHTML=`<h1>${e(state.trip.name||(chosen&&view==='plan'?'Your trip plan':'Journal'))}</h1>
   <nav class="section-nav" aria-label="Journal views"><button data-journal-view="review" ${view==='review'?'aria-current="page"':''}>Journal entries</button>${sent?`<button data-journal-view="results" ${view==='results'?'aria-current="page"':''}>Trip suggestions</button>`:''}${chosen?`<button data-journal-view="plan" ${view==='plan'?'aria-current="page"':''}>Trip plan</button>`:''}</nav>
   ${researchChanged?'<p class="research-note">The route collection has been updated. Send your journal again to refresh the research.</p>':''}
   ${changed?'<p class="research-note">Your journal has changed since it was last sent. Send it again to refresh the suggestions.</p>':''}
   ${!chosen&&routeReview.length?`<section class="research-note selected-route-review"><h2>Update saved route</h2>${routeReview.map(reason=>`<p>${e(reason)}</p>`).join('')}</section>`:''}
   ${view==='review'?sendPanel:''}
   ${view==='review'?`${nextStepPanel}<details class="research-note"><summary>Planning your first canoe trip?</summary><p>Start with a short flatwater trip and manageable carries. A portage means carrying boats and equipment between waterways; each carry may take more than one crossing.</p><p>Compare published route demands with your group’s actual experience. Before booking, check current maps, access, campsite limits and conditions with the managing organisation. An outfitter or qualified guide can help you assess a first route.</p></details><div class="journal-entries"><section><div class="entry-heading"><h2>Trip details</h2><button class="text-button" data-next="trip">Edit trip</button></div><dl class="journal-facts"><div><dt>Group</dt><dd>${people} people</dd></div><div><dt>Time</dt><dd>${days} days · ${e(departureLabel(state.trip))}</dd></div><div><dt>Starting from</dt><dd>${e(state.trip.start||'Not specified')}</dd></div><div><dt>Longest canoe trip</dt><dd>${e(experienceLabel('experience',state.trip.experience))}</dd></div><div><dt>Longest portage</dt><dd>${e(experienceLabel('portageExperience',state.trip.portageExperience))}</dd></div><div><dt>Whitewater</dt><dd>${e(experienceLabel('movingWater',state.trip.movingWater))}</dd></div><div><dt>Region</dt><dd>${e(state.ui.routePreferences?.region||state.trip.region||'Any region')}</dd></div></dl>${state.trip.notes?`<p>${e(state.trip.notes)}</p>`:''}</section>
   <section><div class="entry-heading"><h2>Gear and supplies</h2><button class="text-button" data-next="gear">Edit gear</button></div><p>${progress.packed} of ${progress.total} item quantities packed. Packing progress is not a readiness assessment.</p><details><summary>View itemized packing plan</summary><ul>${allGear.map(item=>`<li>${item.name} — ${gearQuantity(item,state.trip,state.gearPlan)} planned, ${Number(state.gearPlan.items?.[item.id]?.packed||0)} packed${state.gearPlan.items?.[item.id]?.owner?' · '+e(state.gearPlan.items[item.id].owner):''}</li>`).join('')}</ul></details></section>
   <section><div class="entry-heading"><h2>Meals</h2><button class="text-button" data-next="food">Edit meals</button></div>${mealSummary(state)}${Object.entries(state.food).filter(([,v])=>typeof v==='string'&&v.trim()).map(([k,v])=>`<p><strong>${e(k.replaceAll('_',' '))}</strong><br>${e(v)}</p>`).join('')}<details><summary>Combined grocery list</summary><ul>${groceryList(state.mealPlan,people,days).map(item=>`<li>${e(item.name)} — ${quantityLabel(item.amount,item.unit)}</li>`).join('')}</ul></details></section>
   <section><div class="entry-heading"><h2>Costs and transportation</h2><button class="text-button" data-next="office">Edit costs</button></div><p>${costs.entered?'Entered group costs: '+money(costs.total)+'.':'No cost estimates entered yet.'} ${costs.entered?costs.entered+' of 5 categories entered.':''}${budgetTarget!==null?' Group target: '+money(budgetTarget)+'.':''}</p>${state.office.notes?`<p>${e(state.office.notes)}</p>`:''}</section></div>`:''}
   ${view==='results'&&sent?renderResults(state.ui.journalSnapshot,changed||researchChanged):''}
   ${chosen&&view==='plan'?`<section class="selected-trip"><h2>${e(chosen.name)}</h2><p>${e(chosen.description)}</p>${routeFacts(chosen)}<details><summary>Route sources</summary>${sourceLinks(chosen.sources)}</details>${routeReview.length?`<section class="research-note selected-route-review"><h3>Review selected route</h3><ul>${routeReview.map(reason=>`<li>${e(reason)}</li>`).join('')}</ul><p>Send the updated journal and choose a matching route. Your daily notes remain saved.</p></section>`:''}<h3>Before booking</h3><ol><li>Confirm the launch and daily travel on a current route map.</li><li>Choose campsites for each night and check their capacity for your group.</li><li>Check access, closures, weather and water conditions.</li></ol>${chosen.booking?`<p><a href="${e(chosen.booking.url)}" target="_blank" rel="noopener noreferrer">${e(chosen.booking.label)} ↗</a></p>`:''}${accessMarkup(chosen,state.itineraries?.[chosen.id])}${itineraryMarkup(chosen,state.trip,state.itineraries?.[chosen.id])}</section>`:state.trip.destination?`<p class="research-note">Saved destination: ${e(state.trip.destination)}</p>`:''}
   ${view!=='review'&&(changed||researchChanged)?sendPanel:''}
   <div class="actions"><button class="secondary" id="export">Export journal</button><button class="secondary" id="readable-journal">Download readable journal</button><button class="secondary" id="print">Print journal</button></div>`;
  content.querySelectorAll('[data-journal-view]').forEach(button=>button.onclick=()=>{
   const {journalView,itineraryDay,itineraryField,accessField}=button.dataset;
   state.ui.journalView=journalView;save();draw(true);
   if(['launch','takeout','returnType','returnPlan'].includes(accessField)){
    const field=content.querySelector(`#access-form [name="${accessField}"]`);if(field){field.focus();field.scrollIntoView({block:'center'});}
   }
   if(itineraryDay!==undefined&&['start','finish','campsite'].includes(itineraryField)){
    const field=content.querySelector(`#itinerary-form [data-day="${itineraryDay}"][name="${itineraryField}"]`);
    if(field){field.closest('details').open=true;field.focus();field.scrollIntoView({block:'center'});}
   }
  });
  const sendButton=content.querySelector('#send-journal');
  if(sendButton)sendButton.onclick=()=>{
   if(!ready)return;
   state.ui.journalSnapshot=JSON.parse(JSON.stringify(journalInput(state)));
   state.ui.submittedSignature=journalSignature(state);state.ui.routeCollectionVersion=ROUTE_COLLECTION_VERSION;state.ui.showAllMatches=false;state.ui.compareRouteIds=[];state.ui.journalView='results';save();draw(true);
   const heading=content.querySelector('#suggestions-title');if(heading){heading.tabIndex=-1;heading.focus();}
  };
  content.querySelectorAll('[data-compare-route]').forEach(control=>control.onchange=()=>{
   const selected=[...content.querySelectorAll('[data-compare-route]:checked')].map(input=>input.dataset.compareRoute);
   state.ui.compareRouteIds=selected.slice(0,3);save();
   const id=control.dataset.compareRoute;draw();
   [...content.querySelectorAll('[data-compare-route]')].find(input=>input.dataset.compareRoute===id)?.focus({preventScroll:true});
  });
  content.querySelector('#show-more-routes')?.addEventListener('click',()=>{state.ui.showAllMatches=true;save();draw(true);});
  content.querySelectorAll('[data-select-route]').forEach(button=>button.onclick=()=>{
   if(changed||researchChanged)return;
   const route=routes.find(r=>r.id===button.dataset.selectRoute);state.ui.selectedRouteContext=estimateContext(state.trip);state.ui.selectedRouteVersion=ROUTE_COLLECTION_VERSION;onSelect(route);state.ui.journalView='plan';save();draw(true);
   const heading=content.querySelector('h1');heading.tabIndex=-1;heading.focus();
  });
  content.querySelector('#export').onclick=()=>{const blob=new Blob([JSON.stringify(exportJournal(state),null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='boreal-bound-journal.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
  const preferences=content.querySelector('#route-preferences');
  content.querySelector('[data-open-route-preferences]')?.addEventListener('click',()=>{
   const details=content.querySelector('.result-preferences');details.open=true;details.querySelector('summary').focus();details.scrollIntoView({block:'start'});
  });
  content.querySelector('[data-reset-estimates]')?.addEventListener('click',()=>{state.ui.resultFilters={};save();draw(true);});
  if(preferences)preferences.onsubmit=event=>{event.preventDefault();if(!preferences.reportValidity())return;state.ui.routePreferences=Object.fromEntries(new FormData(preferences));state.ui.showAllMatches=false;save();draw(true);};
  const filters=content.querySelector('#result-filters');
  if(filters)filters.onsubmit=event=>{event.preventDefault();if(!filters.reportValidity())return;const form=new FormData(filters);state.ui.resultFilters={maxKm:form.get('maxKm'),maxCost:form.get('maxCost'),includeUnknown:form.has('includeUnknown')};state.ui.showAllMatches=false;save();draw(true);};
  content.querySelector('#reset-filters')?.addEventListener('click',()=>{state.ui.resultFilters={};state.ui.showAllMatches=false;save();draw(true);});
  content.querySelectorAll('[data-estimate-route]').forEach(form=>form.onsubmit=event=>{event.preventDefault();if(!form.reportValidity())return;state.ui.routeEstimates??={};state.ui.routeEstimates[form.dataset.estimateRoute]={...Object.fromEntries(new FormData(form)),...estimateContext(state.ui.journalSnapshot.trip)};save();draw(true);});
  content.querySelector('#print').onclick=()=>printJournal(state);
  content.querySelector('#readable-journal').onclick=()=>downloadReadableJournal(state);
  bindAccess(content,state,save);
  bindItinerary(content,state,save);
  if(transition)animatePage(content);
 }
 function refinementControls(answers){
  const select=(key,label,options)=>`<label>${label}<select name="${key}" aria-label="${label}">${options.map(value=>`<option ${answers[key]===value?'selected':''}>${value}</option>`).join('')}</select></label>`;
  const f=state.ui.resultFilters||{};
  return `<details class="result-preferences"><summary>Trip preferences</summary><form id="route-preferences">${select('region','Region',['Anywhere in Canada','Ontario','Atlantic Canada','Quebec','Western Canada','Northern Canada'])}${select('water','Water preference',['Either','Lakes','Rivers'])}${select('campstyle','Camping style',['Either','One basecamp','Move between campsites'])}${select('portages','Portage preference',['Not sure','Avoid portages','Some short carries','Happy to portage'])}<label>Longest carry to plan for in metres (optional)<input name="maxPortageM" type="number" min="0" max="10000" step="1" value="${e(answers.maxPortageM)}"></label><button class="primary wide">Update preferences</button></form></details>
   <details class="result-preferences"><summary>Driving distance and cost</summary><p>Uses your saved estimates, not live prices or distances.</p><form id="result-filters"><label>Maximum road distance (km)<input name="maxKm" type="number" min="0" max="50000" step="any" value="${e(f.maxKm)}"></label><label>Maximum cost per person (CAD)<input name="maxCost" type="number" min="0" max="1000000" step="0.01" value="${e(f.maxCost)}"></label><label class="check-option wide"><input type="checkbox" name="includeUnknown" ${f.includeUnknown!==false?'checked':''}>Keep trips that don’t have estimates yet</label><div class="actions wide"><button class="primary">Apply estimate filters</button><button class="secondary" id="reset-filters" type="button">Reset estimate filters</button></div></form></details>`;
 }
 function estimateControls(route,trip){
  const value=routeEstimate(state.ui.routeEstimates?.[route.id],trip);
  const destination=[route.planning?.access,route.park,route.province].filter(Boolean).join(', ');
  const directions='https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(destination)+(trip.start?'&origin='+encodeURIComponent(trip.start):'')+'&travelmode=driving';
  return `<div class="route-estimates"><p>Road distance: <strong>${value.roadKm===null?'Not estimated':value.roadKm+' km'}</strong> · Cost per person: <strong>${value.costPerPerson===null?'Not estimated':value.costPerPerson.toLocaleString('en-CA',{style:'currency',currency:'CAD'})}</strong></p><details><summary>Add or update planning estimates</summary><p><a href="${directions}" target="_blank" rel="noopener noreferrer">Check driving directions ↗</a>. Confirm the intended launch before using the distance.</p><form data-estimate-route="${route.id}"><label>Road distance (km)<input name="roadKm" aria-label="${e(route.name)} road distance" type="number" min="0" max="50000" step="any" value="${e(value.roadKm)}"></label><label>Total cost per person (CAD)<input name="costPerPerson" aria-label="${e(route.name)} cost per person" type="number" min="0" max="1000000" step="0.01" value="${e(value.costPerPerson)}"></label><button class="secondary wide">Save estimates for this trip</button></form></details></div>`;
 }

 function renderResults(snapshot,stale=false){
  const answers=preferenceAnswers(snapshot.trip,state.ui.routePreferences);
  const {matches:allMatches,destinations=[],notes}=matchRoutes(answers);
  const matches=filterEstimatedRoutes(allMatches,state.ui.resultFilters,state.ui.routeEstimates,snapshot.trip);const {people,days}=groupNumbers(snapshot.trip);
  const comparing=comparedRoutes(matches,state.ui.compareRouteIds);
  const visibleMatches=state.ui.showAllMatches?matches:matches.filter(({route},index)=>index<3||comparing.some(item=>item.id===route.id));
  const emptyHelp=matches.length?null:emptySearchHelp(answers,allMatches,state.ui.resultFilters,state.ui.routeEstimates,snapshot.trip);
  return `<section class="journal-results"><h2 id="suggestions-title">Trip suggestions from your journal</h2><p>${people} people · ${days} days · ${e(answers.region)}. Compare the published routes, then narrow them down with preferences, driving distance and cost.</p><p class="form-note">${e(departureLabel(snapshot.trip))} · Campsite availability and group capacity are not checked.</p>${comparisonMarkup(comparing)}${refinementControls(answers)}<details class="matching-limits"><summary>What has and hasn’t been matched</summary>${notes.map(note=>`<p>${e(note)}</p>`).join('')}<p>Your gear and menu are attached to the plan. They do not determine route suitability. Driving times, total trip prices and campsite availability still need research.</p></details>${matches.length?`<p class="form-note" role="status">Showing ${visibleMatches.length} of ${matches.length} researched options.</p>`+visibleMatches.map(({route,reasons})=>`<article class="route-option" id="route-${route.id}"><p class="eyebrow">${route.kind==='route'?'Published route outline':'Destination profile'} · ${e(route.province)}</p><h2>${e(route.name)}</h2><p class="form-note">${e(route.park)}</p><div class="route-compare-action"><label><input type="checkbox" data-compare-route="${e(route.id)}" aria-label="Compare ${e(route.name)}" ${comparing.some(item=>item.id===route.id)?'checked':comparing.length===3?'disabled':''}>Compare route</label>${comparing.some(item=>item.id===route.id)?'<a href="#route-comparison">View comparison ↑</a>':''}</div>${routeFacts(route)}${estimateControls(route,snapshot.trip)}<p>${e(route.description)}</p><section class="route-reasons"><h3>Why it appears</h3><ul>${reasons.map(reason=>`<li>${e(reason)}</li>`).join('')}</ul></section><div class="route-fit"><h3>Check the fit</h3><ul>${routeExperienceChecks(route,snapshot.trip).map(note=>`<li>${e(note)}</li>`).join('')}</ul><p>${e(route.cautions[0])}</p></div><details><summary>Route research and next checks</summary><ul>${[...route.facts,...route.cautions.slice(1)].map(fact=>`<li>${e(fact)}</li>`).join('')}</ul>${sourceLinks(route.sources)}<p>Sources reviewed ${route.reviewed}. Confirm your itinerary, access, campsites and conditions with current maps and the managing organization.</p></details><button class="primary" data-select-route="${route.id}" ${stale?'disabled':''}>Use this trip</button></article>`).join('')+(matches.length>visibleMatches.length?'<button class="secondary" id="show-more-routes">See more researched options</button>':''):`<section class="empty"><h3>No matching route outlines</h3><p>${e(emptyHelp.message)}</p>${emptyHelp.action==='estimates'?'<button class="secondary" data-reset-estimates>Reset distance and cost filters</button>':emptyHelp.action==='preferences'?'<button class="secondary" data-open-route-preferences>Review route preferences</button>':'<button class="secondary" data-next="trip">Review trip details →</button>'}</section>`}${destinations.length?`<details class="destination-research"><summary>Explore broader destinations</summary><p>These park networks need a separate itinerary. They are not matched trips.</p>${destinations.map(route=>`<article><h3>${e(route.name)}</h3><p>${e(route.description)}</p>${sourceLinks(route.sources)}</article>`).join('')}</details>`:''}</section>`;
 }
 draw();
}
