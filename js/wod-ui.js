/* Kairos — screens for the timed workouts: the library, the set-up page, the full-screen clock and the score. Rules and data are in wod.js.
   ui.js hands over its small helpers, so this file never touches the normal set-by-set workout. */
window.FORM_WOD_UI=function(X){
const St=window.FORM_STORE,{S,U}=St,W=window.FORM_WOD,G=window.FORM_GEAR,{esc,icon,toast,buzz,render}=X;
const $=s=>document.querySelector(s);
let wd=null,filter='all',beeped='';
// what a move is called in a list: [one, many, before the name]
const NAME={'kb-swing':['kettlebell swing','kettlebell swings'],'box-step-up':['box step-up','box step-ups'],'db-thruster':['dumbbell thruster','dumbbell thrusters'],'box-jump':['box jump','box jumps'],'inverted-row':['inverted row','inverted rows'],'incline-push-up':['incline push-up','incline push-ups'],'air-squat':['squat','squats'],'pull-up':['pull-up','pull-ups'],'push-up':['push-up','push-ups'],'step-burpee':['step-back burpee','step-back burpees'],'sit-up':['sit-up','sit-ups'],'burpee':['burpee','burpees'],'thruster':['thruster','thrusters'],'jump-rope':['rope jump','rope jumps'],'wall-ball':['wall ball','wall balls'],'double-under':['double-under','double-unders'],'run':['run','run'],'row-erg':['row','row'],'db-snatch':['dumbbell snatch','dumbbell snatches'],'mountain-climber':['mountain climber','mountain climbers'],'jump-squat':['jump squat','jump squats'],'reverse-lunge':['reverse lunge','reverse lunges'],'chin-up':['chin-up','chin-ups']};
const named=(ex,n=2)=>(NAME[ex]||[St.exById(ex).name.toLowerCase(),St.exById(ex).name.toLowerCase()])[n===1?0:1];
const cap=s=>s[0].toUpperCase()+s.slice(1);
const count=(x,n)=>n==null?'':W.isM(x.ex)?`${Array.isArray(n)?n.join('-'):n} m`:Array.isArray(n)?n.join('-'):String(n);
const line=(x,r)=>{const n=r==null?x.n:W.nAt(x,r);return n==null?cap(named(x.ex)):`${count(x,n)} ${named(x.ex,n)}`};
const load=x=>x.kg==null?'':`${W.pair(x.ex)?'2 × ':''}${U.show(x.kg)} ${U.label()}`;
const mins=n=>`${n} minute${n===1?'':'s'}`;
function rules(p){
 if(p.kind==='amrap')return`As many rounds as you can in ${mins(p.min)}.`;
 if(p.kind==='every')return`A new move every minute, for ${mins(p.min)}.`;
 if(p.kind==='tabata')return`20 seconds on, 10 seconds off. ${p.sets} rounds of each move.`;
 if(p.by==='move')return`Once through, as fast as you can. Stop at ${mins(p.min)}.`;
 return`${p.rounds} rounds${p.moves.some(x=>Array.isArray(x.n))?' that get shorter':''}, as fast as you can. Stop at ${mins(p.min)}.`}
const kindOf=w=>({amrap:'most rounds',time:'for time',every:'every minute',tabata:'intervals'})[w.kind];
const meta=(w,c=W.setup(w.id))=>`${w.kind==='time'?'Up to ':''}${W.estMin(c)} min, ${kindOf(w)}`;
const last=id=>W.logs(id)[0];
const day=k=>St.pd(k).toLocaleDateString(undefined,{day:'numeric',month:'short'});

/* ---------- the library ---------- */
const FILTERS=[['all','All'],['classic','Classics'],['short','Short'],['free','No gear']];
function lib(){
 if(wd)return setupPage(wd,false);
 const t=W.todays(),show=w=>filter==='all'||(filter==='short'?W.estMin(W.setup(w.id))<=12:!!w[filter]),list=W.WODS.filter(w=>show(w)&&!(filter==='all'&&w===t));
 const tile=w=>{const l=last(w.id);return`<button type="button" class="wt ${w.look}" data-a="w-see" data-k="${w.id}"><b>${esc(w.name)}</b><span>${meta(w).replace('Up to ','Up to\u00a0').replace(' min','\u00a0min').replace('for time','for\u00a0time')}</span>${l?`<em>Last ${esc(W.score(l.wod).big)}${l.wod.kind==='amrap'&&l.wod.reps?' + '+l.wod.reps:''}</em>`:''}<i aria-hidden="true">${G.gear(w.art)}</i></button>`};
 return`${filter==='all'?`<section class="w-day ${t.look}"><div class="f-art" aria-hidden="true">${G.gear(t.art)}</div><p class="w-k">Today’s pick</p><h2>${esc(t.name)}</h2><p class="w-l">${esc(t.why)}</p><p class="w-m">${meta(t)}</p><button type="button" class="btn big wide" data-a="w-see" data-k="${t.id}">See the workout</button></section>`:''}
 <div class="chp w-f" role="radiogroup" aria-label="Show">${FILTERS.map(([k,l])=>`<button type="button" class="chip" role="radio" aria-checked="${k===filter}" data-a="w-f" data-k="${k}">${l}</button>`).join('')}</div>
 <div class="w-grid">${list.map(tile).join('')}</div>
 <p class="fine pad">These count towards your week, and ${esc(St.nextDay().id)} stays next in your plan. The classics were first published by CrossFit. Kairos is not connected to CrossFit, LLC. If you are pregnant, injured or have a heart condition, check with a doctor first.</p>`}

/* ---------- set-up: level, weights, swaps ---------- */
const LEVEL_SAY=['Fewer reps, lighter weights, easier moves. The right place to start.','Real work, with weights you can keep moving.','Exactly as written. Hard, even for people who train a lot.'];
function setupPage(c,inDay){
 const w=W.byId(c.id),p=W.plan(c),l=last(c.id),soft=W.sore()&&p.moves.some(x=>x.was),goal=w.goal&&w.goal[c.lv],rx=p.moves.filter(x=>x.rx&&c.lv===2&&!x.was);
 return`<div class="w-set"><div class="w-hero ${w.look}"><div class="w-hd"><button type="button" class="icon-btn bare" data-a="w-back" aria-label="${inDay?'Back to your lifts':'Back to all workouts'}">‹</button>${inDay?'<button type="button" class="link" data-a="w-other">Different workout</button>':''}</div><div class="f-art" aria-hidden="true">${G.gear(w.art)}</div>
  <p class="w-k">${inDay?'Last part of today':w.classic?'Classic':meta(w,c)}</p><h1>${esc(w.name)}</h1><p class="w-l">${rules(p)}</p></div>
 <div class="seg" role="radiogroup" aria-label="Level">${W.LEVELS.map((n,i)=>`<button type="button" role="radio" aria-checked="${i===c.lv}" data-a="w-lv" data-k="${i}">${n}</button>`).join('')}</div>
 <p class="w-say">${LEVEL_SAY[c.lv]}${goal?` Aim for <b>${goal[0].toLowerCase()+goal.slice(1)}</b>.`:''}</p>
 <ol class="w-mv">${p.moves.map((x,i)=>{const opt=W.options(w,c.lv,i);return`<li>${icon(St.exById(x.ex),'sm')}<div class="sp"><b>${line(x)}</b>${x.was?`<span class="fine">instead of ${named(x.was)}</span>`:''}<div class="w-ls"><button type="button" class="link quiet" data-a="w-how" data-k="${x.ex}" aria-label="How to do ${named(x.ex)}">How to</button>${opt.length>1?`<button type="button" class="link quiet" data-a="w-swap" data-i="${i}" aria-label="Swap ${named(x.ex)} for ${named(opt[(opt.indexOf(x.ex)+1)%opt.length])}">Swap</button>`:''}</div></div>
  ${x.kg==null?'':`<div class="w-kg"><button type="button" data-a="w-kg" data-ex="${x.ex}" data-n="-1" aria-label="Lighter ${named(x.ex)}">−</button><span aria-live="polite"><b>${U.show(x.kg)}</b><small>${U.label()}${W.pair(x.ex)?' each':''}</small></span><button type="button" data-a="w-kg" data-ex="${x.ex}" data-n="1" aria-label="Heavier ${named(x.ex)}">+</button></div>`}</li>`}).join('')}</ol>
 ${soft?'<p class="w-note">Your profile says your knees or hips are sore, so the jumps and runs are already swapped out.</p>':''}
 ${rx.length?`<p class="w-note">Rx weights: ${rx.map(x=>`${named(x.ex)} ${U.show(x.rx[0])} ${U.label()} for men, ${U.show(x.rx[1])} ${U.label()} for women`).join('; ')}.</p>`:''}
 ${l?`<p class="w-note"><b>Last time:</b> ${esc(W.score(l.wod).say)}, ${W.LEVELS[l.wod.lv]}, ${esc(day(l.date))}.</p>`:''}
 <p class="w-note"><b>${inDay?'Before you start:':'Warm up first:'}</b> ${inDay?'rest a few minutes, set up your gear, and do a few slow reps of each move.':'5 minutes of easy movement, then a few slow, light reps of each move.'} Stop a set when your form slips, not after.</p>
 <div class="w-go"><button type="button" class="btn big hot wide" data-a="w-start">Start, 10 second countdown</button></div></div>`}
function howSheet(ex){const e=St.exById(ex);X.sheet(esc(e.name),`<div class="exhead">${icon(e,'lg')}<p class="lede">${esc(e.how||'Move with control through the full range, and stop when your form slips.')}</p></div>${X.btn3d(ex)}`)}
function otherSheet(){X.sheet('Pick a different one',`<div>${W.WODS.map(w=>`<button type="button" class="exrow w-or" data-w="${w.id}"><span class="w-oi ${w.look}" aria-hidden="true">${G.gear(w.art)}</span><span class="sp"><b>${esc(w.name)}</b><span class="fine">${meta(w)}</span></span><span class="chev">›</span></button>`).join('')}</div>`,sh=>sh.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{S.active.wod=W.setup(b.dataset.w);St.saveActive(true);X.closeSheet();render();scrollTo(0,0)}))}

