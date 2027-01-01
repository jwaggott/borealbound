import {itineraryDays,itineraryProgress,bookingContext,itineraryCopySuggestions,itineraryContinuityWarnings} from '../data/itinerary.js';
import {escape as e} from './shared.js';
const connectionsMarkup=(trip,plan)=>{const warnings=itineraryContinuityWarnings(trip,plan);return warnings.length?`<details><summary>Check day-to-day connections · ${warnings.length}</summary><p>These compare the place names you entered, not geography. Different names may refer to the same place; check with your map.</p><ul>${warnings.map(warning=>`<li>${e(warning)}</li>`).join('')}</ul></details>`:'';};
const progressText=progress=>`${progress.travelDays} of ${progress.days} days with start and finish · ${progress.campsites} of ${progress.nights} overnight sites entered · ${progress.booked} marked booked`;
const distanceText=progress=>progress.distanceDays?`${progress.distanceKm.toLocaleString('en-CA',{maximumFractionDigits:2})} km entered across ${progress.distanceDays} of ${progress.days} days. Distances are your entries; allow separate time for carries and breaks.`:'Add paddling distances from your map when known. A blank distance is not zero travel.';
const routePreview=day=>day.start.trim()||day.finish.trim()?`${day.start.trim()||'Start not set'} → ${day.finish.trim()||'Finish not set'}`:'';
const copySource=suggestion=>suggestion.sourceField==='launch'?'launch location':suggestion.sourceField==='takeout'?'take-out location':`${suggestion.sourceField==='finish'?'day':'night'} ${suggestion.sourceDay} ${suggestion.sourceField}`;
const copyMarkup=suggestion=>suggestion?`<button type="button" class="text-button itinerary-copy" data-copy-day="${suggestion.day}" data-copy-field="${suggestion.field}" aria-label="Use ${copySource(suggestion)} for day ${suggestion.day+1} ${suggestion.field}">Use ${copySource(suggestion)}: ${e(suggestion.value)}</button>`:'';
export function itineraryMarkup(route,trip,plan={}){
 const progress=itineraryProgress(trip,plan),suggestions=itineraryCopySuggestions(trip,plan);
 return `<section class="daily-itinerary"><h2>Day-by-day plan</h2><p>Start day one at your launch. Finish each overnight day at its campsite, and the last day at your take-out. Use a current map to check the travel between them. Booking status is your own record; reconfirm it after changing dates or campsites.</p><p class="form-note" id="itinerary-progress">${progressText(progress)}</p><p id="itinerary-distance">${distanceText(progress)}</p><div id="itinerary-connections">${connectionsMarkup(trip,plan)}</div><form id="itinerary-form" data-itinerary-route="${e(route.id)}">${itineraryDays(trip,plan).map(day=>`<details class="itinerary-day" ${day.day===1?'open':''}><summary><span>Day ${day.day}${day.date?' · '+e(day.date):' · Date TBD'}${!day.overnight?' · Final day':''}</span><span class="day-route-preview" data-preview-day="${day.day-1}">${e(routePreview(day))}</span></summary><div class="itinerary-fields"><div class="itinerary-place"><label>Start<input data-day="${day.day-1}" name="start" aria-label="Day ${day.day} start" maxlength="200" value="${e(day.start)}" placeholder="${day.day===1?'Your launch':'Previous night’s campsite'}"></label><div data-copy-slot="${day.day-1}-start">${copyMarkup(suggestions.find(item=>item.day===day.day-1&&item.field==='start'))}</div></div><div class="itinerary-place"><label>Finish<input data-day="${day.day-1}" name="finish" aria-label="Day ${day.day} finish" maxlength="200" value="${e(day.finish)}" placeholder="${day.overnight?'Tonight’s campsite':'Your take-out'}"></label><div data-copy-slot="${day.day-1}-finish">${copyMarkup(suggestions.find(item=>item.day===day.day-1&&item.field==='finish'))}</div></div><label>Planned paddling distance (km)<input data-day="${day.day-1}" name="distanceKm" aria-label="Day ${day.day} paddling distance" type="number" min="0" max="1000" step="any" value="${e(day.distanceKm)}"></label>${day.overnight?`<label>Overnight campsite<input data-day="${day.day-1}" name="campsite" aria-label="Night ${day.day} campsite" maxlength="200" value="${e(day.campsite)}"></label><label>Booking status<select data-day="${day.day-1}" name="booking" aria-label="Night ${day.day} booking status"><option value="unconfirmed">Not booked</option><option value="booked" ${day.booking==='booked'?'selected':''}>Booked by me</option></select></label>`:''}<label class="wide">Travel notes<textarea data-day="${day.day-1}" name="notes" aria-label="Day ${day.day} travel notes" maxlength="4000" placeholder="Portages, rest stops, alternate plans">${e(day.notes)}</textarea></label></div></details>`).join('')}</form></section>`;
}
export function bindItinerary(content,state,save){
 const form=content.querySelector('#itinerary-form');if(!form)return;
 const refresh=()=>{
  const plan=state.itineraries?.[form.dataset.itineraryRoute],suggestions=itineraryCopySuggestions(state.trip,plan);
  const bySlot=new Map(suggestions.map(item=>[`${item.day}-${item.field}`,item]));
  for(const slot of form.querySelectorAll('[data-copy-slot]')){
   const suggestion=bySlot.get(slot.dataset.copySlot),signature=JSON.stringify(suggestion||null);
   if(slot.dataset.copySignature!==signature){slot.innerHTML=copyMarkup(suggestion);slot.dataset.copySignature=signature;}
  }
  const connections=content.querySelector('#itinerary-connections'),markup=connectionsMarkup(state.trip,plan);
  if(connections.dataset.markup!==markup){const wasOpen=connections.querySelector('details')?.open;connections.innerHTML=markup;connections.dataset.markup=markup;if(wasOpen&&connections.firstElementChild)connections.firstElementChild.open=true;}
  for(const day of itineraryDays(state.trip,plan))form.querySelector(`[data-preview-day="${day.day-1}"]`).textContent=routePreview(day);
 };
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
  refresh();
  content.querySelector('#access-form')?.dispatchEvent(new Event('itinerary-plan-change'));
 };
 form.addEventListener('click',event=>{
  const button=event.target.closest('[data-copy-day]');if(!button)return;
  const suggestion=itineraryCopySuggestions(state.trip,state.itineraries?.[form.dataset.itineraryRoute]).find(item=>item.day===Number(button.dataset.copyDay)&&item.field===button.dataset.copyField);
  if(!suggestion)return;
  const field=form.querySelector(`input[data-day="${suggestion.day}"][name="${suggestion.field}"]`);
  if(!field||field.value.trim())return;
  field.value=suggestion.value;field.dispatchEvent(new Event('input',{bubbles:true}));field.focus();
 });
 refresh();
 form.addEventListener('access-plan-change',refresh);
 form.addEventListener('input',update);form.addEventListener('change',update);form.addEventListener('submit',event=>event.preventDefault());
}
