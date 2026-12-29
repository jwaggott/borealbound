import {allGear,gearQuantity,groupNumbers} from './equipment.js';
import {mealSlots,getMeal,mealServings} from './meals.js';
export function planReviewContext(state,type){
 const {people,days}=groupNumbers(state.trip||{});
 const base=[people,days,state.trip?.routeId||'',state.trip?.dateTbd?'TBD':state.trip?.date||''];
 if(type==='gear')return JSON.stringify([...base,Number(state.gearPlan?.canoes)||Math.ceil(people/2),Number(state.gearPlan?.tentCapacity)||2,Boolean(state.mealPlan?.noStove),allGear.map(item=>[item.id,gearQuantity(item,state.trip||{},state.gearPlan||{}),state.gearPlan?.items?.[item.id]?.source||'Not arranged'])]);
 if(type==='food'){
  const details=new Map();
  const menu=Array.from({length:days},(_,day)=>mealSlots.map(slot=>{
   const recipe=getMeal(state.mealPlan||{},day,slot);
   if(recipe)details.set(recipe.id,[recipe.id,recipe.ingredients.map(item=>[item.id,item.name,item.amount,item.unit]),recipe.allergens,recipe.steps]);
   return [recipe?.id||'none',mealServings(state.mealPlan||{},`${day}-${slot}`,people)];
  }));
  return JSON.stringify([...base,state.mealPlan?.diet||'all',[...(Array.isArray(state.mealPlan?.exclude)?state.mealPlan.exclude:[])].sort(),Boolean(state.mealPlan?.noStove),state.food?.dietary_needs||'',['stove','fuel','pot'].map(id=>gearQuantity(allGear.find(item=>item.id===id),state.trip||{},state.gearPlan||{})),menu,[...details.values()].sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0)]);
 }
 return null;
}
export function planReviewed(state,type){return Boolean(state.ui?.planReviews?.[type]&&state.ui.planReviews[type]===planReviewContext(state,type));}
export function planReviewReasons(state,type){
 if(planReviewed(state,type))return [];
 const name=type==='gear'?'Equipment quantities and arrangements':'Menu, portions and dietary needs';
 return [state.ui?.planReviews?.[type]?`Trip or ${type==='gear'?'equipment':'meal'} details changed since your last review.`:`${name} have not been marked reviewed.`];
}
