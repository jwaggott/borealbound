import {tripCounts} from './trip.js';
import {nonNegativeNumber as numberOrUnknown} from './numbers.js';
export function preferenceAnswers(trip,preferences={}){
 const {season,flexibility,maxDrive,...core}=trip;
 return {...core,region:preferences.region||trip.region||'Ontario',water:preferences.water||trip.water||'Either',campstyle:preferences.campstyle||trip.campstyle||'Either',portages:preferences.portages||trip.portages||'Not sure',maxPortageM:preferences.maxPortageM??trip.maxPortageM??''};
}
export function estimateContext(trip){const counts=tripCounts(trip);return {origin:String(trip.start||'').trim().toLowerCase(),people:counts.people??0,days:counts.days??0,date:trip.dateTbd===true?'TBD':trip.date||''};}
export function routeEstimate(estimate,trip){
 const context=estimateContext(trip);
 const roadCurrent=estimate?.origin===context.origin;
 const costCurrent=context.people>0&&context.days>0&&roadCurrent&&estimate?.people===context.people&&estimate?.days===context.days&&estimate?.date===context.date;
 return {roadKm:roadCurrent?numberOrUnknown(estimate?.roadKm):null,costPerPerson:costCurrent?numberOrUnknown(estimate?.costPerPerson):null};
}
export function filterEstimatedRoutes(matches,filters={},estimates={},trip={}){
 const maxKm=numberOrUnknown(filters.maxKm),maxCost=numberOrUnknown(filters.maxCost);
 const includeUnknown=filters.includeUnknown!==false;
 return matches.filter(({route})=>{
  const value=routeEstimate(estimates[route.id],trip);
  if(maxKm!==null&&(value.roadKm===null?!includeUnknown:value.roadKm>maxKm))return false;
  if(maxCost!==null&&(value.costPerPerson===null?!includeUnknown:value.costPerPerson>maxCost))return false;
  return true;
 });
}
