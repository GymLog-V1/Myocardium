/* Kairos — meal plans: targets from height, weight, goal, age and daily activity, and portions sized to them.
   Nothing about any person is kept in this file: answers, foods left out and swaps live in settings.food, on the device. */
(function(){
const St=window.FORM_STORE,S=St.S,D=window.FORM_DEFAULTS;
const SLOTS=['breakfast','lunch','dinner','snacks'],MEATS=['chicken','pork','beef'];
// Food groups a person can leave out, and the library foods in each
const EATS=[['chicken','Chicken',['chicken-cooked','thigh-cooked']],['pork','Pork',['pork-cooked']],['beef','Beef',['beef-cooked']],['fish','Fish',['tuna','salmon']],['eggs','Eggs',['egg']],['dairy','Milk, paneer, whey',['whey','milk','yogurt','greek-yogurt','paneer']]];
const groupOf=id=>(EATS.find(e=>e[2].includes(id))||[])[0];
/* One meal: name, short name for small labels, art, where it fits (b, m = lunch or dinner, s) and its foods.
   A food is [id, amount, role, least, most]. Role P grows with the protein target, C with the calories, none stays put.
   Amounts are grams, or pieces for foods counted per serving. 'meat' is always chicken, pork or beef, chicken first. */
const MEALS={
 oats:{n:'Oats and whey',fit:'b',f:[['oats',80,'C',30,130],['whey',1],['milk',200],['banana',1]]},
 yogurt:{n:'Yogurt bowl',fit:'b',f:[['greek-yogurt',250,'P',150,350],['oats',50,'C',30,110],['banana',1],['peanut-butter',2,'C',0,4]]},
 eggs:{n:'Eggs on toast',fit:'b',f:[['egg',3,'P',2,5],['bread',2,'C',1,4],['banana',1]]},
 pboats:{n:'Peanut butter oats',s:'PB oats',fit:'b',f:[['oats',80,'C',30,130],['peanut-butter',2,'P',1,4],['banana',1]]},
 scramble:{n:'Tofu scramble on toast',s:'Tofu, toast',fit:'b',f:[['tofu',150,'P',80,280],['bread',2,'C',1,4],['veg',100],['oil',1]]},
 khichdi:{n:'Khichdi and eggs',s:'Khichdi, eggs',fit:'m',f:[['khichdi',300,'C',150,500],['egg',3,'P',2,5],['roti',1,'C',0,3]]},
 curry:{n:'Curry and rice',fit:'m',f:[['meat',180,'P',80,300],['rice-cooked',200,'C',75,400],['veg',150],['oil',2]]},
 pasta:{n:'One-pan pasta',fit:'m',f:[['meat',150,'P',80,300],['pasta',250,'C',100,450],['veg',150],['oil',2]]},
 tray:{n:'Tray bake',fit:'m',f:[['meat',180,'P',100,320],['potato',350,'C',150,700],['veg',150],['oil',2]]},
 dalpaneer:{n:'Dal, paneer and roti',s:'Dal, paneer, roti',fit:'m',f:[['dal',220,'C',120,350],['paneer',70,'P',40,150],['roti',2,'C',1,5],['veg',100]]},
 tofu:{n:'Tofu curry and rice',s:'Tofu and rice',fit:'m',f:[['tofu',180,'P',100,350],['rice-cooked',180,'C',75,400],['veg',150],['oil',2]]},
 chana:{n:'Chana and rice',fit:'m',f:[['chickpeas',250,'P',120,350],['rice-cooked',150,'C',75,350],['veg',100],['oil',1]]},
 beans:{n:'Beans, rice and eggs',s:'Beans and rice',fit:'m',f:[['black-beans',200,'C',100,300],['rice-cooked',200,'C',75,400],['egg',2,'P',1,4],['veg',100]]},
 tuna:{n:'Tuna sandwich',fit:'m',f:[['tuna',120,'P',80,250],['bread',3,'C',2,4],['veg',100],['oil',1]]},
 salmon:{n:'Salmon and rice',fit:'m',f:[['salmon',160,'P',100,250],['rice-cooked',200,'C',75,400],['veg',150]]},
 dahi:{n:'Dahi and an apple',s:'Dahi, apple',fit:'s',f:[['yogurt',200],['apple',1]]},
 greek:{n:'Yogurt and berries',s:'Yogurt, berries',fit:'s',f:[['greek-yogurt',200,'P',150,350],['blueberries',80]]},
 shake:{n:'Shake and a banana',s:'Shake, banana',fit:'s',f:[['whey',1],['milk',250,'C',100,450],['banana',1]]},
 pbtoast:{n:'Peanut butter toast and milk',s:'PB toast, milk',fit:'s',f:[['milk',250,'C',100,500],['bread',1],['peanut-butter',1]]},
 applepb:{n:'Apple and peanut butter',s:'Apple, PB',fit:'s',f:[['apple',1],['peanut-butter',2,'C',1,3]]},
};
const FIT={breakfast:'b',lunch:'m',dinner:'m',snacks:'s'};
const PLANS=[
 {id:'desi',name:'Desi High-Protein',look:'desi',art:'curry',cut:'chicken-cooked',line:'Oats, khichdi and eggs, then meat with rice. Home cooking with the protein turned up.',meals:['oats','khichdi','curry','dahi']},
 {id:'veg',name:'Vegetarian',look:'vgt',art:'dalpaneer',cut:'chicken-cooked',line:'No meat, fish or eggs. Dal, paneer, tofu and dairy carry the protein.',meals:['oats','dalpaneer','tofu','greek'],no:['chicken','pork','beef','fish','eggs']},
 {id:'quick',name:'Quick & Easy',look:'qk',art:'pasta',cut:'chicken-cooked',line:'About 15 minutes a meal. Cans, sandwiches and one pan.',meals:['yogurt','tuna','pasta','shake']},
 {id:'budget',name:'Budget',look:'bud',art:'eggs',cut:'thigh-cooked',line:'Eggs, beans, potatoes and the cheaper cuts. No whey needed.',meals:['eggs','beans','tray','pbtoast']},
];
const byId=id=>PLANS.find(p=>p.id===id);
const cfg=()=>S.settings.food||{};
const current=()=>byId(cfg().plan)||null;
const save=async patch=>{S.settings.food={...cfg(),...patch};await St.kv('settings',S.settings)};

/* ---------- targets ---------- */
/* Resting energy from Mifflin-St Jeor, times 1.4 for a sitting day or 1.55 on your feet. A gym day adds 150 kcal, building muscle adds 8%.
   Protein is 1.8 g per kg, 2 g for building muscle (guidance for people who train is 1.4 to 2.0). At a higher body weight it is counted
   from a BMI of 27.5, because extra body fat needs no extra protein. There is no calorie deficit anywhere. Adults only. */
function targetsOf({kg,cm,age,sex,day,goal}){
 const ree=10*kg+6.25*cm-5*age+(sex==='m'?5:sex==='f'?-161:-78),m=goal==='muscle',r=x=>Math.round(x/10)*10;
 const rest=ree*(day==='feet'?1.55:1.4)*(m?1.08:1),p=Math.round(Math.min(kg,27.5*(cm/100)**2)*(m?2:1.8)/5)*5;
 return{train:{kcal:r(rest+150),p},rest:{kcal:r(rest),p}};
}
const details=()=>{const p=S.settings.profile||{},w=S.weights[0],f=cfg();return{cm:p.cm,kg:w&&w.kg,goal:p.goal,age:f.age,sex:f.sex,day:f.day}};
const suggested=()=>{const d=details();return d.cm&&d.kg&&d.goal&&d.age>=18&&d.sex&&d.day?targetsOf(d):null};

/* ---------- which meals ---------- */
const off=()=>cfg().off||[];
const meats=()=>MEATS.filter(m=>!off().includes(m));
const hasMeat=id=>MEALS[id].f.some(x=>x[0]==='meat');
const okMeal=(id,plan)=>{const no=[...off(),...(plan&&plan.no||[])];return MEALS[id].f.every(([f])=>f==='meat'?MEATS.some(m=>!no.includes(m)):!no.includes(groupOf(f)))};
const options=slot=>Object.keys(MEALS).filter(id=>MEALS[id].fit===FIT[slot]&&okMeal(id));
// The plan's own meals, with the nearest allowed one where a food is left out. Never the same meal twice in a day.
function mealsOf(plan){
 const used=plan.meals.filter(id=>okMeal(id,plan)),out={};
 SLOTS.forEach((s,i)=>{let id=plan.meals[i];if(!okMeal(id,plan)){const all=Object.keys(MEALS).filter(x=>MEALS[x].fit===FIT[s]&&okMeal(x,plan));id=(hasMeat(id)?all.find(x=>x==='salmon'&&!used.includes(x)):0)||all.find(x=>!used.includes(x))||all[0];used.push(id)}out[s]=id});
 return out;
}
const meatNow=m=>{const a=meats(),w=m||cfg().meat;return a.includes(w)?w:a[0]};

/* ---------- portions ---------- */
const foodOf=id=>St.foodById(id)||D.FOODS.find(f=>f.id===id);
const unitOf=id=>D.FOODS.find(f=>f.id===id).per==='serving'?'serving':'g';
const sum=items=>items.reduce((a,i)=>{const m=St.macros(foodOf(i.foodId),i.qty,i.unit);return{kcal:a.kcal+m.kcal,p:a.p+m.p}},{kcal:0,p:0});
const step=id=>unitOf(id)==='serving'?1:/^(rice-cooked|khichdi|pasta|potato)$/.test(id)?25:10;
const cutOf=(m,plan)=>m==='chicken'?(plan||PLANS[0]).cut:m+'-cooked';
/* Tries protein and calorie scales on a grid and keeps the best fit. Protein short of the target costs most; far above it costs a little. */
function solve(ids,t,meat,plan){
 const foods=ids.flatMap((id,k)=>MEALS[id].f.map(([f,q,r,lo,hi])=>{const x=f==='meat'?cutOf(meat,plan):f,m=St.macros(foodOf(x),1,unitOf(x));return{k,x,q,r,lo,hi,s:step(x),kc:m.kcal,p:m.p}}));
 const row=(r,s)=>foods.filter(f=>f.r===r).map(f=>[f,Math.round(Math.min(f.hi,Math.max(f.lo,f.q*s))/f.s)*f.s]);
 const tot=L=>L.reduce((a,[f,q])=>[a[0]+f.kc*q,a[1]+f.p*q],[0,0]),grid=(a,b)=>{const o=[];for(let s=a;s<=b;s+=.05)o.push(s);return o};
 const base=tot(foods.filter(f=>!f.r).map(f=>[f,f.q])),P=grid(.4,2.6).map(s=>{const L=row('P',s);return[s,L,tot(L)]}),C=grid(.3,2.6).map(s=>{const L=row('C',s);return[s,L,tot(L)]});
 let best;for(const[sp,LP,p]of P)for(const[sc,LC,c]of C){const kc=base[0]+p[0]+c[0],g=base[1]+p[1]+c[1];
  const e=Math.abs(kc-t.kcal)/t.kcal*2+Math.max(0,t.p-g)/t.p*4+Math.max(0,g-t.p*1.25)/t.p*.5+.05*Math.abs(Math.log(sp))+.02*Math.abs(Math.log(sc));if(!best||e<best.e)best={e,LP,LC}}
 const q=new Map([...best.LP,...best.LC]);
 return ids.map((id,k)=>foods.filter(f=>f.k===k).map(f=>({foodId:f.x,qty:f.r?q.get(f):f.q,unit:unitOf(f.x)})).filter(i=>i.qty>0));
}
const made=(id,meat,items)=>({id,meat:hasMeat(id)?meat:null,name:MEALS[id].n,items,...sum(items)});
const memo=new Map();
function dayOf(plan,t,meat){ // the whole day at once, so the four meals add up to the target
 const ids=Object.values(mealsOf(plan)),used=ids.flatMap(id=>MEALS[id].f.map(f=>f[0]==='meat'?cutOf(meat,plan):f[0])).map(x=>{const f=foodOf(x);return[x,f.kcal,f.p,f.per,f.servingG]});
 const key=JSON.stringify([ids,t,meat,used]);if(!memo.has(key)){if(memo.size>40)memo.clear();memo.set(key,solve(ids,{kcal:Math.max(800,t.kcal),p:Math.max(30,t.p)},meat,plan))}
 const L=memo.get(key),out={};SLOTS.forEach((s,i)=>out[s]=made(ids[i],meat,St.clone(L[i])));return out;
}
// Another meal in place of `was`: the same dish with other meat keeps the protein, any other dish is sized to the same calories and protein
function instead(was,id,meat,plan){
 if(id===was.id&&(!was.meat||meat===was.meat))return was;
 if(id===was.id){const cut=cutOf(was.meat,plan);return made(id,meat,was.items.map(i=>{if(i.foodId!==cut)return i;const x=cutOf(meat,plan);return{...i,foodId:x,qty:Math.round(sum([i]).p/St.macros(foodOf(x),1,'g').p/10)*10||i.qty}}))}
 return made(id,meat,solve([id],{kcal:was.kcal,p:Math.max(1,was.p)},meat,plan)[0]);
}
const usable=x=>x&&MEALS[x.id]&&okMeal(x.id)&&(!hasMeat(x.id)||meats().includes(x.meat));
function swapFor(date,slot){const f=cfg(),a=((f.once||{})[date]||{})[slot],b=(f.swaps||{})[slot];return usable(a)?a:usable(b)?b:null}
function baseFor(date,t){const p=current();return p&&dayOf(p,t||St.targetsFor(date),meatNow())}
function planned(date,t){const p=current();if(!p)return null;const d=baseFor(date,t),out={};for(const s of SLOTS){const x=swapFor(date,s);out[s]=x?instead(d[s],x.id,x.meat,p):d[s]}return out}
async function swap(date,slot,id,meat,every,wasEvery){
 const f=cfg(),was=St.clone(f),once=St.clone(f.once||{}),swaps={...f.swaps},x={id,meat:hasMeat(id)?meat:null};
 const base=baseFor(date)[slot];if(every){if(id===base.id&&x.meat===base.meat)delete swaps[slot];else swaps[slot]=x;if(once[date])delete once[date][slot]}else{if(wasEvery)delete swaps[slot];(once[date]=once[date]||{})[slot]=x}
 Object.keys(once).sort().slice(0,-14).forEach(k=>delete once[k]); // two weeks of one-off swaps is plenty
 await save({once,swaps});return async()=>{S.settings.food=was;await St.kv('settings',S.settings)};
}
async function use(id,meat){ // choosing a plan also moves the daily targets, when there are details to work them out from
 const was={food:St.clone(cfg()),targets:St.clone(S.settings.targets)},t=suggested(),keep=id===cfg().plan;if(t)S.settings.targets=t;
 await save({plan:id,meat,...(keep?{}:{swaps:{},once:{}})});
 return async()=>{S.settings.food=was.food;S.settings.targets=was.targets;await St.kv('settings',S.settings)};
}
async function stop(){const was=St.clone(cfg());await save({plan:null});return async()=>{S.settings.food=was;await St.kv('settings',S.settings)}}
async function log(date,slot){const out=[],m=planned(date)[slot];for(const i of m.items)out.push(await St.addEntry(St.entryFrom(foodOf(i.foodId),i.qty,i.unit,slot,date)));return out}
// Plans in the order to show them: the one in use, then Vegetarian first for someone who eats no meat or fish
const ordered=()=>{const c=current(),v=!meats().length;return PLANS.slice().sort((a,b)=>(b===c)-(a===c)||(v?(b.id==='veg')-(a.id==='veg'):0))};
const NAMES={'chicken-cooked':'chicken breast','thigh-cooked':'chicken thigh','pork-cooked':'pork loin','beef-cooked':'lean beef mince','rice-cooked':'rice','egg':'egg','roti':'roti','whey':'whey','oil':'oil','yogurt':'dahi','greek-yogurt':'Greek yogurt','veg':'vegetables','peanut-butter':'peanut butter','potato':'potatoes','tofu':'firm tofu','tuna':'canned tuna'};
const COUNT={whey:'scoop',oil:'tsp','peanut-butter':'tbsp',bread:'slice'};
const say=i=>{const n=NAMES[i.foodId]||(foodOf(i.foodId).name.split(/[,(]/)[0].trim().toLowerCase()),c=COUNT[i.foodId],q=i.qty;
 return i.unit==='g'?`${n} ${q}\u00a0g`:c?`${q}\u00a0${c}${q>1&&/^(scoop|slice)$/.test(c)?'s':''} ${n}`:`${q}\u00a0${n}${q>1&&n!=='roti'?'s':''}`};
const list=m=>{const t=m.items.map(say).join(', ');return t[0].toUpperCase()+t.slice(1)};
window.FORM_MEALS={SLOTS,MEATS,EATS,MEALS,PLANS,byId,cfg,current,save,targetsOf,details,suggested,off,meats,meatNow,hasMeat,okMeal,options,mealsOf,dayOf,instead,baseFor,planned,swap,use,stop,log,ordered,list,cutOf,sum};
})();