/* ---------- the clock. Two copies of the screen sit on top of each other, dark and coloured; the coloured one is cut to the fill level, so text stays readable everywhere ---------- */
const run=()=>{const a=S.active;return a&&a.wod&&a.wod.st==='run'?a.wod:null};
const jig=[0,1.5,-1,2,-.5];
function tally(n){let o='',x=6;for(let i=0;i<n;i++){const k=i%5;if(k===4){o+=`<path d="M${x-46} 37L${x-2} 9"/>`;x+=14}else{o+=`<path d="M${x+jig[k]} ${6+jig[(k+2)%5]}L${x-jig[k]} ${40-jig[(k+1)%5]}"/>`;x+=11}}return`<svg class="wr-t" viewBox="0 0 ${Math.max(x+4,60)} 46" style="--w:${Math.max(x+4,60)}" aria-hidden="true">${o}</svg>`}
function face(r){ // everything that depends on the moment, as plain values
 const p=r.plan,t=W.elapsed(r),n=r.taps.length;
 if(t<0)return{ph:'lead',key:'lead',label:'Get ready',ck:String(Math.ceil(-t)),f:0,left:-t};
 if(p.segs){const s=W.segAt(p,t);if(!s)return{ph:'over'};const on=s.on;
  return{ph:on?'on':'rest',key:'s'+s.n,seg:s,left:s.left,ck:String(Math.ceil(s.left)),f:on?s.left/s.t:0,label:p.kind==='every'?`Minute ${s.n+1} of ${p.segs.length}`:on?`Round ${s.k+1} of ${p.sets}`:s.long?'Long rest':'Rest'}}
 const left=p.total-t;if(left<=0)return{ph:'over'};
 return p.kind==='amrap'?{ph:'on',key:'n'+n,left,ck:W.mmss(Math.ceil(left)),f:left/p.total,label:'Time left'}:{ph:'on',key:'n'+n,left,ck:W.mmss(t),f:n/p.steps,label:`Stop at ${p.min}:00`}}
