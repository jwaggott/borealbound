import {costCategories,costSummary,costEntries} from '../data/costs.js';
import {estimateContext,routeEstimate} from '../data/route-filters.js';
import {costReviewReasons} from '../data/review.js';
import {escape as e} from './shared.js';
const costHelp={transport:'Fuel, parking and shuttle or pickup charges.',permits:'Entry, campsite and reservation fees for your group and dates.',rentals:'Boats and equipment for the full rental period.',food:'Ingredients for the group menu and snacks.',other:'Other trip purchases, such as stove fuel or repair supplies.'};
const money=value=>value.toLocaleString('en-CA',{style:'currency',currency:'CAD'});
export function renderCosts({content,state,save,footer=''}){
 const selectedId=state.trip.routeId;
 const reviewReasons=costReviewReasons(state.office,state.trip);
 let needsReview=reviewReasons.length>0;
 const summary=()=>{
  const value=costSummary(state.office,state.trip.size);
  return `<div><span>${value.complete?'Estimated group total':'Entered subtotal'}</span><strong>${value.entered?money(value.total):'—'}</strong></div><div><span>Per person${value.complete?'':' so far'}</span><strong>${value.perPerson===null?'—':money(value.perPerson)}</strong></div><p>${value.entered} of ${costCategories.length} categories entered. Use 0 where there is no cost.</p>`;
 };
 content.innerHTML=`<h1>Costs</h1><p class="intro">Group estimates in CAD for ${e(state.trip.destination||'your trip')}.</p>${needsReview?`<div id="cost-review" class="research-note"><ul>${reviewReasons.map(reason=>`<li>${e(reason)}</li>`).join('')}</ul><label class="check-option"><input id="confirm-cost-review" type="checkbox">I reviewed these amounts for the updated trip</label></div>`:''}<div class="cost-summary" id="cost-summary" role="status">${summary()}</div><form id="cost-form" class="cost-ledger">${costEntries(state.office).map(({key,label,amount})=>`<div class="cost-field"><label for="cost-${key}">${label}</label><input id="cost-${key}" name="${key}" aria-describedby="cost-help-${key}" type="number" min="0" max="1000000" step="0.01" value="${e(amount)}"><span class="form-note" id="cost-help-${key}">${e(costHelp[key])}</span></div>`).join('')}<label class="wide">Transportation and booking notes<textarea name="notes">${e(state.office.notes)}</textarea></label></form>${selectedId?'<div class="actions"><button class="primary" id="apply-route-cost">Use estimate for selected trip</button><p id="cost-apply-status" role="status"></p></div>':'<p class="form-note">Choose a trip to apply its cost estimate to the result filters.</p>'}${footer}`;
 const form=content.querySelector('#cost-form');
 function update(){
  for(const field of form.elements)if(field.name&&field.checkValidity())state.office[field.name]=field.value;
  content.querySelector('#cost-summary').innerHTML=summary();save();
  const apply=content.querySelector('#apply-route-cost');if(apply)apply.disabled=!form.checkValidity()||!costSummary(state.office,state.trip.size).complete||(needsReview&&!content.querySelector('#confirm-cost-review')?.checked);
 }
 form.addEventListener('input',update);form.onsubmit=event=>{event.preventDefault();if(form.reportValidity())update();};
 content.querySelector('#confirm-cost-review')?.addEventListener('change',update);
 const apply=content.querySelector('#apply-route-cost');
 if(apply){apply.disabled=!costSummary(state.office,state.trip.size).complete||needsReview;apply.onclick=()=>{
  const cost=costSummary(state.office,state.trip.size);if(!form.reportValidity()||!cost.complete||cost.perPerson===null||(needsReview&&!content.querySelector('#confirm-cost-review')?.checked))return;
  state.ui.routeEstimates??={};const old=routeEstimate(state.ui.routeEstimates[selectedId],state.trip);
  state.ui.routeEstimates[selectedId]={...estimateContext(state.trip),roadKm:old.roadKm??'',costPerPerson:cost.perPerson};state.office.estimateRouteId=selectedId;state.office.estimateContext=estimateContext(state.trip);needsReview=false;content.querySelector('#cost-review')?.remove();save();content.querySelector('#cost-apply-status').textContent='Saved for this route. Send the updated journal before filtering your suggestions.';
 };}
}
