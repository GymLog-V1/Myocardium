/* Kairos — timed CrossFit workouts: the library, three levels of each, and the clock and scoring rules. No screens here (see wod-ui.js).
   The seven classics and their levels follow crossfit.com, with small changes where a level needed gear the app can swap. The other six are our own.
   Weights are [men, women] in kg. Nothing about any person is kept in this file. */
(function(){
const St=window.FORM_STORE,S=St.S,D=window.FORM_DEFAULTS,P=window.FORM_PLANS;
// a move: exercise, reps (one number, or one per round), optional [men, women] kg
const m=(ex,n,kg)=>({ex,n,kg});
/* kind: amrap (as many rounds as you can in `min`), time (finish `rounds` fast, stop at `min`), every (one move each minute), tabata (20 s on, 10 s off).
   by:'move' means each move is ticked off once instead of whole rounds. lv: 0 Beginner, 1 Scaled, 2 Rx. */
const WODS=[
 {id:'swingbox',name:'Swing, Jump, Press',art:'swingbox',look:'t-bn',kind:'amrap',why:'The whole-body one. Hips, legs and shoulders take turns, so you can keep moving.',
  lv:[{min:10,moves:[m('kb-swing',10,[12,8]),m('box-step-up',8),m('db-thruster',6,[6,4])]},{min:12,moves:[m('kb-swing',12,[16,12]),m('box-jump',8),m('db-thruster',6,[10,6])]},{min:12,moves:[m('kb-swing',15,[24,16]),m('box-jump',10),m('db-thruster',8,[15,10])]}]},
 {id:'cindy',name:'Cindy',classic:1,art:'rings',look:'t-wn',kind:'amrap',why:'The famous bodyweight test. Small sets, twenty minutes, no hiding.',goal:['8 to 10 rounds','8 to 10 rounds','20 rounds'],
  lv:[{min:12,moves:[m('inverted-row',3),m('incline-push-up',6),m('air-squat',9)]},{min:20,moves:[m('pull-up',3),m('push-up',6),m('air-squat',9)]},{min:20,moves:[m('pull-up',5),m('push-up',10),m('air-squat',15)]}]},
 {id:'every',name:'Every Minute',art:'minute',look:'t-ik',kind:'every',why:'A new move starts each minute. Finish early and the rest of the minute is yours.',
  lv:[{min:9,moves:[m('kb-swing',10,[12,8]),m('step-burpee',6),m('sit-up',10)]},{min:12,moves:[m('kb-swing',12,[16,12]),m('burpee',8),m('sit-up',12)]},{min:12,moves:[m('kb-swing',18,[24,16]),m('burpee',12),m('sit-up',18)]}]},
 {id:'fran',name:'Fran',classic:1,art:'plate',look:'t-bg',kind:'time',why:'Short, sharp and well known. Pick a weight you could lift 15 times in a row.',goal:['Under 12 min','Under 10 min','Under 5 min'],
  lv:[{min:12,rounds:3,moves:[m('thruster',[21,15,9],[20,15]),m('inverted-row',[21,15,9])]},{min:12,rounds:3,moves:[m('thruster',[21,15,9],[35,25]),m('pull-up',[12,9,6])]},{min:12,rounds:3,moves:[m('thruster',[21,15,9],[43,29.5]),m('pull-up',[21,15,9])]}]},
 {id:'ropeball',name:'Rope + Wall Ball',art:'ropeball',look:'t-wn',kind:'amrap',why:'Light and quick. Good after a heavy lifting day, because nothing here loads your back.',
  lv:[{min:8,moves:[m('jump-rope',20),m('wall-ball',8,[4,3]),m('sit-up',8)]},{min:10,moves:[m('jump-rope',30),m('wall-ball',10,[6,4]),m('sit-up',10)]},{min:10,moves:[m('double-under',30),m('wall-ball',15,[9,6]),m('sit-up',15)]}]},
 {id:'helen',name:'Helen',classic:1,art:'run',look:'t-ik',kind:'time',why:'Run, swing, pull, three times. Start slower than you want to.',goal:['Under 13 min','Under 13 min','Under 10 min'],
  lv:[{min:15,rounds:3,moves:[m('run',200),m('kb-swing',15,[12,8]),m('inverted-row',9)]},{min:15,rounds:3,moves:[m('run',400),m('kb-swing',21,[16,12]),m('pull-up',8)]},{min:15,rounds:3,moves:[m('run',400),m('kb-swing',21,[24,16]),m('pull-up',12)]}]},
 {id:'rowsnatch',name:'Row + Snatch',art:'rowsnatch',look:'t-bg',kind:'time',why:'The rower sets the pace, one dumbbell does the rest.',
  lv:[{min:12,rounds:3,moves:[m('row-erg',200),m('db-snatch',8,[10,6]),m('incline-push-up',8)]},{min:14,rounds:4,moves:[m('row-erg',250),m('db-snatch',10,[16,10]),m('push-up',8)]},{min:14,rounds:4,moves:[m('row-erg',250),m('db-snatch',14,[22.5,15]),m('push-up',14)]}]},
 {id:'burpees',name:'Burpee Ladder',art:'mat',look:'t-bn',kind:'time',free:1,why:'No kit at all. The sets get shorter as you get more tired.',
  lv:[{min:10,rounds:3,moves:[m('step-burpee',[12,9,6]),m('air-squat',[12,9,6])]},{min:10,rounds:3,moves:[m('burpee',[15,12,9]),m('air-squat',[15,12,9])]},{min:12,rounds:3,moves:[m('burpee',[21,15,9]),m('air-squat',[42,30,18])]}]},
 {id:'annie',name:'Annie',classic:1,art:'rope',look:'t-ik',kind:'time',why:'Just a rope and the floor. The double-unders are the hard part.',goal:['10 to 12 min','8 to 10 min','7 to 8 min'],
  lv:[{min:12,rounds:5,moves:[m('jump-rope',[35,25,15,10,5]),m('sit-up',[35,25,15,10,5])]},{min:12,rounds:5,moves:[m('double-under',[30,25,20,15,10]),m('sit-up',[30,25,20,15,10])]},{min:12,rounds:5,moves:[m('double-under',[50,40,30,20,10]),m('sit-up',[50,40,30,20,10])]}]},
 {id:'tabata',name:'Tabata',art:'watch',look:'t-wn',kind:'tabata',free:1,why:'20 seconds on, 10 seconds off, one move at a time. Needs nothing but floor.',
  lv:[{sets:4,moves:[m('air-squat'),m('incline-push-up'),m('sit-up'),m('mountain-climber')]},{sets:6,moves:[m('air-squat'),m('push-up'),m('sit-up'),m('mountain-climber')]},{sets:8,moves:[m('air-squat'),m('push-up'),m('sit-up'),m('mountain-climber')]}]},
 {id:'karen',name:'Karen',classic:1,art:'ball',look:'t-bn',kind:'time',why:'One move, a lot of it. Tap after every 10 so you never lose count.',goal:['12 to 15 min','8 to 11 min','6 to 7 min'],
  lv:[{min:15,rounds:10,moves:[m('wall-ball',10,[4,3])]},{min:15,rounds:15,moves:[m('wall-ball',10,[6,4])]},{min:15,rounds:15,moves:[m('wall-ball',10,[9,6])]}]},
 {id:'jackie',name:'Jackie',classic:1,art:'wheel',look:'t-wn',kind:'time',by:'move',why:'A long row, then two big sets. Tick each one off as you go.',goal:['Under 12 min','Under 12 min','Under 8 min'],
  lv:[{min:14,rounds:1,moves:[m('row-erg',800),m('db-thruster',30,[6,4]),m('inverted-row',20)]},{min:14,rounds:1,moves:[m('row-erg',1000),m('thruster',50,[15,10]),m('pull-up',20)]},{min:14,rounds:1,moves:[m('row-erg',1000),m('thruster',50,[20,15]),m('pull-up',30)]}]},
 {id:'kelly',name:'Kelly',classic:1,art:'boxball',look:'t-bg',kind:'time',why:'The long one. Save it for a day with nothing else planned.',
  lv:[{min:30,rounds:4,moves:[m('run',200),m('box-step-up',20),m('wall-ball',20,[4,3])]},{min:35,rounds:4,moves:[m('run',400),m('box-jump',20),m('wall-ball',30,[6,4])]},{min:40,rounds:5,moves:[m('run',400),m('box-jump',30),m('wall-ball',30,[9,6])]}]},
];
const LEVELS=['Beginner','Scaled','Rx'];
const byId=id=>WODS.find(w=>w.id===id);

/* ---------- swaps inside a timed workout: what your gym doesn't have, or what hurts ---------- */
const ALT={'kb-swing':[['db-snatch',.6]],'box-jump':[['box-step-up',1],['jump-squat',1]],'box-step-up':[['reverse-lunge',1],['air-squat',1.5]],'db-thruster':[['thruster',1],['wall-ball',1.5]],'thruster':[['db-thruster',1],['wall-ball',1]],
 'wall-ball':[['db-thruster',.7],['air-squat',1.5]],'pull-up':[['inverted-row',1],['chin-up',1]],'inverted-row':[['pull-up',.5]],'push-up':[['incline-push-up',1]],'incline-push-up':[['push-up',.6]],'burpee':[['step-burpee',1]],'step-burpee':[['burpee',.7]],
 'double-under':[['jump-rope',1],['mountain-climber',.6]],'jump-rope':[['mountain-climber',.6],['double-under',.5]],'run':[['row-erg',1.25],['jump-rope',.25]],'row-erg':[['run',.8],['jump-rope',.2]],'db-snatch':[['kb-swing',1.2]],'mountain-climber':[['air-squat',1]]};
// usual weight of a move when it comes in as a swap, by level
const KG={'kb-swing':[[12,8],[16,12],[24,16]],'db-thruster':[[6,4],[10,6],[15,10]],'thruster':[[20,15],[35,25],[43,29.5]],'wall-ball':[[4,3],[6,4],[9,6]],'db-snatch':[[10,6],[16,10],[22.5,15]]};
// the no-jump version of a move, used when knees or hips are sore
const SOFT={'box-jump':'box-step-up','double-under':'mountain-climber','jump-rope':'mountain-climber','burpee':'step-burpee','run':'row-erg'};
const isM=ex=>ex==='run'||ex==='row-erg'; // measured in metres, not reps
const scale=(n,f,ex)=>{const r=x=>isM(ex)?Math.round(x*f/50)*50:Math.max(1,f===1?x:x*f>=15?Math.round(x*f/5)*5:Math.round(x*f));return n==null?n:Array.isArray(n)?n.map(r):r(n)};
const options=(w,lv,i)=>{const o=w.lv[lv].moves[i].ex;return[o,...(ALT[o]||[]).map(a=>a[0])].filter(x=>x===o||!w.lv[lv].moves.some(y=>y.ex===x)&&!(w.kind==='tabata'&&isM(x)))};

/* ---------- weights the gym actually has ---------- */
const lb=()=>S.settings.units==='lb',LB=2.20462;
const BELLS=[4,6,8,10,12,14,16,18,20,22,24,26,28,32,36,40],BALLS=[2,3,4,5,6,7,8,9,10,12,14];
const near=(L,kg)=>L.reduce((a,b)=>Math.abs(b-kg)<Math.abs(a-kg)-1e-9?b:a);
const isBarEx=ex=>/-bar$/.test(St.exById(ex).kind);
function nice(ex,kg){if(kg==null)return null;if(ex==='kb-swing')return near(BELLS,kg);if(ex==='wall-ball')return lb()?Math.max(4,Math.round(kg*LB/2)*2)/LB:near(BALLS,kg);
 if(lb()){const s=5;return Math.max(s,Math.round(kg*LB/s)*s)/LB}const s=isBarEx(ex)?.5:kg<=10?1:.5;return Math.max(s,Math.round(kg/s)*s)}
function step(ex,kg,d){if(ex==='kb-swing'||ex==='wall-ball'&&!lb()){const L=ex==='kb-swing'?BELLS:BALLS;return L[Math.max(0,Math.min(L.length-1,L.indexOf(near(L,kg))+d))]}
 const u=lb()?1/LB:1,s=(lb()?ex==='wall-ball'?2:5:isBarEx(ex)?2.5:kg+d*.1<10||kg===10&&d<0?1:2.5)*u,lo=isBarEx(ex)?(lb()?15*u:5):s;
 const v=d>0?Math.floor(kg/s+1e-6)+1:Math.ceil(kg/s-1e-6)-1;return Math.max(lo,Math.min(200,v*s))}
const male=()=>(S.settings.food||{}).sex==='m';
const pair=ex=>/^db-thruster$/.test(ex); // one in each hand

/* ---------- a set-up: {id, lv, sw:{moveIndex: exercise}, kg:{exercise: kg}} ---------- */
const sore=()=>!!(S.settings.profile||{}).joints;
const logs=id=>S.sessions.filter(s=>s.wod&&s.wod.id===id);
function levelFor(id){const l=logs(id)[0];if(l)return Math.max(0,Math.min(2,l.wod.lv+(l.wod.feel==='easy'?1:l.wod.feel==='hard'?-1:0)));
 const p=P.profile();return!p||P.gentle(p)?0:p.level==='year'?2:1}
function setup(id,lv=levelFor(id)){const w=byId(id),sw={},last=logs(id).find(s=>s.wod.lv===lv);
 if(last)w.lv[lv].moves.forEach((x,i)=>{const e=(last.wod.moves[i]||{}).ex;if(e&&e!==x.ex&&options(w,lv,i).includes(e))sw[i]=e});
 else if(sore())w.lv[lv].moves.forEach((x,i)=>{const e=SOFT[x.ex];if(e&&options(w,lv,i).includes(e))sw[i]=e});
 return{id,lv,sw,kg:{}}}
// The weight to start from: the one last used for this move at this level, else the level's own.
const lastKg=(c,ex)=>{for(const s of S.sessions)if(s.wod&&s.wod.lv===c.lv&&s.wod.id===c.id){const x=s.wod.moves.find(y=>y.ex===ex&&y.kg!=null);if(x)return x.kg}return null};
function movesOf(c){const w=byId(c.id),L=w.lv[c.lv];return L.moves.map((x,i)=>{const ex=(c.sw||{})[i]||x.ex,a=ex!==x.ex&&(ALT[x.ex]||[]).find(y=>y[0]===ex);
 const base=ex===x.ex?x.kg:(KG[ex]||[])[c.lv],std=base?nice(ex,base[male()?0:1]):null;
 return{ex,was:ex!==x.ex?x.ex:null,n:a?scale(x.n,a[1],ex):x.n,kg:std==null?null:(c.kg||{})[ex]??lastKg(c,ex)??std,rx:base||null}})}
const nAt=(x,r)=>Array.isArray(x.n)?x.n[Math.min(r,x.n.length-1)]:x.n;

/* ---------- the plan of a workout: everything the clock needs, fixed when it starts ---------- */
const REST=60;
function plan(c){const w=byId(c.id),L=w.lv[c.lv],moves=movesOf(c),p={kind:w.kind,moves,min:L.min,rounds:L.rounds||null,by:w.by||null};
 if(w.kind==='every'){p.segs=Array.from({length:L.min},(_,i)=>({t:60,i:i%moves.length,on:true}));}
 if(w.kind==='tabata'){p.sets=L.sets;p.segs=[];moves.forEach((_,i)=>{for(let k=0;k<L.sets;k++){p.segs.push({t:20,i,on:true,k});if(k<L.sets-1)p.segs.push({t:10,i,on:false})}if(i<moves.length-1)p.segs.push({t:REST,i:i+1,on:false,long:true})})}
 p.total=p.segs?p.segs.reduce((a,s)=>a+s.t,0):L.min*60;
 p.steps=w.kind==='time'?(w.by==='move'?moves.length:L.rounds):w.kind==='amrap'?null:p.segs.filter(s=>s.on).length;return p}
function segAt(p,t){let a=0;for(let i=0;i<p.segs.length;i++){if(t<a+p.segs[i].t)return{...p.segs[i],n:i,left:a+p.segs[i].t-t,at:a};a+=p.segs[i].t}return null}
// intervals of work that are fully behind you at t seconds
const madeAt=(p,t)=>{let a=0,n=0;for(const s of p.segs){a+=s.t;if(s.on&&t>=a-.05)n++}return n};
const repsIn=(p,r)=>p.moves.reduce((a,x)=>a+(isM(x.ex)?0:nAt(x,r)||0),0);
const stepReps=(p,i)=>p.by==='move'?(isM(p.moves[i].ex)?0:nAt(p.moves[i],0)):repsIn(p,i);
const estMin=c=>{const p=plan(c);return p.segs?Math.round(p.total/60):p.min};

/* ---------- the clock: everything comes from timestamps, so a locked phone or a reload never loses time ---------- */
const LEAD=10;
const elapsed=(r,now=Date.now())=>((r.pausedAt||now)-r.startAt-(r.pausedMs||0))/1000; // below zero during the 10 second count-in
function start(c){return{...c,plan:plan(c),st:'run',startAt:Date.now()+LEAD*1000,pausedMs:0,pausedAt:null,taps:[]}}
/* ---------- results ---------- */
function totals(p,r){ // reps (or metres) of each move that were really done
 const out=p.moves.map(()=>0);
 if(p.kind==='every'||p.kind==='tabata'){const on=p.segs.filter(s=>s.on).slice(0,r.made);if(p.kind==='every')on.forEach(s=>{out[s.i]+=nAt(p.moves[s.i],0)});return out}
 if(p.by==='move')for(let i=0;i<r.rounds;i++)out[i]+=nAt(p.moves[i],0);
 else for(let k=0;k<r.rounds;k++)p.moves.forEach((x,i)=>{out[i]+=nAt(x,k)});
 let left=r.reps||0;if(left)(p.by==='move'?[r.rounds]:p.moves.map((_,i)=>i)).forEach(i=>{const x=p.moves[i];if(!x||isM(x.ex))return;const n=Math.min(left,nAt(x,p.by?0:r.rounds));out[i]+=n;left-=n});
 return out}
// What is stored with the workout
function result(run,r){const p=run.plan,t=totals(p,r);return{id:run.id,lv:run.lv,kind:p.kind,min:p.min,of:p.steps,by:p.by||undefined,...r,splits:run.taps.slice(0,r.rounds||0),
 moves:p.moves.map((x,i)=>({ex:x.ex,n:x.n,kg:x.kg,reps:t[i]})).filter((x,i)=>p.kind!=='tabata'||p.segs.filter(s=>s.on).slice(0,r.made).some(s=>s.i===i)||r.made===p.steps),done:true}}
const perRound=w=>w.moves.reduce((a,x)=>a+(isM(x.ex)?0:nAt(x,0)||0),0);
const points=w=>w.kind==='amrap'?w.rounds*perRound(w)+(w.reps||0):w.kind==='time'?(w.capped?-1e6+w.moves.reduce((a,x)=>a+(isM(x.ex)?x.reps/100:x.reps),0):-w.t/1000):w.made;
// Two results are only compared when the work was the same: level, moves, reps and weight.
const key=w=>[w.id,w.lv,w.min,w.of,...w.moves.map(x=>[x.ex,x.n,x.kg==null?'':Math.round(x.kg*10)].join(':'))].join('|');
const sameWork=(w,skip)=>logs(w.id).filter(s=>s.id!==skip&&key(s.wod)===key(w));
function isBest(w,skip){const o=sameWork(w,skip);return o.length>0&&o.every(s=>points(w)>points(s.wod))}
const mmss=s=>{s=Math.max(0,Math.floor(s));return`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`};
const score=w=>w.kind==='amrap'?{big:String(w.rounds),small:w.reps?`+ ${w.reps}`:w.rounds===1?'round':'rounds',say:`${w.rounds} round${w.rounds===1?'':'s'}${w.reps?` + ${w.reps} rep${w.reps===1?'':'s'}`:''}`}
 :w.kind==='time'?w.capped?{big:`${w.rounds}/${w.of}`,small:w.reps?`+ ${w.reps}`:w.by?'done':'rounds',say:`${w.rounds} of ${w.of} ${w.by?'moves':'rounds'}${w.reps?` + ${w.reps} reps`:''}, ${w.early?'stopped early':'time ran out'}`}:{big:mmss(w.t/1000),small:'',say:mmss(w.t/1000)}
 :{big:`${w.made}/${w.of}`,small:w.kind==='every'?'minutes':'rounds',say:`${w.made} of ${w.of} ${w.kind==='every'?'minutes':'rounds'}`};
const volume=w=>w.moves.reduce((a,x)=>a+(x.kg||0)*(pair(x.ex)?2:1)*(x.reps||0),0);

/* ---------- which one today ---------- */
function forDay(d,plan=St.planId()){const L=d&&d.wod;if(!L)return null;const n=S.sessions.filter(s=>s.day===d.id&&(s.plan||'gym')===plan&&s.wod).length;return byId(L[n%L.length])}
function todays(){const day=Math.floor(St.pd(St.ymd()).getTime()/864e5),p=P.profile(),L=WODS.filter(w=>w.id!=='kelly'&&(!p||p.place!=='home'||w.free)),recent=S.sessions.slice(0,3).filter(s=>s.wod).map(s=>s.wod.id),ok=L.filter(w=>!recent.includes(w.id));return(ok.length?ok:L)[((day%(ok.length||L.length))+(ok.length||L.length))%(ok.length||L.length)]}
window.FORM_WOD={WODS,LEVELS,LEAD,byId,options,step,pair,isM,sore,logs,levelFor,setup,movesOf,nAt,plan,segAt,madeAt,repsIn,stepReps,estMin,elapsed,start,totals,result,points,sameWork,isBest,score,volume,forDay,todays,mmss,male};
})();
