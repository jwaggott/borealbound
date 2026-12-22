export const costCategories=[['transport','Transport'],['permits','Permits and campsites'],['rentals','Rentals'],['food','Food'],['other','Other']];
export function costSummary(costs={},people){
 const entries=costCategories.map(([key])=>costs[key]).filter(value=>value!==''&&value!==null&&value!==undefined&&Number.isFinite(Number(value))&&Number(value)>=0);
 const total=Math.round(entries.reduce((sum,value)=>sum+Number(value),0)*100)/100;
 const size=Number(people);const validSize=Number.isInteger(size)&&size>0&&size<=100;
 return {entered:entries.length,complete:entries.length===costCategories.length,total,perPerson:entries.length&&validSize?Math.round(total/size*100)/100:null};
}