function stage(r,f){const p=r.plan,n=r.taps.length,mv=(x,k,cls='')=>`<li class="${cls}"><b>${line(x,k)}</b>${x.kg!=null?`<span>${load(x)}</span>`:''}</li>`;let mid;const fit=a=>`style="--l:${Math.max(8,...a.map(s=>s.length))};--x:${Math.max(0,...p.moves.map(x=>x.kg==null?0:load(x).length*9.5+10))}px"`;
 if(p.segs){const i=f.seg?f.seg.i:0,x=p.moves[i],nx=f.seg&&p.segs.slice(f.seg.n+1).find(s=>s.on),rest=f.ph==='rest'||f.ph==='lead';
  mid=`<p class="wr-h">${rest?'Next up':p.kind==='every'?'This minute':'Go'}</p><ul class="wr-m one" ${fit([line(x,0)])}>${mv(x,0)}</ul>${!rest&&nx&&nx.i!==i?`<p class="wr-s">Then ${line(p.moves[nx.i],0)}</p>`:''}`}
 else if(p.by==='move')mid=`<ul class="wr-m" ${fit(p.moves.map(x=>line(x,0)))}>${p.moves.map((x,i)=>mv(x,0,i<n?'dn':i===n?'':'nx')).join('')}</ul>`;
 else mid=`<p class="wr-h">Round ${n+1}${p.kind==='time'?` of ${p.rounds}`:''}</p><ul class="wr-m" ${fit(p.moves.map(x=>line(x,n)))}>${p.moves.map(x=>mv(x,n)).join('')}</ul>`;
 const sp=n?r.taps[n-1]-(r.taps[n-2]||0):0;
 return`<div class="wr-c"><p class="wr-k">${r.pausedAt?'Paused':f.label}</p><div class="wr-n ${f.ck.length<3?'solo':''}" data-ck>${f.ck}</div></div><div class="wr-b">${mid}${n&&!p.by?`<div class="wr-r">${tally(n)}<span>Last round ${W.mmss(sp/1000)}</span></div>`:''}</div>`}
