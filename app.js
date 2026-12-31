import {planReviewContext,planReviewed} from './data/plan-reviews.js';
import {missingTripFields} from './data/trip.js';
import {animatePage,animateDisclosure} from './ui/transitions.js';
import {renderGear} from './ui/gear.js';
import {renderMeals} from './ui/meals.js';
import {renderCosts} from './ui/costs.js';
import {exportJournal,renderJournal} from './ui/journal.js';
import {renderPlanner} from './planner.js';
const KEY='boreal-bound-trip-v1';
let lastSaved=null,saveConflict=false;
let state={trip:{},gear:[],gearPlan:{items:{}},mealPlan:{choices:{},exclude:[],diet:'all'},food:{},office:{},itineraries:{},ui:{}};
try{lastSaved=localStorage.getItem(KEY);const saved=JSON.parse(lastSaved);if(saved&&typeof saved==='object'){for(const key of ['trip','food','office','itineraries','ui','gearPlan','mealPlan'])if(saved[key]&&typeof saved[key]==='object'&&!Array.isArray(saved[key]))state[key]=saved[key];if(Array.isArray(saved.gear))state.gear=saved.gear.filter(i=>Number.isInteger(i)&&i>=0&&i<12);}}catch{}
for(const [parent,keys] of [['gearPlan',['items']],['mealPlan',['choices','servings','packed']]])for(const key of keys){
 if(!state[parent][key]||typeof state[parent][key]!=='object'||Array.isArray(state[parent][key]))state[parent][key]={};
}
if(!Array.isArray(state.mealPlan.exclude))state.mealPlan.exclude=[];
const workspace=document.querySelector('#workspace'),content=document.querySelector('#content'),status=document.querySelector('#status');
const welcome=document.querySelector('.welcome');
function showSaveConflict(){
 if(saveConflict)return;
 saveConflict=true;
 const dialog=document.createElement('dialog');
 dialog.className='save-conflict-dialog';
 dialog.setAttribute('aria-labelledby','save-conflict-title');
 dialog.innerHTML='<h2 id="save-conflict-title">Your journal changed in another tab</h2><p>This tab has paused saving to protect the newer journal. Download this tab’s copy if you need it, then load the latest saved version.</p><div class="actions"><button id="download-tab-copy" class="secondary">Download this tab’s copy</button><button id="load-latest-journal" class="primary">Load latest journal</button></div>';
 document.body.append(dialog);
 dialog.addEventListener('cancel',event=>event.preventDefault());
 dialog.querySelector('#download-tab-copy').onclick=()=>{
  const url=URL.createObjectURL(new Blob([JSON.stringify(exportJournal(state),null,2)],{type:'application/json'}));
  const link=document.createElement('a');link.href=url;link.download='boreal-bound-tab-copy.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 };
 dialog.querySelector('#load-latest-journal').onclick=()=>location.reload();
 dialog.showModal();
}
function save(){
 if(saveConflict)return;
 try{
  if(localStorage.getItem(KEY)!==lastSaved){showSaveConflict();return;}
  const next=JSON.stringify(state);localStorage.setItem(KEY,next);lastSaved=next;
  status.textContent='Saved.';updateWelcome();updateReviewControls();
 }catch{status.textContent='Your browser could not save this plan. Export a copy before leaving.';}
}
window.addEventListener('storage',event=>{
 if(event.storageArea===localStorage&&(event.key===KEY||event.key===null)&&event.newValue!==lastSaved)showSaveConflict();
});
function updateWelcome(){
  const started=state.ui.started||state.trip.name||state.trip.destination;
  const title=document.querySelector('#welcome-title');
  const description=document.querySelector('#welcome-description');
  const button=document.querySelector('#begin-planning');
  title.textContent=started?(state.trip.name||'Your trip notebook.'):'Plan a canoe trip.';
  description.textContent=started?(state.trip.destination?`You’re planning for ${state.trip.destination}. Your gear, meals and notes are in the notebook.`:'Pick up where you left off.'):'New to canoe camping? Start with your group and the time you have. Compare routes, choose one, then build a packing and meal plan.';

  document.getElementById('trip-starters').hidden=Boolean(started);
  const next=nextArea();
  button.textContent=started?(next==='trip'?'Continue planning →':'Continue to '+({gear:'gear',food:'meals',office:'costs',dock:'your journal'}[next])+' →'):'Start planning →';

}
function nextArea(){
  if(missingTripFields(state.trip).length)return 'trip';
  if(['trip','gear','food','office','dock'].includes(state.ui.currentArea))return state.ui.currentArea;
  if(!state.trip.routeId)return 'dock';
  if(!state.ui.gearVisited)return 'gear';
  if(!state.ui.foodVisited)return 'food';
  if(!state.ui.officeVisited)return 'office';
  return 'dock';
}
function focusPanel({direction='forward'}={}){
  if(!workspace.hidden)window.scrollTo({top:0,behavior:'instant'});
  const heading=content.querySelector('h1');
  if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}
  animatePage(content,direction);
}
function reviewStatus(type){return state.ui.planReviews?.[type]&&!planReviewed(state,type)?`Trip or ${type==='gear'?'equipment':'meal'} details changed since your last review.`:'';}
function updateReviewControls(){content.querySelectorAll('[data-plan-review]').forEach(input=>{input.checked=planReviewed(state,input.dataset.planReview);const notice=content.querySelector(`[data-review-status="${input.dataset.planReview}"]`);if(notice)notice.textContent=reviewStatus(input.dataset.planReview);});}
function areaActions(next,label,review){return `<div class="area-next">${review?`<label class="check-option"><input type="checkbox" data-plan-review="${review}" ${planReviewed(state,review)?'checked':''}>${review==='gear'?'I’ve reviewed the equipment quantities and arrangements':'I’ve reviewed the menu, portions and dietary needs'}</label><span class="form-note" data-review-status="${review}" role="status">${reviewStatus(review)}</span>`:''}<button class="primary" data-next="${next}">${label} →</button></div>`;}
function open(area){const previous=state.ui.currentArea;const wasOpen=!workspace.hidden;state.ui.currentArea=area;save();state.ui.notebookOpen=true;welcome.hidden=true;workspace.hidden=false;status.textContent='';
if(area==='trip'){state.ui.started=true;save();renderPlanner({content,state,save,onDraw:focusPanel,onComplete:()=>open('dock')});}
if(area==='gear')renderGear({content,state,save,footer:areaActions('food','Continue to meals','gear'),onDraw:updateReviewControls});
if(area==='food')renderMeals({content,state,save,footer:areaActions('office','Continue to costs','food'),onDraw:updateReviewControls});
if(area==='office')renderCosts({content,state,save,footer:areaActions('dock','Review journal')});
if(area==='dock')renderJournal({content,state,save,onSelect:route=>{state.trip.destination=route.name;state.trip.routeId=route.id;state.ui.destinationChosen=true;save();}});
if(['gear','food','office'].includes(area)){
  state.ui[area+'Visited']=true;save();
}
document.querySelectorAll('.workspace-nav [data-area]').forEach(button=>{
  if(button.dataset.area===area)button.setAttribute('aria-current','page');else button.removeAttribute('aria-current');
});
state.ui.notebookOpen=true;save();
focusPanel({direction:['trip','gear','food','office','dock'].indexOf(area)<['trip','gear','food','office','dock'].indexOf(previous)?'back':'forward'});if(!wasOpen)animatePage(workspace);}

