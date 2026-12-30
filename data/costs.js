import {nonNegativeNumber} from './numbers.js';
export const costCategories=[['transport','Transport'],['permits','Permits and campsites'],['rentals','Rentals'],['food','Food'],['other','Other']];
export function costEntries(costs={}){return costCategories.map(([key,label])=>({key,label,amount:nonNegativeNumber(costs?.[key],1000000)}));}
export function costSummary(costs={},people){
 const entries=costEntries(costs).map(entry=>entry.amount).filter(value=>value!==null);
 const total=Math.round(entries.reduce((sum,value)=>sum+Number(value),0)*100)/100;
 const size=nonNegativeNumber(people,100);const validSize=Number.isInteger(size)&&size>0&&size<=100;
 return {entered:entries.length,complete:entries.length===costCategories.length,total,perPerson:entries.length&&validSize?Math.round(total/size*100)/100:null};
}
