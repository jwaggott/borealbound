import {validDeparture} from './trip.js';
const validDistance=value=>(typeof value==='number'||typeof value==='string'&&value.trim()!=='')&&Number.isFinite(Number(value))&&Number(value)>=0&&Number(value)<=1000;
export const bookingContext=(date,campsite)=>JSON.stringify([date||'TBD',String(campsite||'').trim()]);
export function itineraryDays(trip={},plan={}){
 const raw=Number(trip.days);const count=Number.isInteger(raw)&&raw>=1&&raw<=90?raw:0;
 const dated=trip.dateTbd!==true&&validDeparture(trip.date);
 return Array.from({length:count},(_,index)=>{
  const saved=plan.days?.[index]||{};
  let date=null;
  if(dated){const value=new Date(trip.date+'T00:00:00Z');value.setUTCDate(value.getUTCDate()+index);date=value.toISOString().slice(0,10);}
  return {day:index+1,date,start:String(saved.start||''),finish:String(saved.finish||''),distanceKm:validDistance(saved.distanceKm)?Number(saved.distanceKm):null,notes:String(saved.notes||''),overnight:index<count-1,campsite:index<count-1?String(saved.campsite||''):null,booking:index<count-1&&String(saved.campsite||'').trim()&&saved.booking==='booked'&&saved.bookingContext===bookingContext(date,saved.campsite)?'booked':'unconfirmed'};
 });
}
export function itineraryProgress(trip,plan){
 const days=itineraryDays(trip,plan);const nights=days.filter(day=>day.overnight);
 return {travelDays:days.filter(day=>day.start.trim()&&day.finish.trim()).length,distanceDays:days.filter(day=>day.distanceKm!==null).length,distanceKm:days.reduce((total,day)=>total+(day.distanceKm??0),0),days:days.length,nights:nights.length,campsites:nights.filter(day=>day.campsite.trim()).length,booked:nights.filter(day=>day.campsite.trim()&&day.booking==='booked').length};
}