function runPage(r){const p=r.plan,w=W.byId(r.id),f=face(r),n=r.taps.length,fin=p.steps&&n===p.steps-1;if(f.ph==='over')return'<div class="wr"></div>';
 const big=r.pausedAt?'<button type="button" class="wr-go" data-a="w-play">Resume</button>':f.ph==='lead'||p.segs?'':`<button type="button" class="wr-go" data-a="w-tap">${fin?'Finish':p.by?`${cap(named(p.moves[n].ex))} done`:'Round done'}</button>`;
 return`<div class="wr ${w.look} ${f.ph} ${r.pausedAt?'hold':''} ${p.segs?'int':''}" style="--f:${f.f}"><div class="wr-l a">${stage(r,f)}</div><div class="wr-l b" aria-hidden="true">${stage(r,f)}</div>
 <p class="vh" role="status">${p.segs?`${f.label}. ${f.seg?line(p.moves[f.seg.i],0):''}`:n?`${n} ${p.by?'moves':'rounds'} done`:''}</p>
 <div class="wr-d">${big}<div class="wr-a">${n?'<button type="button" data-a="w-undo">Undo</button>':`<span>${esc(w.name)}</span>`}${r.pausedAt||f.ph==='lead'?'':'<button type="button" data-a="w-pause">Pause</button>'}<button type="button" data-a="w-stop">${f.ph==='lead'?'Cancel':'End'}</button></div></div></div>`}

