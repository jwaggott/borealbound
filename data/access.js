const text=value=>typeof value==='string'?value.trim():'';
export function accessPlan(plan={}){
 const raw=plan?.access||{},launch=text(raw.launch),returnType=['same-access','one-way'].includes(raw.returnType)?raw.returnType:'';
 return {launch,returnType,takeout:returnType==='same-access'?launch:returnType==='one-way'?text(raw.takeout):'',returnPlan:returnType==='one-way'?text(raw.returnPlan):'',notes:text(raw.notes)};
}
export function missingAccessFields(plan){
 const access=accessPlan(plan),missing=[];
 if(!access.launch)missing.push('launch');
 if(!access.returnType)missing.push('returnType');
 if(access.returnType==='one-way'){
  if(!access.takeout)missing.push('takeout');
  if(!access.returnPlan)missing.push('returnPlan');
 }
 return missing;
}
const labels={launch:'launch location',returnType:'where you will finish',takeout:'take-out location',returnPlan:'return arrangement'};
export function accessReviewReasons(plan){return missingAccessFields(plan).map(field=>'Add '+labels[field]+'.');}
export const accessReturnLabel=value=>value==='same-access'?'Finish at the launch':value==='one-way'?'Finish at a different take-out':'Not decided';
