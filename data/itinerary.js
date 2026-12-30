import {accessPlan} from './access.js';
import {nonNegativeNumber} from './numbers.js';
import {validDeparture,tripCounts} from './trip.js';
export const bookingContext=(date,campsite)=>JSON.stringify([date||'TBD',String(campsite||'').trim()]);
export function itineraryDays(trip={},plan={}){
 const count=tripCounts(trip).days??0;
 const dated=trip.dateTbd!==true&&validDeparture(trip.date);
 return Array.from({length:count},(_,index)=>{
  const saved=plan.days?.[index]||{};
  let date=null;
  if(dated){const value=new Date(trip.date+'T00:00:00Z');value.setUTCDate(value.getUTCDate()+index);date=value.toISOString().slice(0,10);}
  return {day:index+1,date,start:String(saved.start||''),finish:String(saved.finish||''),distanceKm:nonNegativeNumber(saved.distanceKm,1000),notes:String(saved.notes||''),overnight:index<count-1,campsite:index<count-1?String(saved.campsite||''):null,booking:index<count-1&&String(saved.campsite||'').trim()&&saved.booking==='booked'&&saved.bookingContext===bookingContext(date,saved.campsite)?'booked':'unconfirmed'};
 });
}
export function itineraryProgress(trip,plan){
 const days=itineraryDays(trip,plan);const nights=days.filter(day=>day.overnight);
 return {travelDays:days.filter(day=>day.start.trim()&&day.finish.trim()).length,distanceDays:days.filter(day=>day.distanceKm!==null).length,distanceKm:days.reduce((total,day)=>total+(day.distanceKm??0),0),days:days.length,nights:nights.length,campsites:nights.filter(day=>day.campsite.trim()).length,booked:nights.filter(day=>day.campsite.trim()&&day.booking==='booked').length};
}

// Offer explicit copies of the planner's own entries; never infer a new place.
export function itineraryCopySuggestions(trip,plan){
 const days=itineraryDays(trip,plan),access=accessPlan(plan),suggestions=[];
 for(const [index,day] of days.entries()){
  if(index===0&&!day.start.trim()&&access.launch)suggestions.push({day:index,field:'start',value:access.launch,sourceField:'launch'});
  if(!day.overnight&&!day.finish.trim()&&access.takeout)suggestions.push({day:index,field:'finish',value:access.takeout,sourceField:'takeout'});
  if(!day.start.trim()&&index>0){
   const previous=days[index-1];
   const value=previous.finish.trim()||previous.campsite?.trim();
   if(value)suggestions.push({day:index,field:'start',value,sourceDay:index,sourceField:previous.finish.trim()?'finish':'campsite'});
  }
  if(day.overnight&&!day.finish.trim()&&day.campsite.trim())suggestions.push({day:index,field:'finish',value:day.campsite.trim(),sourceDay:day.day,sourceField:'campsite'});
 }
 return suggestions;
}
export function itineraryAccessWarnings(trip,plan){
 const days=itineraryDays(trip,plan),access=accessPlan(plan),warnings=[];
 const same=(a,b)=>a.trim().normalize('NFC').toLowerCase().replace(/\s+/g,' ')===b.trim().normalize('NFC').toLowerCase().replace(/\s+/g,' ');
 if(access.launch&&days[0]?.start.trim()&&!same(access.launch,days[0].start))warnings.push('Day 1 starts with a different label from the launch location. Check that they refer to the same access point.');
 const last=days.at(-1);
 if(access.takeout&&last?.finish.trim()&&!same(access.takeout,last.finish))warnings.push('The final day finishes with a different label from the take-out location. Check the planned finish and return arrangement.');
 return warnings;
}

export function itineraryContinuityWarnings(trip,plan){
 const days=itineraryDays(trip,plan),warnings=[];
 const same=(a,b)=>a.trim().normalize('NFC').toLowerCase().replace(/\s+/g,' ')===b.trim().normalize('NFC').toLowerCase().replace(/\s+/g,' ');
 for(const [index,day] of days.entries()){
  if(day.overnight&&day.finish.trim()&&day.campsite.trim()&&!same(day.finish,day.campsite))warnings.push(`Day ${day.day} finishes with a different label from night ${day.day}’s campsite. Check that they describe the same overnight stop or explain the transfer in your travel notes.`);
  if(index>0&&day.start.trim()){
   const previous=days[index-1],stop=previous.campsite?.trim()||previous.finish.trim();
   if(stop&&!same(day.start,stop))warnings.push(`Day ${day.day} starts with a different label from the previous overnight stop. Check the connection or explain the transfer in your travel notes.`);
  }
 }
 return warnings;
}
