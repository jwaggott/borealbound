const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const stages = ['Your group', 'Experience', 'Dates', 'Travel and budget', 'Trip preferences'];

export function renderPlanner({content, state, save, onComplete, onDraw = () => {}}) {
  let step = Number.isInteger(state.ui.plannerStep) && state.ui.plannerStep >= 0 && state.ui.plannerStep < 5 ? state.ui.plannerStep : 0;
  const input = (key, label, type = 'text', extra = '') => `<label>${label}<input name="${key}" type="${type}" value="${esc(state.trip[key])}" ${extra}></label>`;
  const select = (key, label, options) => `<label>${label}<select name="${key}" aria-label="${esc(label)}">${options.map(option => `<option value="${esc(option)}" ${state.trip[key] === option ? 'selected' : ''}>${esc(option)}</option>`).join('')}</select></label>`;
  const fields = () => [
    `${input('name','Trip name')}${select('group','Who’s coming?', ['Friends','Family','School or camp','Solo','Other'])}${input('size','Group size','number','min="1" max="100" step="1" required')}`,
    `${select('experience','Canoe trip experience',['New to canoe tripping','Some trips behind us','Experienced group'])}${select('portageExperience','Portaging experience',['Not sure','None yet','Some experience','Confident carrying gear and canoes'])}${select('movingWater','Moving-water experience',['Not sure','None yet','Some training','Experienced with suitable training'])}<p class="form-note wide">These answers help record preparation needs. They do not establish that a route is suitable for your group.</p>`,
    `${input('date','Departure date','date')}${select('season','Season',['Flexible','Spring','Summer','Autumn','Winter'])}${input('days','Days on the water','number','min="1" max="90" step="1" required')}${select('flexibility','Are your dates flexible?',['Some flexibility','Fixed dates','Still deciding'])}`,
    `${input('start','Starting city')}${select('region','Preferred region',['Ontario','Anywhere in Canada','Quebec','Western Canada','Atlantic Canada','Northern Canada'])}${input('maxDrive','Maximum driving hours each way','number','min="0" max="72" step="0.5"')}${input('budget','Budget per person in CAD','number','min="0" max="100000" step="1"')}<p class="form-note wide">Driving times and prices are not available yet. We’ll keep these preferences with your plan.</p>`,
    `${select('water','Water preference',['Lakes','Rivers','Either'])}${select('campstyle','Camping style',['One basecamp','Move between campsites','Either'])}${select('pace','Daily pace',['Relaxed','Steady','Long days','Not sure'])}${select('portages','Portage preference',['Some short carries','Avoid portages','Happy to portage','Not sure'])}${input('maxPortageM','Longest carry to plan for in metres (optional)','number','min="0" max="10000" step="1"')}<label class="wide">Anything else?<textarea name="notes">${esc(state.trip.notes)}</textarea></label>`
  ][step];
  function store(form) {
    const changes = Object.fromEntries(new FormData(form));
    state.trip = {...state.trip, ...changes};
    save();
  }
  function draw() {
    state.ui.plannerStep=step;state.ui.plannerView='questions';save();
    const descriptions=['Who’s coming along, and how many people are in your group?','Tell us what your group has done before so you can keep preparation needs in mind.','How much time do you have? Leave the date open if you’re still deciding.','Where are you heading from, and what would you like to spend?','What kind of days would you like on the water?'];
    content.innerHTML = `<nav class="planner-progress" aria-label="Questionnaire progress">${stages.map((s,i)=>`<button type="button" data-step="${i}" ${i===step?'aria-current="step"':''} ${i>step?'disabled':''} aria-label="${i+1}. ${s}"><span class="step-number">${i+1}</span><span class="step-label">${s}</span></button>`).join('')}</nav><p class="eyebrow">Step ${step+1} of 5</p><h1>${stages[step]}</h1><p class="intro">${descriptions[step]}</p><form id="questions">${fields()}<div class="actions wide">${step?'<button class="secondary" type="button" id="previous">Back</button>':''}<button class="primary" type="submit">${step===4?'Add to journal':'Continue'}</button></div></form>`;
    const form = content.querySelector('form');
    // Save entered values as the user moves between areas, even without pressing Continue.
    form.addEventListener('input', () => { if(form.checkValidity()) store(form); });
    form.addEventListener('change', () => { if(form.checkValidity()) store(form); });
    content.querySelectorAll('[data-step]').forEach(button=>button.onclick=()=>{store(form);step=Number(button.dataset.step);draw();});
    content.querySelector('#previous')?.addEventListener('click',()=>{store(form);step--;draw();});
    form.onsubmit = e => {e.preventDefault();if(!form.reportValidity())return;store(form);if(step<4){step++;draw();}else {state.ui.tripComplete=true;save();onComplete();}};
    onDraw();
  }
  if(!state.trip.size)state.trip.size='4';
  if(!state.trip.days)state.trip.days='3';
  draw();
}