/* ---------- sound: three short beeps before a change, one long one on it ---------- */
function tone(hz,len,wait=0){const ac=X.audio();if(!S.settings.sound||!ac)return;try{const t=ac.currentTime+wait,o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.value=hz;o.connect(g);g.connect(ac.destination);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.12,t+.012);g.gain.setValueAtTime(.12,t+len-.04);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.start(t);o.stop(t+len+.02)}catch{}}
const go=()=>{tone(1047,.5);buzz(120)},low=()=>{tone(392,.4);buzz([60,60,60])},endSound=()=>{tone(784,.25);tone(784,.25,.32);tone(1047,.7,.64);buzz([200,100,200,100,300])};
let shown='';
function tick(){const r=run(),el=$('.wr');if(!r){shown='';return}
 if(r.pausedAt)return;const f=face(r);
 if(f.ph==='over')return over(r);
 const k=f.ph+f.key,sec=Math.ceil(f.left);
 const counts=f.ph==='lead'||r.plan.segs||f.left<3.2;if(counts&&sec<=3&&sec>0&&beeped!==k+sec){beeped=k+sec;tone(659,.11)}
 if(shown!==k){const was=shown;shown=k;if(was){if(f.ph==='rest')low();else if(was==='leadlead'||r.plan.segs)go();if(el)render()}}
 if(!el||!el.isConnected)return;el.style.setProperty('--f',f.f);el.querySelectorAll('[data-ck]').forEach(x=>{if(x.textContent!==f.ck){x.textContent=f.ck;x.classList.toggle('solo',f.ck.length<3)}})}
setInterval(tick,100);
function over(r){const p=r.plan;endSound();toEnd(r,p.segs?{made:p.steps}:p.kind==='amrap'?{rounds:r.taps.length,reps:0}:{rounds:r.taps.length,reps:0,capped:true,t:p.total*1000})}
function toEnd(r,res){r.st='end';r.res=res;if(r.pausedAt){r.pausedMs+=Date.now()-r.pausedAt;r.pausedAt=null}play(S.active);beeped=shown='';X.closeSheet();St.saveActive(true);if(X.onTrain()){render();scrollTo(0,0)}}
// the whole workout pauses with the clock, so its length stays right
const play=a=>{if(a.pausedAt){a.pausedMs+=Date.now()-a.pausedAt;a.pausedAt=null}};

/* ---------- the score ---------- */
const roomFor=r=>{const p=r.plan;return p.segs||p.kind==='time'&&!r.res.capped?0:Math.max(0,W.stepReps(p,Math.min(r.res.rounds,(p.steps||1e9)-1))-1)};
function endPage(r){
 const p=r.plan,w=W.byId(r.id),x=r.res,s=W.score({...x,kind:p.kind,of:p.steps,by:p.by}),max=roomFor(r),open=X.openItems();
 const st=(k,label,v,hi)=>`<div class="w-st"><p>${label}</p><div><button type="button" data-a="w-res" data-k="${k}" data-n="-1" aria-label="Fewer ${label.toLowerCase()}" ${v<=0?'disabled':''}>−</button><b aria-live="polite">${v}</b><button type="button" data-a="w-res" data-k="${k}" data-n="1" aria-label="More ${label.toLowerCase()}" ${v>=hi?'disabled':''}>+</button></div></div>`;
 let sum=0;const at=p.segs||p.by||!max?[]:p.moves.filter(y=>!W.isM(y.ex)).slice(0,-1).map(y=>({n:sum+=W.nAt(y,x.rounds),ex:y.ex}));
 return`<div class="w-set"><div class="w-hero end ${w.look}"><div class="f-art" aria-hidden="true">${G.gear(w.art)}</div><p class="w-k">${esc(w.name)}, ${W.LEVELS[r.lv]}</p><h1 class="w-big">${s.big}${s.small?`<small>${s.small}</small>`:''}</h1><p class="w-l">${p.kind==='time'?x.capped?(x.early?'You stopped early. What you did still counts.':'Time ran out. What you did still counts.'):'Done. That is your time.':x.early?'You stopped early. What you did still counts.':'Time. Put the weight down and breathe.'}</p></div>
 ${p.segs?st('made',p.kind==='every'?'Minutes you finished':'Rounds you finished',x.made,p.steps):p.kind==='amrap'?st('rounds','Full rounds',x.rounds,99):''}
 ${max?`${st('reps',p.by?`Extra ${named(p.moves[x.rounds].ex)}`:'Extra reps after that',x.reps,max)}${at.length?`<div class="chips w-at">${at.map(y=>`<button type="button" class="chip" data-a="w-reps" data-n="${y.n}" aria-pressed="${x.reps===y.n}">Got through the ${named(y.ex)}, ${y.n}</button>`).join('')}</div>`:''}`:''}
 <p class="lbl">How did it feel?</p><div class="seg" role="radiogroup" aria-label="How did it feel?">${[['easy','Too easy'],['right','About right'],['hard','Too hard']].map(([k,l])=>`<button type="button" role="radio" aria-checked="${r.feel===k}" data-a="w-feel" data-k="${k}">${l}</button>`).join('')}</div>
 <p class="fine">${r.feel==='easy'&&r.lv<2?`Next time starts at ${W.LEVELS[r.lv+1]}.`:r.feel==='hard'&&r.lv>0?`Next time starts at ${W.LEVELS[r.lv-1]}.`:'This sets your level for next time.'}</p>
 <div class="w-go"><button type="button" class="btn big hot wide" data-a="w-save">${open?'Save and go back to your lifts':'Save workout'}</button>${p.kind==='time'&&!x.capped?'<button type="button" class="link quiet" data-a="w-more">Not finished? Keep going</button>':''}</div></div>`}

