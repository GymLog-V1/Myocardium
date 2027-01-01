/* Kairos — grocery list: seven days of planned meals, turned into what to buy.
   Ticks, days and added things live in settings.food.shop, on the device. */
(function(){
const St=window.FORM_STORE,F=window.FORM_MEALS,S=St.S,U=St.U;
/* What to buy: [name, aisle, unit, art]. Units: g, ml, n (pieces), can or loaf. */
const AISLES=[['meat','Meat and fish'],['veg','Fruit and veg'],['dairy','Dairy and eggs'],['cup','Cupboard']];
const BUY={
 chicken:['Chicken breast','meat','g'],thigh:['Chicken thighs','meat','g','chicken'],pork:['Pork loin','meat','g'],beef:['Lean beef mince','meat','g'],salmon:['Salmon','meat','g','fish'],
 veg:['Vegetables','veg','g'],banana:['Bananas','veg','n'],apple:['Apples','veg','n'],blueberries:['Blueberries','veg','g'],potato:['Potatoes','veg','g'],
 eggs:['Eggs','dairy','n','eggbox'],milk:['Milk','dairy','ml'],yogurt:['Plain yogurt','dairy','g'],'greek-yogurt':['Greek yogurt','dairy','g'],paneer:['Paneer','dairy','g'],tofu:['Firm tofu','dairy','g'],
 rice:['Rice','cup','g'],dal:['Dal','cup','g'],atta:['Atta','cup','g'],oats:['Oats','cup','g'],bread:['Bread','cup','loaf'],pasta:['Pasta','cup','g'],chickpeas:['Chickpeas','cup','can'],'black-beans':['Black beans','cup','can'],tuna:['Tuna','cup','can'],'peanut-butter':['Peanut butter','cup','g'],whey:['Whey','cup','g'],oil:['Oil or ghee','cup','ml'],
};
/* Plan food -> what it takes from the shop, per gram or per piece. Plans weigh food cooked, shops sell it raw:
   meat and fish follow the raw and cooked entries in the food library, rounded up a little. Rice, pasta and dal are dry weight.
   100 g of khichdi is about 16 g rice, 16 g dal and a little ghee. A roti is about 30 g of atta, a loaf about 20 slices. Cans are drained weight. */
const TAKES={
 'chicken-cooked':{chicken:1.4},'thigh-cooked':{thigh:1.3},'pork-cooked':{pork:1.3},'beef-cooked':{beef:1.35},salmon:{salmon:1.25},
 veg:{veg:1.1},banana:{banana:1},apple:{apple:1},blueberries:{blueberries:1},potato:{potato:1.1},
 egg:{eggs:1},milk:{milk:1},yogurt:{yogurt:1},'greek-yogurt':{'greek-yogurt':1},paneer:{paneer:1},tofu:{tofu:1},
 'rice-cooked':{rice:.36},khichdi:{rice:.16,dal:.16,oil:.0125},dal:{dal:.25,oil:.02},roti:{atta:30},oats:{oats:1},bread:{bread:1/20},pasta:{pasta:.43},
 chickpeas:{chickpeas:1/240},'black-beans':{'black-beans':1/240},tuna:{tuna:1/120},'peanut-butter':{'peanut-butter':16},whey:{whey:30},oil:{oil:5},
};
const cfg=()=>F.cfg().shop||{};
const save=p=>F.save({shop:{...cfg(),...p}});
const add=(date,n)=>{const d=St.pd(date);d.setDate(d.getDate()+n);return St.ymd(d)};
const got=()=>cfg().got||{},extra=()=>cfg().extra||[];
const started=()=>Object.keys(got()).length>0||extra().some(x=>x.got);
// The week starts today (tomorrow in the late evening) and stays put once something is ticked, until its seven days are over
const fresh=()=>{const t=St.ymd();return new Date().getHours()>=20?add(t,1):t};
const over=()=>{const s=cfg().start;return!!s&&St.ymd()>add(s,6)};
const start=()=>cfg().start&&started()&&!over()?cfg().start:fresh();
const days=()=>{const a=(cfg().days||[]).filter(d=>d>=0&&d<7);return a.length?a:[1,2,3,4,5]};
const week=()=>{const s=start(),on=days();return[0,1,2,3,4,5,6].map(i=>{const date=add(s,i),wd=St.pd(date).getDay();return{date,wd,on:on.includes(wd)}})};
// Gym days: the ones already known, then up to the weekly goal. Only the number matters, because the list adds the days up.
function plannedWeek(){
 const w=week().filter(d=>d.on),T=S.settings.targets,known=w.filter(d=>St.dayType(d.date)==='train').length,gym=Math.min(w.length,Math.max(known,S.settings.weeklyTarget||0));
 const order=[...w].sort((a,b)=>(St.dayType(b.date)==='train')-(St.dayType(a.date)==='train'));
 return{gym,days:order.map((d,i)=>({...d,meals:F.planned(d.date,i<gym?T.train:T.rest)}))};
}
const clean=(q,u)=>{const e=1e-6,up=s=>Math.ceil(q/s-e)*s;return u==='g'||u==='ml'?up(q<250?10:q<1000?50:100):Math.ceil(q-e)};
function needs(){
 const m={};for(const d of plannedWeek().days)for(const k of F.SLOTS)for(const i of d.meals[k].items)for(const[id,x]of Object.entries(TAKES[i.foodId]||{}))m[id]=(m[id]||0)+x*i.qty;
 return m;
}
const say=(q,u)=>{const lb=!U.kg(),r=(x,d=1)=>String(Math.round(x*10**d)/10**d);
 if(u==='g')return lb?(q>=340?`${r(Math.ceil(q/45.359-.01)/10)} lb`:`${Math.ceil(q/28.35-.01)} oz`):q>=1000?`${r(q/1000)} kg`:`${q} g`;
 if(u==='ml')return lb?`${Math.ceil(q/29.57-.01)} fl oz`:q>=1000?`${r(q/1000)} L`:`${q} ml`;
 return u==='n'?String(q):`${q} ${q===1?u:u==='loaf'?'loaves':u+'s'}`};
const NOTE={eggs:q=>q>12?`${Math.ceil(q/12)} boxes of 12`:'1 box of 12',bread:(q,w)=>`${w.bread} slice${w.bread===1?'':'s'}`,chicken:()=>'Raw',thigh:()=>'Raw, boneless',pork:()=>'Raw',beef:()=>'Raw',salmon:()=>'Raw',rice:()=>'Dry',pasta:()=>'Dry',dal:(q,w)=>w.khichdi?w.dal?'Dry, moong and toor':'Dry, moong':'Dry',atta:(q,w)=>`For ${w.roti} roti`,chickpeas:()=>'400 g size',
 'black-beans':()=>'400 g size',tuna:()=>'170 g size',whey:(q,w)=>`${w.whey} scoop${w.whey===1?'':'s'}`,veg:()=>'Any you like','peanut-butter':(q,w)=>`${w['peanut-butter']} tbsp`};
/* The list: each thing with the amount still to buy. If the plan changes after a tick and needs clearly more, the thing comes back with the difference. */
function list(){
 const n=needs(),g=got(),used={};for(const d of plannedWeek().days)for(const k of F.SLOTS)for(const i of d.meals[k].items)used[i.foodId]=(used[i.foodId]||0)+i.qty;
 return Object.keys(BUY).filter(id=>n[id]>0).map(id=>{const[name,aisle,u,art]=BUY[id],need=clean(n[id],u),have=started()&&!over()&&g[id]||0,more=have>0&&need-have>need*.1,q=more?clean(need-have,u):need;
  return{id,name,aisle,art:art||id,need,done:have>0&&!more,more,amount:(more?'+':'')+say(q,u),note:more?'More than you ticked':(NOTE[id]||(()=>''))(need,used)}});
}
const extras=()=>extra().filter(x=>!over()||!x.got).map(x=>({...x,done:!!x.got}));
const all=()=>[...list(),...extras()];
async function tick(id){ // the first tick pins the week; a tick after the week is over begins the next one
 const s=start(),fromOld=over(),g=fromOld?{}:{...got()},ex=extras().map(({done,...x})=>({...x})),x=ex.find(e=>e.id===id);
 if(x)x.got=!x.got;else{const it=list().find(i=>i.id===id);if(!it)return;if(it.done)delete g[id];else g[id]=it.need}
 await save({start:s,got:g,extra:ex});
}
async function toggleDay(wd){const d=days(),n=d.includes(wd)?d.filter(x=>x!==wd):[...d,wd];if(!n.length)return false;await save({days:n});return true}
async function addExtra(n){n=n.trim().slice(0,60);if(!n)return;await save({extra:[...extras().map(({done,...x})=>x),{id:St.uid('x'),n}],...(over()?{got:{},start:null}:{})})}
const dropExtra=id=>save({extra:extra().filter(x=>x.id!==id)});
async function again(){const was=St.clone(cfg());await save({start:null,got:{},extra:extra().filter(x=>!x.got)});return()=>save(was)}
const text=title=>{const L=list().filter(i=>!i.done),x=extras().filter(i=>!i.done);
 return[title,...[...aisles(L).map(({l,a})=>[l,a.map(i=>`${i.name}, ${i.amount}${i.note?` (${i.note[0].toLowerCase()+i.note.slice(1)})`:''}`)]),['Also',x.map(i=>i.n)]].filter(a=>a[1].length).map(([l,a])=>`${l}\n${a.map(t=>'- '+t).join('\n')}`)].join('\n\n')};
// Aisles that have something in them, named after what they hold
const aisles=L=>AISLES.map(([k,l])=>{const a=L.filter(i=>i.aisle===k),has=id=>a.some(i=>i.id===id);
 return{k,l:k==='dairy'&&!has('eggs')?`Dairy${has('tofu')?' and tofu':''}`:k==='meat'&&!has('salmon')?'Meat':k==='meat'&&a.length===1?'Fish':l,a}}).filter(x=>x.a.length);
window.FORM_SHOP={aisles,AISLES,BUY,TAKES,week,plannedWeek,list,extras,all,started,tick,toggleDay,addExtra,dropExtra,again,text};
})();
