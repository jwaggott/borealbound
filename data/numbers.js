// Browser number inputs and old saves share one definition of a known amount.
// Blank, boolean and structured values must not become a fabricated zero.
export function nonNegativeNumber(value,max=Infinity){
 if(typeof value!=='number'&&typeof value!=='string')return null;
 if(typeof value==='string'&&!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(value.trim()))return null;
 const amount=Number(value);
 return Number.isFinite(amount)&&amount>=0&&amount<=max?amount:null;
}
