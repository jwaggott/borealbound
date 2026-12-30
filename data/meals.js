import {nonNegativeNumber} from './numbers.js';
// Original starter menu ideas. Quantities are editable cooking estimates per person, not dietary prescriptions.
const ingredient=(id,name,amount,unit='g')=>({id,name,amount,unit});
export const recipes=[
 {id:'oats',slot:'breakfast',name:'Apple and raisin porridge',vegan:true,allergens:['gluten'],why:'A warm one-pot breakfast with dry ingredients you can portion at home.',ingredients:[ingredient('oats','Rolled oats',80),ingredient('raisins','Raisins',30),ingredient('dried-apple','Dried apple',20)],steps:['Heat drinking-quality water in your pot.','Cook the oats following the packet directions, then stir in the fruit. Add more water to the texture you like.']},
 {id:'granola',slot:'breakfast',name:'Granola with milk and fruit',vegan:false,allergens:['gluten','milk'],why:'A no-cook option for mornings when you want to pack up quickly.',ingredients:[ingredient('granola','Nut-free granola — check label',100),ingredient('milk-powder','Milk powder',30),ingredient('raisins','Raisins',30)],steps:['Prepare the milk powder with drinking-quality water following its label.','Add granola and fruit, and eat promptly.']},
 {id:'rice-breakfast',slot:'breakfast',name:'Rice-flake breakfast with fruit',vegan:true,allergens:[],why:'A simple alternative without the milk or wheat ingredients used in other options.',ingredients:[ingredient('rice-flakes','Plain rice flakes — check label',90),ingredient('dried-apple','Dried apple',30),ingredient('raisins','Raisins',25)],steps:['Prepare rice flakes with drinking-quality water as the packet directs.','Stir in the dried fruit and serve.']},
 {id:'wraps',slot:'lunch',name:'Bean and vegetable wraps',vegan:true,allergens:['gluten'],why:'A quick lunch using an unopened shelf-stable bean pouch, with no cooler assumed.',ingredients:[ingredient('tortillas','Wheat tortillas',2,'each'),ingredient('ready-beans','Ready-to-eat beans in shelf-stable pouches',150),ingredient('veg-crisps','Dried vegetable crisps',25)],steps:['Use beans labelled shelf-stable and ready to eat. Open only what the group will eat now.','Fill the tortillas with beans and vegetable crisps. Follow the pouch label for handling after opening.']},
 {id:'couscous',slot:'lunch',name:'Couscous and chickpea bowls',vegan:true,allergens:['gluten'],why:'A compact warm lunch that uses the same pot as dinner.',ingredients:[ingredient('couscous','Quick-cooking couscous',90),ingredient('ready-chickpeas','Ready-to-eat chickpeas in shelf-stable pouches',120),ingredient('dried-veg','Dehydrated vegetables',20)],steps:['Prepare couscous and dried vegetables according to their packets using drinking-quality water.','Add ready-to-eat chickpeas and serve. Handle opened pouches according to the label.']},
 {id:'rice-cakes',slot:'lunch',name:'Rice cakes and lentil bowls',vegan:true,allergens:[],why:'A no-cook alternative with ready-to-eat lentils; check all labels for your group.',ingredients:[ingredient('rice-cakes','Plain rice cakes — check label',6,'each'),ingredient('ready-lentils','Ready-to-eat lentils in shelf-stable pouches',200),ingredient('veg-crisps','Dried vegetable crisps',30)],steps:['Open a ready-to-eat lentil pouch and portion into bowls.','Serve with rice cakes and vegetable crisps. Follow package storage instructions.']},
 {id:'rice-dinner',slot:'dinner',name:'Rice, lentils and vegetables',vegan:true,allergens:[],why:'A filling one-pot meal built from dry ingredients and ready-cooked lentils.',ingredients:[ingredient('instant-rice','Plain instant rice — check label',110),ingredient('ready-lentils','Ready-to-eat lentils in shelf-stable pouches',150),ingredient('dried-veg','Dehydrated vegetables',30)],steps:['Prepare the rice and vegetables using their packet directions.','Add ready-cooked lentils, heat through and serve. Check labels for water amounts and storage requirements.']},
 {id:'pasta',slot:'dinner',name:'Tomato pasta with beans',vegan:true,allergens:['gluten'],why:'Familiar camp food with a dry sauce mix and no fresh meat to keep cold.',ingredients:[ingredient('pasta','Dry pasta',120),ingredient('tomato-powder','Tomato powder or dry sauce mix — check label',30),ingredient('ready-beans','Ready-to-eat beans in shelf-stable pouches',150)],steps:['Cook pasta in drinking-quality water following its packet.','Prepare the sauce mix as directed, then stir through pasta and ready-to-eat beans and heat through.']},
 {id:'potato',slot:'dinner',name:'Potato and bean bowls',vegan:true,allergens:[],why:'An easy change from rice and pasta, using a plain potato mix without added milk.',ingredients:[ingredient('potato-flakes','Plain dairy-free potato flakes — check label',100),ingredient('ready-beans','Ready-to-eat beans in shelf-stable pouches',180),ingredient('dried-veg','Dehydrated vegetables',30)],steps:['Prepare the vegetables and potato flakes according to their labels.','Warm the ready-cooked beans and serve together. Choose a potato mix that suits your dietary needs.']},
 {id:'cold-dinner',slot:'dinner',name:'Ready-to-eat bean bowls and rice cakes',vegan:true,allergens:[],why:'A no-stove fallback for evenings when you want a simple meal without cooking.',ingredients:[ingredient('ready-beans','Ready-to-eat beans in shelf-stable pouches',250),ingredient('rice-cakes','Plain rice cakes — check label',8,'each'),ingredient('veg-crisps','Dried vegetable crisps',40)],steps:['Use beans specifically labelled ready to eat and shelf-stable.','Serve with rice cakes and vegetables. Eat opened portions now and follow the label for safe handling.']},
 {id:'seed-breakfast',slot:'breakfast',name:'Rice cakes with sunflower spread and fruit',vegan:true,allergens:[],why:'A no-cook breakfast using a shelf-stable seed spread; check the labels for your group.',ingredients:[ingredient('rice-cakes','Plain rice cakes — check label',6,'each'),ingredient('sunflower-spread','Sunflower seed spread — check label',50),ingredient('dried-apple','Dried apple',35)],steps:['Spread the rice cakes and serve with dried fruit.','Follow storage instructions for the spread, and add food to suit your group’s appetite.']},
 {id:'fruit-snacks',slot:'snack',name:'Dried fruit and rice cakes',vegan:true,allergens:[],why:'Easy to portion into a day bag and eat without cooking.',ingredients:[ingredient('dried-apple','Dried apple',50),ingredient('rice-cakes','Plain rice cakes — check label',4,'each')],steps:['Pack individual portions in reusable containers.','Add more snacks to suit appetite and the length of your paddling day.']},
 {id:'crackers',slot:'snack',name:'Crackers and dried fruit',vegan:true,allergens:['gluten'],why:'A simple mix of sweet and savoury snacks for breaks.',ingredients:[ingredient('crackers','Plain crackers — check label',60),ingredient('raisins','Raisins',50)],steps:['Divide the crackers and fruit between day bags.','Keep snacks protected from water and include them in your wildlife-safe food storage.']}
];
export const mealSlots=['breakfast','lunch','dinner','snack'];
export const mealLabels={breakfast:'Breakfast',lunch:'Lunch',dinner:'Dinner',snack:'Snacks'};
export function allowedRecipes(slot,preferences={}) {
 const excluded=Array.isArray(preferences.exclude)?preferences.exclude:[];
 const cold=['granola','seed-breakfast','wraps','rice-cakes','fruit-snacks','crackers','cold-dinner'];
 return recipes.filter(recipe=>recipe.slot===slot&&(!preferences.noStove||cold.includes(recipe.id))&&(preferences.diet!=='vegan'||recipe.vegan)&&!recipe.allergens.some(a=>excluded.includes(a)));
}
export function getMeal(plan,day,slot) {
 const saved=plan.choices?.[`${day}-${slot}`];
 if(saved==='none')return null;
 const options=allowedRecipes(slot,plan);
 return options.find(r=>r.id===saved)||options[day%options.length]||null;
}
export function groceryList(plan,people,days) {
 const entries=new Map();
 for(let day=0;day<days;day++)for(const slot of mealSlots){
  const recipe=getMeal(plan,day,slot);
  if(!recipe)continue;
  for(const item of recipe.ingredients){
   const key=item.id+'-'+item.unit;
   const entry=entries.get(key)||{...item,amount:0,usedBy:[]};
   entry.amount+=item.amount*mealServings(plan,`${day}-${slot}`,people);
   if(!entry.usedBy.includes(recipe.name))entry.usedBy.push(recipe.name);
   entries.set(key,entry);
  }
 }
 return [...entries.values()].sort((a,b)=>a.name.localeCompare(b.name));
}
export function quantityLabel(amount,unit) {
 return unit==='g'&&amount>=1000?`${Number((amount/1000).toFixed(2))} kg`:`${Number(amount.toFixed(1))} ${unit}`;
}
export const foodSources=[
 {title:'Food safety in warm weather',url:'https://www.canada.ca/en/health-canada/services/seasonal-food-safety/summer-food-safety-tips.html'},
 {title:'Backcountry food storage',url:'https://blog.ontarioparks.ca/backcountry-basics-food-storage/'},
 {title:'Backcountry preparation',url:'https://www.ontarioparks.ca/backcountry/safetyandetiquette'}
];

export function mealServings(plan,key,people) {
 const value=nonNegativeNumber(plan.servings?.[key],100);
 return Number.isInteger(value)&&value>=1?value:people;
}

export function foodPacked(value){return nonNegativeNumber(value)??0;}