/* ---------- a saved score, for the summary and history ---------- */
function splits(w){const n=(w.splits||[]).length;if(n<2||w.by)return'';const d=w.splits.map((t,i)=>(t-(w.splits[i-1]||0))/1000),mx=Math.max(...d),few=n<=8;
 return`<div class="w-sp ${few?'':'many'}" role="img" aria-label="Time per round: ${d.map(W.mmss).join(', ')}">${d.map((x,i)=>`<span style="--h:${x/mx}"><em>${few?W.mmss(x):''}</em><i></i><small>${few||i===0||i===n-1?i+1:''}</small></span>`).join('')}</div><p class="w-sl">Time per round. Fastest ${W.mmss(Math.min(...d))}, slowest ${W.mmss(mx)}.</p>`}
function card(s){const w=s.wod,d=W.byId(w.id);if(!w.done||!d)return'';const c=W.score(w),o=W.sameWork(w,s.id).sort((a,b)=>W.points(b.wod)-W.points(a.wod))[0];
 return`<section class="w-card ${d.look}"><div class="f-art" aria-hidden="true">${G.gear(d.art)}</div><p class="w-k">${esc(d.name)}, ${W.LEVELS[w.lv]}</p><p class="w-big">${c.big}${c.small?`<small>${c.small}</small>`:''}</p>${w.best?'<p class="tags"><span>New best</span></p>':''}<p class="w-l">${w.best&&o?`Your best before was ${esc(W.score(o.wod).say)}.`:o?`Your best is ${esc(W.score(o.wod).say)}.`:'Your first score with these moves and weights. Something to beat.'}</p>${splits(w)}</section>`}
const did=w=>`<div class="w-did">${w.moves.map(x=>`<div class="li">${icon(St.exById(x.ex),'sm')}<div class="sp"><b>${esc(St.exById(x.ex).name)}</b><p class="fine">${[w.kind==='tabata'?'timed rounds':x.reps?`${x.reps}${W.isM(x.ex)?' m':' reps'} in total`:'not reached',load(x)].filter(Boolean).join(', ')}</p></div></div>`).join('')}</div>`;
// the timed part as a row under a day's exercises
function row(w,sub,attr=''){return`<button type="button" class="w-row ${w.look}" ${attr||`data-a="w-see" data-k="${w.id}"`}><span class="w-oi" aria-hidden="true">${G.gear(w.art)}</span><span class="sp"><b>${esc(w.name)}</b><span>${sub||`Then ${meta(w).toLowerCase()}`}</span></span><span class="chev" aria-hidden="true">›</span></button>`}
function dayRow(d){const w=W.forDay(d);return w?row(w):''}
// for a plan that is not picked yet: every timed workout its day can end with
const dayList=d=>(d.wod||[]).map(W.byId).map(w=>`<div class="w-row still ${w.look}"><span class="w-oi" aria-hidden="true">${G.gear(w.art)}</span><span class="sp"><b>${esc(w.name)}</b><span>${meta(w)}</span></span></div>`).join('');
function progress(){const ids=[...new Set(S.sessions.filter(s=>s.wod&&W.byId(s.wod.id)).map(s=>s.wod.id))];if(!ids.length)return'';
 return`<section class="panel"><div class="ph"><h2>Timed workouts</h2></div>${ids.map(id=>{const w=W.byId(id),l=W.logs(id),b=[l[0],...W.sameWork(l[0].wod,l[0].id)].sort((a,b)=>W.points(b.wod)-W.points(a.wod))[0];return`<button type="button" class="exrow w-or" data-a="w-log" data-k="${id}"><span class="w-oi ${w.look}" aria-hidden="true">${G.gear(w.art)}</span><span class="sp"><b>${esc(w.name)}</b><span class="fine">Last ${esc(W.score(l[0].wod).say)}${b!==l[0]?`. Best ${esc(W.score(b.wod).say)}`:''}</span></span><span class="tag">${W.LEVELS[l[0].wod.lv]}</span></button>`}).join('')}</section>`}
