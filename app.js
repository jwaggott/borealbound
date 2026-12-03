import {renderGear} from './ui/gear.js';
import {renderMeals} from './ui/meals.js';
import {renderJournal} from './ui/journal.js';
import {renderPlanner} from './planner.js';
const KEY='boreal-bound-trip-v1';
let state={trip:{},gear:[],gearPlan:{items:{}},mealPlan:{choices:{},exclude:[],diet:'all'},food:{},office:{},ui:{}};
try{const saved=JSON.parse(localStorage.getItem(KEY));if(saved&&typeof saved==='object'){for(const key of ['trip','food','office','ui','gearPlan','mealPlan'])if(saved[key]&&typeof saved[key]==='object'&&!Array.isArray(saved[key]))state[key]=saved[key];if(Array.isArray(saved.gear))state.gear=saved.gear.filter(i=>Number.isInteger(i)&&i>=0&&i<12);}}catch{}
for(const [parent,keys] of [['gearPlan',['items']],['mealPlan',['choices','servings','packed']]])for(const key of keys){
 if(!state[parent][key]||typeof state[parent][key]!=='object'||Array.isArray(state[parent][key]))state[parent][key]={};
}
if(!Array.isArray(state.mealPlan.exclude))state.mealPlan.exclude=[];
const workspace=document.querySelector('#workspace'),content=document.querySelector('#content'),status=document.querySelector('#status');
const welcome=document.querySelector('.welcome');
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
  description.textContent=started?(state.trip.destination?`You’re planning for ${state.trip.destination}. Keep your gear, meals and travel details together, and come back whenever you need.`:'Your answers are saved. Pick up where you left off, then explore destinations and prepare for your trip.'):'Answer a few questions about your group, dates and paddling experience. We’ll suggest canoe destinations in Ontario and Nova Scotia.';
  document.querySelector('#welcome-next').hidden=Boolean(started);
  const next=nextArea();
  button.textContent=started?(next==='trip'?'Continue planning →':'Continue to '+({gear:'gear',food:'meals',office:'costs',dock:'your journal'}[next])+' →'):'Start planning →';

}
function nextArea(){
  if(!state.ui.tripComplete&&!state.ui.destinationChosen)return 'trip';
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
function open(area){state.ui.currentArea=area;save();state.ui.notebookOpen=true;welcome.hidden=true;workspace.hidden=false;status.textContent='';const names={trip:'Your trip',gear:'Gear and packing',food:'Meals and groceries',office:'Costs and travel',dock:'Your journal'};document.querySelector('#area-label').textContent=names[area]||names.trip;
if(area==='trip'){state.ui.started=true;save();renderPlanner({content,state,save,onDraw:focusPanel,onComplete:()=>open('gear')});}
if(area==='gear')renderGear({content,state,save,footer:areaActions('food','Continue to meals')});
if(area==='food')renderMeals({content,state,save,footer:areaActions('office','Continue to costs')});
if(area==='office'){content.innerHTML=`${tripContext()}<h1>Sort out the details.</h1><p class="budget-context">${state.trip.budget?'Group budget target: '+(Number(state.trip.budget)*Number(state.trip.size||1)).toLocaleString('en-CA',{style:'currency',currency:'CAD'}):'Set a per-person target in the Trip section to compare your group budget.'}</p><p class="intro">Enter your own estimated group costs in Canadian dollars.</p><form>${['Transport','Permits','Rentals','Food','Other'].map(v=>field(v.toLowerCase(),v,'number','office')).join('')}<label class="wide">Transportation and booking notes<textarea name="notes">${escape(state.office.notes)}</textarea></label><button class="secondary">Save costs and logistics</button></form>${areaActions('dock','Review journal')}`;bindForm('office');}
if(area==='dock')renderJournal({content,state,save,onSelect:route=>{state.trip.destination=route.name;state.trip.routeId=route.id;state.ui.destinationChosen=true;save();}});
if(['gear','food','office'].includes(area)){
  state.ui[area+'Visited']=true;save();
}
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


content.addEventListener('click',event=>{const button=event.target.closest('[data-next]');if(button)open(button.dataset.next);});
if((state.ui.started||state.trip.destination)&&state.ui.notebookOpen!==false)open(nextArea());
