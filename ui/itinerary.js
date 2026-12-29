import {itineraryDays,itineraryProgress,bookingContext} from '../data/itinerary.js';
import {escape as e} from './shared.js';
const progressText=progress=>`${progress.travelDays} of ${progress.days} days mapped · ${progress.campsites} of ${progress.nights} overnight sites entered · ${progress.booked} marked booked`;
const distanceText=progress=>progress.distanceDays?`${progress.distanceKm.toLocaleString('en-CA',{maximumFractionDigits:2})} km entered across ${progress.distanceDays} of ${progress.days} days. Distances are your entries; allow separate time for carries and breaks.`:'Add paddling distances from your map when known. A blank distance is not zero travel.';
export function itineraryMarkup(route,trip,plan={}){
 const progress=itineraryProgress(trip,plan);
 return `<section class="daily-itinerary"><h2>Day-by-day plan</h2><p>Start day one at your launch. Finish each overnight day at its campsite, and the last day at your take-out. Use a current map to check the travel between them. Booking status is your own record; reconfirm it after changing dates or campsites.</p><p class="form-note" id="itinerary-progress">${progressText(progress)}</p><p id="itinerary-distance">${distanceText(progress)}</p><form id="itinerary-form" data-itinerary-route="${e(route.id)}">${itineraryDays(trip,plan).map(day=>`<details class="itinerary-day" ${day.day===1?'open':''}><summary>Day ${day.day}${day.date?' · '+e(day.date):' · Date TBD'}${!day.overnight?' · Final day':''}</summary><div class="itinerary-fields"><label>Start<input data-day="${day.day-1}" name="start" aria-label="Day ${day.day} start" maxlength="200" value="${e(day.start)}" placeholder="${day.day===1?'Your launch':'Previous night’s campsite'}"></label><label>Finish<input data-day="${day.day-1}" name="finish" aria-label="Day ${day.day} finish" maxlength="200" value="${e(day.finish)}" placeholder="${day.overnight?'Tonight’s campsite':'Your take-out'}"></label><label>Planned paddling distance (km)<input data-day="${day.day-1}" name="distanceKm" aria-label="Day ${day.day} paddling distance" type="number" min="0" max="1000" step="any" value="${e(day.distanceKm)}"></label>${day.overnight?`<label>Overnight campsite<input data-day="${day.day-1}" name="campsite" aria-label="Night ${day.day} campsite" maxlength="200" value="${e(day.campsite)}"></label><label>Booking status<select data-day="${day.day-1}" name="booking" aria-label="Night ${day.day} booking status"><option value="unconfirmed">Not booked</option><option value="booked" ${day.booking==='booked'?'selected':''}>Booked by me</option></select></label>`:''}<label class="wide">Travel notes<textarea data-day="${day.day-1}" name="notes" aria-label="Day ${day.day} travel notes" maxlength="4000" placeholder="Portages, rest stops, alternate plans">${e(day.notes)}</textarea></label></div></details>`).join('')}</form></section>`;
}
export function bindItinerary(content,state,save){
 const form=content.querySelector('#itinerary-form');if(!form)return;
 const update=event=>{
  const field=event.target;if(field.dataset.day===undefined||!field.checkValidity())return;
  const id=form.dataset.itineraryRoute;state.itineraries??={};state.itineraries[id]??={days:{}};state.itineraries[id].days??={};state.itineraries[id].days[field.dataset.day]??={};state.itineraries[id].days[field.dataset.day][field.name]=field.value;
  const row=state.itineraries[id].days[field.dataset.day];
  if(field.name==='booking'&&field.value==='booked'){
   const day=itineraryDays(state.trip,state.itineraries[id])[Number(field.dataset.day)];row.bookingContext=bookingContext(day.date,row.campsite);
  }
  const current=itineraryDays(state.trip,state.itineraries[id])[Number(field.dataset.day)];
  const booking=form.querySelector(`select[data-day="${field.dataset.day}"]`);if(booking)booking.value=current.booking;
  save();
  const progress=itineraryProgress(state.trip,state.itineraries[id]);
  content.querySelector('#itinerary-progress').textContent=progressText(progress);
  content.querySelector('#itinerary-distance').textContent=distanceText(progress);
 };
 form.addEventListener('input',update);form.addEventListener('change',update);form.addEventListener('submit',event=>event.preventDefault());
}
