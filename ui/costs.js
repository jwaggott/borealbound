import {costCategories,costSummary} from '../data/costs.js';
import {estimateContext,routeEstimate} from '../data/route-filters.js';
import {costReviewReasons} from '../data/review.js';
import {escape as e} from './shared.js';
const money=value=>value.toLocaleString('en-CA',{style:'currency',currency:'CAD'});
export function renderCosts({content,state,save,footer=''}){
 const selectedId=state.trip.routeId;
 const reviewReasons=costReviewReasons(state.office,state.trip);
 let needsReview=reviewReasons.length>0;
 const summary=()=>{
  const value=costSummary(state.office,state.trip.size);
  return `<strong>${value.complete?'Estimated group total':'Entered subtotal'}: ${money(value.total)}</strong>${value.perPerson!==null?`<span>${money(value.perPerson)} per person${value.complete?'':' so far'}</span>`:''}<span>${value.entered} of ${costCategories.length} categories entered. Use 0 where there is no cost.</span>`;
 };
 content.innerHTML=`<h1>Costs</h1><p class="intro">Group estimates in CAD for ${e(state.trip.destination||'your trip')}.</p>${needsReview?`<div id="cost-review" class="research-note"><ul>${reviewReasons.map(reason=>`<li>${e(reason)}</li>`).join('')}</ul><label class="check-option"><input id="confirm-cost-review" type="checkbox">I reviewed these amounts for the updated trip</label></div>`:''}<div class="cost-summary" id="cost-summary" role="status">${summary()}</div><form id="cost-form">${costCategories.map(([key,label])=>`<label>${label}<input name="${key}" type="number" min="0" max="1000000" step="0.01" value="${e(state.office[key])}"></label>`).join('')}<label class="wide">Transportation and booking notes<textarea name="notes">${e(state.office.notes)}</textarea></label><button class="secondary">Save costs and logistics</button></form>${selectedId?'<div class="actions"><button class="primary" id="apply-route-cost">Use estimate for selected trip</button><p id="cost-apply-status" role="status"></p></div>':'<p class="form-note">Choose a trip to apply its cost estimate to the result filters.</p>'}${footer}`;
 const form=content.querySelector('#cost-form');
 function update(){
  for(const field of form.elements)if(field.name&&field.checkValidity())state.office[field.name]=field.value;
  content.querySelector('#cost-summary').innerHTML=summary();save();
  const apply=content.querySelector('#apply-route-cost');if(apply)apply.disabled=!costSummary(state.office,state.trip.size).complete||(needsReview&&!content.querySelector('#confirm-cost-review')?.checked);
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