document.querySelectorAll('[data-area]').forEach(b=>b.addEventListener('click',()=>open(b.dataset.area)));
function closeNotebook(){
  workspace.hidden=true;welcome.hidden=false;state.ui.notebookOpen=false;save();animatePage(welcome,'back');
  window.scrollTo({top:0,behavior:'instant'});
  document.querySelector('#begin-planning').focus({preventScroll:true});
}
document.querySelector('#close').onclick=closeNotebook;
document.querySelector('.brand').onclick=e=>{e.preventDefault();closeNotebook();};
document.querySelector('#begin-planning').onclick=()=>open(nextArea());
updateWelcome();


content.addEventListener('change',event=>{const input=event.target;if(!input.dataset.planReview)return;state.ui.planReviews??={};if(input.checked)state.ui.planReviews[input.dataset.planReview]=planReviewContext(state,input.dataset.planReview);else delete state.ui.planReviews[input.dataset.planReview];save();});
content.addEventListener('click',event=>{const button=event.target.closest('[data-next]');if(button)open(button.dataset.next);});
if((state.ui.started||state.trip.destination)&&state.ui.notebookOpen!==false)open(nextArea());

content.addEventListener('toggle',event=>{if(event.target.tagName==='DETAILS')animateDisclosure(event.target);},true);

document.querySelectorAll('[data-start-days]').forEach(button=>button.addEventListener('click',()=>{
 if(state.trip.days&&String(state.trip.days)!==button.dataset.startDays&&!window.confirm('Use '+button.dataset.startDays+' days for this trip?'))return;
 state.trip.days=button.dataset.startDays;state.ui.started=true;save();open('trip');
}));
