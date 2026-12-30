import {escape as e} from './shared.js';

export function comparedRoutes(matches,ids){
 const selected=new Set(Array.isArray(ids)?ids:[]);
 return matches.filter(({route},index,all)=>selected.has(route.id)&&all.findIndex(item=>item.route.id===route.id)===index).slice(0,3).map(({route})=>route);
}
export function comparisonMarkup(routes){
 if(!routes.length)return '';
 return `<section class="route-comparison" id="route-comparison"><h3>Your route comparison</h3><p id="comparison-status" role="status">${routes.length} of 3 routes selected.${routes.length===1?' Choose another route to compare it here.':''}</p><p class="form-note">Published facts. Confirm current details with the managing organisation.</p><p class="comparison-scroll-hint form-note">Swipe the table to see carries and access.</p><div class="comparison-scroll" tabindex="0" role="region" aria-label="Selected route facts"><table aria-label="Published route comparison"><thead><tr><th scope="col">Route</th><th scope="col">Distance</th><th scope="col">Duration</th><th scope="col">Carries</th><th scope="col">Access</th></tr></thead><tbody>${routes.map(route=>{
  const p=route.planning||{};
  const distance=Number.isFinite(p.distanceKm)?`${p.distanceApproximate?'About ':''}${p.distanceKm} km${p.distanceIncludesPortages?' including portages':''}`:'Depends on itinerary';
  const duration=Array.isArray(p.durationDays)?`${p.durationDays[0]}${p.durationDays[0]===p.durationDays[1]?'':'–'+p.durationDays[1]} days`:'Not fixed';
  return `<tr><th scope="row"><a href="#route-${e(route.id)}">${e(route.name)}</a></th><td>${e(distance)}</td><td>${e(duration)}</td><td>${e(p.portageDescription||'Not published')}</td><td>${e(p.access||'Not published')}</td></tr>`;
 }).join('')}</tbody></table></div></section>`;
}