function logSheet(id){const w=W.byId(id);X.sheet(esc(w.name),`${W.logs(id).map(s=>`<div class="li"><div class="sp"><b>${esc(W.score(s.wod).say)}</b><p class="fine">${esc(day(s.date))}, ${W.LEVELS[s.wod.lv]}${s.wod.moves.some(x=>x.kg!=null)?', '+s.wod.moves.filter(x=>x.kg!=null).map(x=>`${named(x.ex)} ${load(x)}`).join(', '):''}</p></div>${s.wod.best?'<span class="tag">Best then</span>':''}</div>`).join('')}<div class="row2"><button type="button" class="btn pri" data-go>Do it again</button></div>`,sh=>{sh.querySelector('[data-go]').onclick=()=>{X.closeSheet();if(S.active)return X.go('train');wd=W.setup(id);X.toTab()}})}

/* ---------- actions ---------- */
const on=()=>{const a=S.active;return!!(a&&a.wod&&!a.wod.done&&(a.on==='wod'||!a.items.length))};
const page=()=>{const r=S.active.wod;return r.st==='run'?runPage(r):r.st==='end'?endPage(r):setupPage(r,true)};
const edit=f=>{const y=scrollY;if(S.active&&S.active.wod&&!S.active.wod.st&&on()){f(S.active.wod,c=>{S.active.wod=c});St.saveActive(true)}else if(wd)f(wd,c=>{wd=c});render();scrollTo(0,y)};
function stopSheet(r){const p=r.plan;X.sheet('End here?',`<p class="lede">The clock keeps running while you decide.</p><div class="row2"><button type="button" class="btn ghost danger-t" data-drop>Discard</button><button type="button" class="btn pri" data-keep>Save what I did</button></div>`,sh=>{
  sh.querySelector('[data-keep]').onclick=()=>{if(run()!==r)return X.closeSheet();const t=W.elapsed(r);toEnd(r,p.segs?{made:W.madeAt(p,t),early:true}:{rounds:r.taps.length,reps:0,early:true,...(p.kind==='time'?{capped:true,t:Math.round(t*1000)}:{})})};
  sh.querySelector('[data-drop]').onclick=()=>{X.closeSheet();if(S.active.wod===r)drop(r)}})}
