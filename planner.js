import {routes, matchRoutes} from './data/routes.js';
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const stages = ['Your group', 'Experience', 'Dates', 'Travel and budget', 'Trip preferences'];

export function renderPlanner({content, state, save, onChoose, onDraw = () => {}}) {
  let step = Number.isInteger(state.ui.plannerStep) && state.ui.plannerStep >= 0 && state.ui.plannerStep < 5 ? state.ui.plannerStep : 0;
  const input = (key, label, type = 'text', extra = '') => `<label>${label}<input name="${key}" type="${type}" value="${esc(state.trip[key])}" ${extra}></label>`;
  const select = (key, label, options) => `<label>${label}<select name="${key}" aria-label="${esc(label)}">${options.map(option => `<option value="${esc(option)}" ${state.trip[key] === option ? 'selected' : ''}>${esc(option)}</option>`).join('')}</select></label>`;
  const fields = () => [
    `${input('name','Trip name')}${select('group','Who’s coming?', ['Friends','Family','School or camp','Solo','Other'])}${input('size','Group size','number','min="1" max="100" step="1" required')}${input('destination','Destination, if you already have one')}`,
    `${select('experience','Canoe trip experience',['New to canoe tripping','Some trips behind us','Experienced group'])}${select('portageExperience','Portaging experience',['Not sure','None yet','Some experience','Confident carrying gear and canoes'])}${select('movingWater','Moving-water experience',['Not sure','None yet','Some training','Experienced with suitable training'])}<p class="form-note wide">These answers help record preparation needs. They do not establish that a route is suitable for your group.</p>`,
    `${input('date','Departure date','date')}${select('season','Season',['Flexible','Spring','Summer','Autumn','Winter'])}${input('days','Days on the water','number','min="1" max="90" step="1" required')}${select('flexibility','Are your dates flexible?',['Some flexibility','Fixed dates','Still deciding'])}`,
    `${input('start','Starting city')}${select('region','Preferred region',['Ontario','Anywhere in Canada','Quebec','Western Canada','Atlantic Canada','Northern Canada'])}${input('maxDrive','Maximum driving hours each way','number','min="0" max="72" step="0.5"')}${input('budget','Budget per person in CAD','number','min="0" max="100000" step="1"')}<p class="form-note wide">Driving times and prices are not available yet. We’ll keep these preferences with your plan.</p>`,
    `${select('water','Water preference',['Lakes','Rivers','Either'])}${select('campstyle','Camping style',['One basecamp','Move between campsites','Either'])}${select('pace','Daily pace',['Relaxed','Steady','Long days','Not sure'])}${select('portages','Portage preference',['Some short carries','Avoid portages','Happy to portage','Not sure'])}<label class="wide">Anything else?<textarea name="notes">${esc(state.trip.notes)}</textarea></label>`
  ][step];
  function store(form) {
    const changes = Object.fromEntries(new FormData(form));
    if ('destination' in changes && changes.destination !== state.trip.destination) {delete state.trip.routeId;state.ui.destinationChosen=false;}
    state.trip = {...state.trip, ...changes};
    save();
  }
  function draw() {
    state.ui.plannerStep=step;state.ui.plannerView='questions';save();
    const descriptions=['Who’s coming along? Start here, or enter a destination you already have in mind.','Tell us what your group has done before so you can keep preparation needs in mind.','How much time do you have? Leave the date open if you’re still deciding.','Where are you heading from, and what would you like to spend?','What kind of days would you like on the water?'];
    content.innerHTML = `<nav class="planner-progress" aria-label="Questionnaire progress">${stages.map((s,i)=>`<button type="button" data-step="${i}" ${i===step?'aria-current="step"':''} ${i>step?'disabled':''} aria-label="${i+1}. ${s}"><span class="step-number">${i+1}</span><span class="step-label">${s}</span></button>`).join('')}</nav><p class="eyebrow">Step ${step+1} of 5</p><h1>${stages[step]}</h1><p class="intro">${descriptions[step]}</p><form id="questions">${fields()}<div class="actions wide">${step?'<button class="secondary" type="button" id="previous">Back</button>':''}<button class="primary" type="submit">${step===4?'Find trip ideas':'Continue'}</button>${step===0?'<button class="secondary" type="button" id="use-destination">Use this destination</button>':''}</div></form>`;
    const form = content.querySelector('form');
    // Save entered values as the user moves between areas, even without pressing Continue.
    form.addEventListener('input', () => { if(form.checkValidity()) store(form); });
    form.addEventListener('change', () => { if(form.checkValidity()) store(form); });
    content.querySelector('#use-destination')?.addEventListener('click',()=>{if(!form.reportValidity())return;const destination=form.elements.namedItem('destination');if(!destination.value.trim()){destination.setCustomValidity('Enter a destination, or choose Continue to find one.');destination.reportValidity();destination.addEventListener('input',()=>destination.setCustomValidity(''),{once:true});return;}store(form);state.ui.plannerView='questions';save();onChoose();});
    content.querySelectorAll('[data-step]').forEach(button=>button.onclick=()=>{store(form);step=Number(button.dataset.step);draw();});
    content.querySelector('#previous')?.addEventListener('click',()=>{store(form);step--;draw();});
    form.onsubmit = e => {e.preventDefault();if(!form.reportValidity())return;store(form);if(step<4){step++;draw();}else drawMatches();};
    onDraw();
  }
  function drawMatches(showAll = false) {
    state.ui.plannerView='matches';save();
    const {matches,notes} = matchRoutes(state.trip);
    content.innerHTML = `<p class="eyebrow">Trip ideas</p><h1>A few places to start.</h1><p class="intro">Three researched Ontario destinations. Your itinerary comes next.</p><div class="research-note">${notes.map(n=>`<p>${esc(n)}</p>`).join('')}</div>${matches.length?matches.slice(0,showAll?matches.length:3).map(({route,reasons})=>`<article class="route-option"><p class="eyebrow">${esc(route.park)}</p><h2>${esc(route.name)}</h2><p>${esc(route.description)}</p><h3>Why it’s on your shortlist</h3><ul>${reasons.map(r=>`<li>${esc(r)}</li>`).join('')}</ul><details><summary>Research and things to check</summary><ul>${route.facts.map(f=>`<li>${esc(f)}</li>`).join('')}</ul><ul>${route.cautions.map(f=>`<li>${esc(f)}</li>`).join('')}</ul><p>Source review: ${route.reviewed}. Current conditions and campsite availability are unverified.</p><div class="source-links">${route.sources.map(s=>`<a href="${s.url}" target="_blank" rel="noopener noreferrer">${esc(s.title)} ↗</a>`).join('')}</div></details><button class="primary choose-route" data-route="${route.id}">Plan here</button></article>`).join(''):'<p class="empty">No researched matches yet for these preferences. Try different answers or enter your own destination.</p>'}<div class="actions"><button class="secondary" id="adjust">Adjust my answers</button><button class="secondary" id="own-route">Plan my own destination</button></div>`;
    content.querySelector('#adjust').onclick = ()=>{step=0;draw();};
    content.querySelector('#own-route').onclick = ()=>{step=0;draw();content.querySelector('[name="destination"]').focus();};
    content.querySelectorAll('.choose-route').forEach(b=>b.onclick=()=>{
      const route=routes.find(r=>r.id===b.dataset.route);
      state.trip.destination=route.name;state.trip.routeId=route.id;save();onChoose();
    });
    onDraw();
  }
  if(!state.trip.size)state.trip.size='4';
  if(!state.trip.days)state.trip.days='3';
  if(state.ui.plannerView==='matches')drawMatches();else draw();
}
