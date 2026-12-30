import {itineraryAccessWarnings} from '../data/itinerary.js';
import {accessPlan,missingAccessFields} from '../data/access.js';
import {escape as e} from './shared.js';
const labels={launch:'launch location',returnType:'finish location',takeout:'take-out location',returnPlan:'return arrangement'};
const statusText=plan=>{
 const missing=missingAccessFields(plan);
 return missing.length?'Still to plan: '+missing.map(field=>labels[field]).join(', ')+'.':'Launch and return entered. Recheck access and arrangements before departure.';
};
export function accessMarkup(route,plan){
 const access=accessPlan(plan),oneWay=access.returnType==='one-way';
 const raw=plan?.access||{};
 return `<section class="trip-access"><h2>Launch and return</h2><p>Work out where you’ll reach the water and how you’ll get back to your transport.</p><form id="access-form" data-access-route="${e(route.id)}" class="access-fields"><label>Launch location<input name="launch" maxlength="300" value="${e(access.launch)}" placeholder="Boat launch, parking area or access point"></label><div class="access-choice"><label for="access-return-type">Where do you finish?</label><select id="access-return-type" name="returnType"><option value="">Not decided</option><option value="same-access" ${access.returnType==='same-access'?'selected':''}>Finish at the launch</option><option value="one-way" ${oneWay?'selected':''}>Finish somewhere else</option></select></div><label data-one-way ${oneWay?'':'hidden'}>Take-out location<input name="takeout" maxlength="300" value="${e(typeof raw.takeout==='string'?raw.takeout:'')}" ${oneWay?'':'disabled'} placeholder="Where you leave the water"></label><label data-one-way ${oneWay?'':'hidden'}>Return arrangement<textarea name="returnPlan" maxlength="2000" ${oneWay?'':'disabled'} placeholder="Shuttle, second vehicle or pickup. Who arranges it, and how will people and equipment get back?">${e(typeof raw.returnPlan==='string'?raw.returnPlan:'')}</textarea></label><p class="form-note wide" id="same-access-note" ${access.returnType==='same-access'?'':'hidden'}>Take-out: ${e(access.launch||'add your launch location first')}.</p><details class="wide"><summary>Parking and access notes</summary><label>Access notes<textarea name="notes" maxlength="2000" placeholder="Parking permission, keys, access hours, rentals or pickup instructions">${e(access.notes)}</textarea></label></details></form><div id="access-connections" class="research-note" hidden></div><p id="access-status" class="form-note" role="status">${e(statusText(plan))}</p></section>`;
}
export function bindAccess(content,state,save){
 const form=content.querySelector('#access-form');if(!form)return;
 const refresh=()=>{
  const plan=state.itineraries?.[form.dataset.accessRoute],access=accessPlan(plan),oneWay=access.returnType==='one-way';
  form.querySelectorAll('[data-one-way]').forEach(label=>{label.hidden=!oneWay;label.querySelector('input,textarea').disabled=!oneWay;});
  const same=form.querySelector('#same-access-note');same.hidden=access.returnType!=='same-access';same.textContent='Take-out: '+(access.launch||'add your launch location first')+'.';
  const status=content.querySelector('#access-status'),nextStatus=statusText(plan);if(status.textContent!==nextStatus)status.textContent=nextStatus;
  const warnings=itineraryAccessWarnings(state.trip,plan),notice=content.querySelector('#access-connections');notice.hidden=!warnings.length;notice.innerHTML=warnings.map(text=>`<p>${e(text)}</p>`).join('');
 };
 const update=event=>{
  const field=event.target;if(!['launch','takeout','returnType','returnPlan','notes'].includes(field.name)||!field.checkValidity())return;
  const id=form.dataset.accessRoute;state.itineraries??={};
  if(!state.itineraries[id]||typeof state.itineraries[id]!=='object'||Array.isArray(state.itineraries[id]))state.itineraries[id]={};
  if(!state.itineraries[id].access||typeof state.itineraries[id].access!=='object'||Array.isArray(state.itineraries[id].access))state.itineraries[id].access={};
  state.itineraries[id].access[field.name]=field.value;
  save();refresh();content.querySelector('#itinerary-form')?.dispatchEvent(new Event('access-plan-change'));
 };
 form.addEventListener('itinerary-plan-change',refresh);
 form.addEventListener('input',update);form.addEventListener('change',update);form.addEventListener('submit',event=>event.preventDefault());
 refresh();
}
