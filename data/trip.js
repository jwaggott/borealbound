// These record past experience, not qualifications or route-suitability ratings.
export const experienceQuestions=[
 {key:'experience',label:'Overnight canoe trips completed',help:'Count trips that included camping and travelling by canoe.',options:[['none','0 overnight canoe trips'],['one-two','1–2 overnight canoe trips'],['three-five','3–5 overnight canoe trips'],['six-plus','6 or more overnight canoe trips'],['unsure','Not sure yet']]},
 {key:'portageExperience',label:'What have you carried on a portage?',help:'A portage is a walk carrying your canoe or gear between water access points.',options:[['none','I have not carried gear on a portage'],['pack','I have carried a loaded pack, but not a canoe'],['canoe-short','I have carried a canoe and gear on portages up to 500 m'],['canoe-long','I have carried a canoe and gear on portages longer than 500 m'],['unsure','Not sure yet']]},
 {key:'movingWater',label:'Moving-water practice',help:'Record practice or trips on flowing water, rather than a general confidence rating.',options:[['none','No moving-water paddling'],['instruction','Practised moving-water skills with an instructor'],['guided-one-two','Completed 1–2 moving-water trips with a qualified leader'],['guided-three-plus','Completed 3 or more moving-water trips with a qualified leader'],['trip-leader','Planned and completed moving-water trips as the group’s trip leader'],['unsure','Not sure yet']]}
];
export function experienceLabel(key,value){return experienceQuestions.find(q=>q.key===key)?.options.find(([id])=>id===value)?.[1]||value||'Not entered';}
export function departureLabel(trip){return trip.dateTbd===true?'Departure date TBD':trip.date||'Departure date not entered';}
export function validDeparture(date){
 if(typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date))return false;
 const parsed=new Date(date+'T00:00:00Z');return !Number.isNaN(parsed.valueOf())&&parsed.toISOString().slice(0,10)===date;
}
export function missingTripFields(trip={}){
 const missing=[];
 if(!['Friends','Family','School or camp','Solo','Other'].includes(trip.group))missing.push('who is coming');
 const size=Number(trip.size),days=Number(trip.days);
 if(!Number.isInteger(size)||size<1||size>100)missing.push('group size');
 if(!Number.isInteger(days)||days<1||days>90)missing.push('days on the water');
 if(trip.dateTbd!==true&&!validDeparture(trip.date))missing.push('departure date or TBD');
 for(const q of experienceQuestions)if(!q.options.some(([id])=>id===trip[q.key]))missing.push(q.label.toLowerCase());
 return missing;
}
