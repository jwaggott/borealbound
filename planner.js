import {experienceQuestions,missingTripFields} from './data/trip.js';
import {escape as esc} from './ui/shared.js';
const stages=['Trip details','Experience'];
const SCHEMA=2;
export function renderPlanner({content,state,save,onComplete,onDraw=()=>{}}){
 // Old five-page progress maps into the two-page flow without guessing experience.
 if(state.ui.plannerSchema!==SCHEMA){state.ui.plannerStep=state.ui.plannerStep===1?1:0;state.ui.plannerSchema=SCHEMA;}
 let step=state.ui.plannerStep===1?1:0;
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
  state.ui.plannerStep=step;state.ui.plannerView='questions';save();
  const details=`${input('name','Trip name (optional)')}
   <label>Who’s coming?<select name="group" aria-label="Who’s coming?" required><option value="">Choose your group</option>${['Friends','Family','School or camp','Solo','Other'].map(v=>`<option ${state.trip.group===v?'selected':''}>${v}</option>`).join('')}</select></label>
   ${input('size','Group size','number','min="1" max="100" step="1" required')}${input('days','Days on the water','number','min="1" max="90" step="1" required')}
   <fieldset class="wide departure-choice"><legend>Departure date</legend><div class="date-options"><label class="check-option"><input type="radio" name="dateStatus" value="known" ${dateStatus()==='known'?'checked':''} required>Choose a date</label><label class="check-option"><input type="radio" name="dateStatus" value="tbd" ${dateStatus()==='tbd'?'checked':''} required>TBD — I haven’t picked a date</label></div><label id="departure-picker" ${dateStatus()!=='known'?'hidden':''}>Departure date<input type="date" name="date" aria-label="Departure date" value="${esc(state.trip.date)}" ${dateStatus()==='known'?'required':'disabled'}></label></fieldset>
   ${input('start','Starting town or city (optional)')}<p class="form-note wide">Group size and trip length set the starting quantities for your equipment and meals.</p>`;
  const experience=experienceQuestions.map(q=>{const saved=state.trip[q.key];const recognized=q.options.some(([id])=>id===saved);return `<label class="wide">${q.label}<span class="field-help">${q.help}</span><select name="${q.key}" aria-label="${q.label}" required><option value="">Choose what applies</option>${q.options.map(([id,label])=>`<option value="${id}" ${saved===id?'selected':''}>${label}</option>`).join('')}</select><span class="selected-experience" data-experience-answer="${q.key}">${recognized?esc(q.options.find(([id])=>id===saved)[1]):''}</span>${saved&&!recognized?`<span class="field-help">Previous answer: ${esc(saved)}. Choose a more specific answer above.</span>`:''}</label>`;}).join('');
  content.innerHTML=`<nav class="planner-progress" aria-label="Questionnaire progress">${stages.map((s,i)=>`<button type="button" data-step="${i}" aria-label="${i+1}. ${s}" ${i===step?'aria-current="step"':''} ${i>step?'disabled':''}><span class="step-number">${i+1}</span><span class="step-label">${s}</span></button>`).join('')}</nav><p class="eyebrow">Step ${step+1} of 2</p><h1>${stages[step]}</h1><p class="intro">${step===0?'Who is coming, and how long do you have? Pick a departure date or mark it TBD.':'Answer for the paddlers who will need the most support. These describe past trips and practice, not a qualification.'}</p><form id="questions">${step===0?details:experience}<div class="actions wide">${step?'<button class="secondary" id="previous" type="button">Back</button>':''}<button class="primary" type="submit">${step===0?'Continue':'Add to journal'}</button></div></form>`;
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
  function back(){storeValidFields(form);step=0;draw('back');}
  content.querySelector('#previous')?.addEventListener('click',back);
  content.querySelector('[data-step="0"]').onclick=back;
  form.onsubmit=event=>{
   event.preventDefault();if(!form.reportValidity())return;storeValidFields(form);
   if(step===0){step=1;draw('forward');}
   else if(missingTripFields(state.trip).length===0){state.ui.tripComplete=true;save();onComplete();}
   else{step=0;draw('back');}
  };
  onDraw({direction});
 }
 draw();
}
