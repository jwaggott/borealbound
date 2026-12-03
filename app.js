import {renderPlanner} from './planner.js';
import {routes} from './data/routes.js';
const KEY='boreal-bound-trip-v1';
let state={trip:{},gear:[],food:{},office:{},ui:{}};
try{const saved=JSON.parse(localStorage.getItem(KEY));if(saved&&typeof saved==='object'){for(const key of ['trip','food','office','ui'])if(saved[key]&&typeof saved[key]==='object'&&!Array.isArray(saved[key]))state[key]=saved[key];if(Array.isArray(saved.gear))state.gear=saved.gear.filter(i=>Number.isInteger(i)&&i>=0&&i<12);}}catch{}
const workspace=document.querySelector('#workspace'),content=document.querySelector('#content'),status=document.querySelector('#status');
const welcome=document.querySelector('.welcome');
const selectedRoute=()=>routes.find(route=>route.id===state.trip.routeId);
const tripContext=()=>`<p class="trip-context">${escape(state.trip.destination||'Your destination is still open')} · ${escape(state.trip.size||'—')} people · ${escape(state.trip.days||'—')} days</p>`;
const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));status.textContent='Saved.';updateWelcome();}catch{status.textContent='Your browser could not save this plan. Export a copy before leaving.';}}
const field=(key,label,type='text',group='trip')=>`<label>${label}<input name="${key}" type="${type}" value="${escape(state[group][key])}" ${type==='number'?'min="0" max="1000000" step="any"':''}></label>`;
function bindForm(group){
  const form=content.querySelector('form');
  const store=()=>{state[group]={...state[group],...Object.fromEntries(new FormData(form))};save();};
  form.addEventListener('input',()=>{if(form.checkValidity())store();});
  form.addEventListener('submit',e=>{e.preventDefault();if(form.reportValidity())store();});
}
function updateWelcome(){
  const started=state.ui.started||state.trip.name||state.trip.destination;
  const title=document.querySelector('#welcome-title');
  const description=document.querySelector('#welcome-description');
  const button=document.querySelector('#begin-planning');
  title.textContent=started?(state.trip.name||'Your trip is taking shape.'):'Plan a canoe trip.';
  description.textContent=started?(state.trip.destination?`You’re planning for ${state.trip.destination}. Keep your gear, meals and travel details together, and come back whenever you need.`:'Your answers are saved. Pick up where you left off, then explore destinations and prepare for your trip.'):'Answer a few questions about your group, dates and paddling experience. We’ll suggest Ontario destinations to explore.';
  document.querySelector('#welcome-next').hidden=Boolean(started);
  const next=nextArea();
  button.textContent=started?(next==='trip'?'Continue planning →':'Continue to '+({gear:'gear',food:'meals',office:'costs',dock:'your summary'}[next])+' →'):'Start planning →';

}
function nextArea(){
  if(!state.ui.destinationChosen)return 'trip';
  if(['trip','gear','food','office','dock'].includes(state.ui.currentArea))return state.ui.currentArea;
  if(!state.ui.gearVisited)return 'gear';
  if(!state.ui.foodVisited)return 'food';
  if(!state.ui.officeVisited)return 'office';
  return 'dock';
}
function focusPanel(){
  if(!workspace.hidden)window.scrollTo({top:0,behavior:'instant'});
  const heading=content.querySelector('h1');
  if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}
  content.classList.remove('panel-enter');
  void content.offsetWidth;
  content.classList.add('panel-enter');
}
function areaActions(next,label){return `<div class="area-next"><p>You can come back and change anything.</p><button class="primary" data-next="${next}">${label} →</button></div>`;}
function open(area){state.ui.currentArea=area;save();state.ui.notebookOpen=true;welcome.hidden=true;workspace.hidden=false;status.textContent='';const names={trip:'Your trip',gear:'Gear and packing',food:'Meals and groceries',office:'Costs and travel',dock:'Trip summary'};document.querySelector('#area-label').textContent=names[area]||names.trip;
if(area==='trip'){state.ui.started=true;save();renderPlanner({content,state,save,onDraw:focusPanel,onChoose:()=>{state.ui.destinationChosen=true;save();open('gear');}});}
if(area==='gear'){const items=['Canoes and paddles','Personal flotation devices','Tents and shelter','Sleeping bags and mats','Stove and fuel','Cooking equipment','Water treatment','Maps and navigation','First aid kit','Repair kit','Weather layers','Communication plan'];content.innerHTML=`${tripContext()}<h1>Get your gear together.</h1><p class="intro">Mark equipment you have arranged. This starter list needs adapting to your route, season and group.</p><div class="checklist">${items.map((v,i)=>`<label><input type="checkbox" data-item="${i}" ${state.gear.includes(i)?'checked':''}>${v}</label>`).join('')}</div>${areaActions('food','Continue to meals')}`;content.querySelectorAll('input').forEach(input=>input.onchange=()=>{const i=Number(input.dataset.item);state.gear=input.checked?[...new Set([...state.gear,i])]:state.gear.filter(x=>x!==i);save();});}
if(area==='food'){content.innerHTML=`${tripContext()}<h1>What’s on the menu?</h1><p class="empty">${Number(state.trip.size||0)*Number(state.trip.days||0)} person-days to plan for. Adjust meals for arrival, departure and individual needs.</p><p class="intro">Keep your meal plan and shopping notes together.</p><form>${['Dietary needs','Breakfasts','Lunches','Dinners','Snacks','Grocery list'].map(label=>{const key=label.toLowerCase().replaceAll(' ','_');return `<label class="wide">${label}<textarea name="${key}">${escape(state.food[key])}</textarea></label>`;}).join('')}<button class="secondary">Save food plan</button></form>${areaActions('office','Continue to costs')}`;bindForm('food');}
if(area==='office'){content.innerHTML=`${tripContext()}<h1>Sort out the details.</h1><p class="budget-context">${state.trip.budget?'Group budget target: '+(Number(state.trip.budget)*Number(state.trip.size||1)).toLocaleString('en-CA',{style:'currency',currency:'CAD'}):'Set a per-person target in the Trip section to compare your group budget.'}</p><p class="intro">Enter your own estimated group costs in Canadian dollars.</p><form>${['Transport','Permits','Rentals','Food','Other'].map(v=>field(v.toLowerCase(),v,'number','office')).join('')}<label class="wide">Transportation and booking notes<textarea name="notes">${escape(state.office.notes)}</textarea></label><button class="secondary">Save costs and logistics</button></form>${areaActions('dock','Review your trip')}`;bindForm('office');}
if(area==='dock'){const total=['transport','permits','rentals','food','other'].reduce((sum,k)=>sum+(Number(state.office[k])||0),0);content.innerHTML=`<h1>${escape(state.trip.name||'Your trip at a glance')}</h1><p class="intro">Bring everything together before you head out.</p><div class="summary"><p><small>Destination</small>${escape(state.trip.destination||'Still to decide')}</p><p><small>Departure</small>${escape(state.trip.date||'Still to decide')}</p><p><small>Group</small>${escape(state.trip.size||'—')} people</p><p><small>Duration</small>${escape(state.trip.days||'—')} days</p><p><small>Estimated group cost</small>${total.toLocaleString('en-CA',{style:'currency',currency:'CAD'})}</p><p><small>Gear arranged</small>${state.gear.length} of 12 starter items</p></div>${selectedRoute()?`<div class="research-note"><strong>Destination research</strong><p>${escape(selectedRoute().description)}</p>${selectedRoute().sources.map(s=>`<p><a href="${s.url}" target="_blank" rel="noopener noreferrer">${escape(s.title)} ↗</a></p>`).join('')}<p>Confirm your exact itinerary, permits and current conditions.</p></div>`:''}<h2>Trip notes</h2><p>${escape(state.trip.notes||'No notes yet.')}</p><h2>Food plan</h2>${Object.entries(state.food).map(([k,v])=>v?`<p><strong>${escape(k.replaceAll('_',' '))}</strong><br>${escape(v)}</p>`:'').join('')||'<p>No meals planned yet.</p>'}<h2>Logistics</h2><p>${escape(state.office.notes||'No logistics recorded yet.')}</p><p class="empty">Review official route information, permits and current conditions before travelling. This summary is a planning aid.</p><div class="actions"><button class="primary" id="export">Export trip</button><button class="secondary" id="print">Print summary</button></div>`;document.querySelector('#export').onclick=()=>{const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='boreal-bound-trip.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};document.querySelector('#print').onclick=()=>window.print();}
if(['gear','food','office'].includes(area)){
  state.ui[area+'Visited']=true;save();
}
content.querySelectorAll('[data-next]').forEach(button=>button.onclick=()=>open(button.dataset.next));
document.querySelectorAll('.workspace-nav [data-area]').forEach(button=>{
  if(button.dataset.area===area)button.setAttribute('aria-current','page');else button.removeAttribute('aria-current');
});
state.ui.notebookOpen=true;save();
focusPanel();}

document.querySelectorAll('[data-area]').forEach(b=>b.addEventListener('click',()=>open(b.dataset.area)));
function closeNotebook(){
  workspace.hidden=true;welcome.hidden=false;state.ui.notebookOpen=false;save();
  window.scrollTo({top:0,behavior:'instant'});
  document.querySelector('#begin-planning').focus({preventScroll:true});
}
document.querySelector('#my-trip').onclick=()=>open(nextArea());
document.querySelector('#close').onclick=closeNotebook;
document.querySelector('.brand').onclick=e=>{e.preventDefault();closeNotebook();};
document.querySelector('#begin-planning').onclick=()=>open(nextArea());
updateWelcome();
if((state.ui.started||state.trip.destination)&&state.ui.notebookOpen!==false)open(nextArea());
