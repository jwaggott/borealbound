import {nonNegativeNumber} from './numbers.js';
// These record past experience, not qualifications or route-suitability ratings.
export const experienceQuestions=[
 {key:'experience',label:'Longest canoe trip completed',options:[['days-none','No canoe trips yet'],['days-1','Day trips only'],['days-2-3','2–3 days'],['days-4-7','4–7 days'],['days-8-14','8–14 days'],['days-15-29','15–29 days'],['days-30-59','30–59 days'],['days-60-plus','60+ days'],['days-unsure','Not sure']]},
 {key:'portageExperience',label:'Longest portage completed',options:[['carry-none','No portages yet'],['carry-under-250','Under 250 m'],['carry-250-499','250–499 m'],['carry-500-999','500–999 m'],['carry-1000-1999','1–1.9 km'],['carry-2000-4999','2–4.9 km'],['carry-5000-plus','5+ km'],['carry-unsure','Not sure']]},
 {key:'movingWater',label:'Whitewater paddled',options:[['ww-none','No whitewater yet'],['ww-I','Class I — small waves, few obstructions'],['ww-II','Class II — straightforward rapids, clear channels'],['ww-III','Class III — irregular waves, precise manoeuvres'],['ww-IV','Class IV — powerful rapids, complex manoeuvres'],['ww-V','Class V — extremely difficult, demanding rapids'],['ww-VI','Class VI — extreme and exploratory rapids'],['ww-unsure','Not sure of the class']]}
];
export function experienceLabel(key,value){return experienceQuestions.find(q=>q.key===key)?.options.find(([id])=>id===value)?.[1]||value||'Not entered';}
export function departureLabel(trip){return trip.dateTbd===true?'Departure date TBD':trip.date||'Departure date not entered';}
export function validDeparture(date){
 if(typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date))return false;
 const parsed=new Date(date+'T00:00:00Z');return !Number.isNaN(parsed.valueOf())&&parsed.toISOString().slice(0,10)===date;
}
export function tripCounts(trip={}){
 const positive=(value,max)=>{const number=nonNegativeNumber(value,max);return Number.isInteger(number)&&number>0?number:null;};
 return {people:positive(trip.size,100),days:positive(trip.days,90)};
}
export function missingTripFields(trip={}){
 const missing=[];
 const {people:size,days}=tripCounts(trip);
 if(!Number.isInteger(size)||size<1||size>100)missing.push('group size');
 if(!Number.isInteger(days)||days<1||days>90)missing.push('days on the water');
 if(trip.dateTbd!==true&&!validDeparture(trip.date))missing.push('departure date or TBD');
 for(const q of experienceQuestions)if(!q.options.some(([id])=>id===trip[q.key]))missing.push(q.label.toLowerCase());
 return missing;
}
