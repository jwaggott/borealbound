import {gearSections,allGear,gearQuantity,gearProgress,groupNumbers,gearSources} from '../data/equipment.js';
import {escape as e,sourceLinks} from './shared.js';
export function renderGear({content,state,save,footer=''}) {
 const plan=state.gearPlan;
 const {people}=groupNumbers(state.trip);
 function sectionProgress(section){return section.items.filter(([id])=>{const item=allGear.find(i=>i.id===id);return gearQuantity(item,state.trip,plan)>0&&Number(plan.items?.[id]?.packed||0)>=gearQuantity(item,state.trip,plan);}).length;}
 function sectionTotal(section){return section.items.filter(([id])=>gearQuantity(allGear.find(i=>i.id===id),state.trip,plan)>0).length;}
 function draw(){
  const settingsOpen=content.querySelector('.planning-settings')?.open;
  const expanded=[...content.querySelectorAll('.gear-section')].map(d=>d.open);
  const progress=gearProgress(state.trip,plan);
  content.innerHTML=`<h1>Pack for the trip.</h1><p class="intro">Work through one section at a time. Each item explains what it does and how its suggested quantity is calculated.</p>
   <details class="planning-settings"><summary>Group setup · ${people} people</summary><p>Starting quantities assume two paddlers per canoe and two sleepers per tent. Change these to match your boats and tents.</p><div class="control-grid"><label>Number of canoes<input id="canoe-count" type="number" min="1" max="100" step="1" value="${e(plan.canoes||Math.ceil(people/2))}"></label><label>Sleeping places per tent<input id="tent-capacity" type="number" min="1" max="20" step="1" value="${e(plan.tentCapacity||2)}"></label></div></details>
   <p id="packing-progress" class="section-status" role="status">${progress.packed} of ${progress.total} item quantities packed</p>
   ${gearSections.map((section,index)=>`<details class="gear-section" ${index===0?'open':''}><summary><span>${section.title}</span><small data-count="${section.id}">${sectionProgress(section)} of ${sectionTotal(section)} packed</small></summary><p class="section-description">${section.description}</p>${section.items.map(([id])=>{const item=allGear.find(i=>i.id===id);const value=plan.items?.[id]||{};const needed=gearQuantity(item,state.trip,plan);return `<article class="gear-item"><h3>${item.name}</h3><p>${item.why}</p><p class="quantity-basis">Suggested basis: ${item.basis==='person'?'one per person':item.basis==='canoe'?'one per canoe':item.basis==='tent'?'group size divided by tent capacity':'one shared arrangement for the group'}. Adjust as needed.</p><div class="gear-controls"><label>Quantity needed<input data-item="${id}" data-field="needed" aria-label="${item.name} quantity needed" type="number" min="0" max="1000" step="1" value="${needed}"></label><label>Quantity packed<input data-item="${id}" data-field="packed" aria-label="${item.name} quantity packed" type="number" min="0" max="1000" step="1" value="${e(value.packed||0)}"></label><label>How you’ll get it<select data-item="${id}" data-field="source" aria-label="${item.name} arrangement">${['Not arranged','Already own','Borrow','Rent','Buy','Not needed'].map(v=>`<option ${value.source===v?'selected':''}>${v}</option>`).join('')}</select></label></div><details class="item-assignment"><summary>Assign or add a note</summary><label>Who is bringing it?<input data-item="${id}" data-field="owner" aria-label="${item.name} owner" value="${e(value.owner)}" maxlength="200"></label></details></article>`;}).join('')}</details>`).join('')}
   ${state.gear.length?'<details class="legacy-notes"><summary>Previous checklist</summary><p>Your earlier category checkmarks are preserved in your saved journal. Confirm the individual items above before treating them as packed.</p></details>':''}
   <details class="planning-sources"><summary>How to use this list</summary><p>Quantities are starting suggestions, not confirmation of legal compliance or readiness. Fuel, water, clothing and emergency arrangements require route-specific planning and appropriate skills.</p>${sourceLinks(gearSources)}</details>${footer}`;
  if(settingsOpen)content.querySelector('.planning-settings').open=true;
  if(expanded.length)content.querySelectorAll('.gear-section').forEach((d,i)=>d.open=Boolean(expanded[i]));
  for(const [selector,key] of [['#canoe-count','canoes'],['#tent-capacity','tentCapacity']])content.querySelector(selector).onchange=event=>{if(!event.target.reportValidity())return;plan[key]=Number(event.target.value);save();draw();};
  content.querySelectorAll('[data-item]').forEach(input=>input.addEventListener(input.tagName==='SELECT'?'change':'input',()=>{
   if(!input.checkValidity())return;
   const id=input.dataset.item;plan.items??={};plan.items[id]??={};
   const previous=plan.items[id][input.dataset.field];
   plan.items[id][input.dataset.field]=input.type==='number'?Number(input.value):input.value;
   if(input.dataset.field==='source'){if(input.value==='Not needed')plan.items[id].needed=0;else if(previous==='Not needed')delete plan.items[id].needed;content.querySelector(`[data-item="${id}"][data-field="needed"]`).value=gearQuantity(allGear.find(item=>item.id===id),state.trip,plan);}
   save();const p=gearProgress(state.trip,plan);content.querySelector('#packing-progress').textContent=`${p.packed} of ${p.total} item quantities packed`;
   gearSections.forEach(section=>{content.querySelector(`[data-count="${section.id}"]`).textContent=`${sectionProgress(section)} of ${sectionTotal(section)} packed`;});
  }));
 }
 draw();
}