async function drop(r){const a=S.active;shown=beeped='';const c={id:r.id,lv:r.lv,sw:r.sw,kg:r.kg};play(a);if(a.items.length){a.wod=c;St.saveActive(true)}else{S.active=null;await St.kv('active',null);wd=c}X.stay();render();scrollTo(0,0)}
async function act(a,b){const r=S.active&&S.active.wod,k=b.dataset.k,n=+b.dataset.n;
 switch(a){
 case'w-f':filter=k;return render();
 case'w-see':if(S.active){toast('Finish the workout you have open first');return X.go('train')}wd=W.setup(k);return X.toTab();
 case'w-log':return logSheet(k);
 case'w-back':if(S.active){S.active.on=null;St.saveActive(true)}else wd=null;render();return scrollTo(0,0);
 case'w-other':return otherSheet();
 case'w-how':return howSheet(k);
 case'w-lv':{edit((c,set)=>set(W.setup(c.id,+k)));const f=$(`[data-a=w-lv][data-k="${k}"]`);return f&&f.focus({preventScroll:true})}
 case'w-swap':{const i=+b.dataset.i;edit((c,set)=>{const w=W.byId(c.id),o=W.options(w,c.lv,i),cur=(c.sw||{})[i]||o[0],nx=o[(o.indexOf(cur)+1)%o.length],sw={...c.sw};if(nx===o[0])delete sw[i];else sw[i]=nx;if(Object.entries(sw).some(([j,e])=>+j!==i&&e===nx))delete sw[Object.entries(sw).find(([j,e])=>+j!==i&&e===nx)[0]];set({...c,sw})});const f=$(`[data-a=w-swap][data-i="${i}"]`);return f&&f.focus({preventScroll:true})}
 case'w-kg':{const ex=b.dataset.ex;buzz(6);edit((c,set)=>{const x=W.movesOf(c).find(y=>y.ex===ex);set({...c,kg:{...c.kg,[ex]:W.step(ex,x.kg,n)}})});const f=$(`[data-a=w-kg][data-ex="${ex}"][data-n="${n}"]`);return f&&f.focus({preventScroll:true})}
 case'w-open':S.active.on='wod';St.saveActive(true);X.stopRest();render();return scrollTo(0,0);
 case'w-start':X.unlock();X.stopRest();shown=beeped='';if(S.active){play(S.active);S.active.wod=W.start(S.active.wod);St.saveActive(true)}else{St.startWod(wd);wd=null}$('#toast').hidden=true;X.fresh();render();return scrollTo(0,0);
 case'w-tap':{if(!run()||r.pausedAt)return;const t=Math.round(W.elapsed(r)*1000);if(t-(r.taps[r.taps.length-1]||0)<1500)return; // a double tap is not a round
  r.taps.push(t);tone(880,.09);buzz(30);if(r.plan.kind==='time'&&r.taps.length===r.plan.steps){endSound();return toEnd(r,{rounds:r.taps.length,reps:0,t})}St.saveActive(true);shown='on'+'n'+r.taps.length;return render()}
 case'w-undo':if(run()){r.taps.pop();St.saveActive(true);shown='on'+'n'+r.taps.length;render()}return;
 case'w-pause':r.pausedAt=S.active.pausedAt=Date.now();St.saveActive(true);return render();
 case'w-play':X.unlock();r.pausedMs+=Date.now()-r.pausedAt;r.pausedAt=null;play(S.active);St.saveActive(true);return render();
 case'w-stop':return W.elapsed(r)<0?drop(r):stopSheet(r);
 case'w-more':r.taps.pop();r.st='run';delete r.res;St.saveActive(true);return render();
 case'w-res':{const x=r.res;x[k]=Math.max(0,x[k]+n);if(k==='rounds')x.reps=0;else if(k==='reps')x.reps=Math.min(x.reps,roomFor(r));else x.made=Math.min(x.made,r.plan.steps);buzz(6);St.saveActive(true);const y=scrollY;render();scrollTo(0,y);const f=$(`[data-a=w-res][data-k=${k}][data-n="${n}"]`);return f&&f.focus({preventScroll:true})}
 case'w-reps':{r.res.reps=r.res.reps===n?0:n;St.saveActive(true);const y=scrollY;render();return scrollTo(0,y)}
 case'w-feel':{r.feel=k;St.saveActive(true);const y=scrollY;render();scrollTo(0,y);const f=$(`[data-a=w-feel][data-k=${k}]`);return f&&f.focus({preventScroll:true})}
 case'w-save':{b.disabled=true;S.active.wod=W.result(r,{...r.res,feel:r.feel});S.active.on=null;if(X.openItems()){St.saveActive(true);render();return scrollTo(0,0)}return X.finish()}
 }}
// what Today says about a timed workout that is open
const nowText=()=>{const r=S.active.wod,w=W.byId(r.id);return r.st==='run'?`The clock is running on <b>${esc(w.name)}</b>.`:r.st==='end'?`Your <b>${esc(w.name)}</b> score is not saved yet.`:`Next is the timed part, <b>${esc(w.name)}</b>.`};
return{lib,page,on,act,card,did,row,dayRow,dayList,progress,nowText,close:()=>{wd=null},name:w=>W.byId(w.id).name,score:w=>W.score(w).say,running:()=>!!run()};
};
