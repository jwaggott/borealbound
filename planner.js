import {experienceQuestions,missingTripFields} from './data/trip.js';
import {escape as esc} from './ui/shared.js';
export function renderPlanner({content,state,save,onComplete,onDraw=()=>{}}){
 state.ui.plannerSchema=3;state.ui.plannerStep=0;
 const input=(key,label,type='text',extra='')=>`<label>${label}<input name="${key}" type="${type}" value="${esc(state.trip[key])}" ${extra}></label>`;
 const dateStatus=()=>state.trip.dateTbd===true?'tbd':state.trip.dateTbd===false||state.trip.date?'known':'';
 function storeField(field){
  if(!field.name||field.disabled)return;
  if(field.name==='dateStatus'){
   if(field.value==='tbd'){if(state.trip.date)state.ui.lastDepartureDate=state.trip.date;state.trip.dateTbd=true;state.trip.date='';}
   else{state.trip.dateTbd=false;state.trip.date=state.ui.lastDepartureDate||state.trip.date||'';}
  }else state.trip[field.name]=field.value;
  save();
 }
 function storeValidFields(form){for(const field of form.elements){if(field.type==='radio'&&!field.checked)continue;if(field.checkValidity())storeField(field);}}
 function draw(direction='forward'){
  state.ui.plannerStep=0;state.ui.plannerView='questions';save();
  const details=`${input('name','Trip name (optional)')}
   ${input('size','Group size','number','min="1" max="100" step="1" required')}${input('days','Days on trip','number','min="1" max="90" step="1" required')}
   <fieldset class="wide departure-choice"><legend>Departure date</legend><div class="date-options"><label class="check-option"><input type="radio" name="dateStatus" value="known" ${dateStatus()==='known'?'checked':''} required>Choose a date</label><label class="check-option"><input type="radio" name="dateStatus" value="tbd" ${dateStatus()==='tbd'?'checked':''} required>TBD — I haven’t picked a date</label></div><label id="departure-picker" ${dateStatus()!=='known'?'hidden':''}>Departure date<input type="date" name="date" aria-label="Departure date" value="${esc(state.trip.date)}" ${dateStatus()==='known'?'required':'disabled'}></label></fieldset>
   ${input('start','Starting town or city (optional)')}`;
  const experience=experienceQuestions.map(q=>{const saved=state.trip[q.key];const recognized=q.options.some(([id])=>id===saved);return `<label class="wide">${q.label}<select name="${q.key}" aria-label="${q.label}" required><option value="">Choose what applies</option>${q.options.map(([id,label])=>`<option value="${id}" ${saved===id?'selected':''}>${label}</option>`).join('')}</select><span class="selected-experience" data-experience-answer="${q.key}">${recognized?esc(q.options.find(([id])=>id===saved)[1]):''}</span></label>`;}).join('');
  content.innerHTML=`<h1>Trip details</h1><form id="questions">${details}${experience}<div class="actions wide"><button class="primary" type="submit">Add to journal</button></div></form>`;
  const form=content.querySelector('form');
  const datePicker=content.querySelector('[name="date"]');
  form.addEventListener('input',event=>storeField(event.target));
  form.addEventListener('change',event=>{
   storeField(event.target);
   const answer=content.querySelector(`[data-experience-answer="${event.target.name}"]`);if(answer)answer.textContent=event.target.selectedOptions?.[0]?.value?event.target.selectedOptions[0].textContent:'';
   if(event.target.name==='dateStatus'){
    const known=event.target.value==='known';content.querySelector('#departure-picker').hidden=!known;datePicker.disabled=!known;datePicker.required=known;datePicker.value=state.trip.date||'';
    if(known)datePicker.focus();
   }
  });
  form.onsubmit=event=>{
   event.preventDefault();if(!form.reportValidity())return;storeValidFields(form);
   if(missingTripFields(state.trip).length===0){state.ui.tripComplete=true;save();onComplete();}
  };
  onDraw({direction});
 }
 draw();
}
