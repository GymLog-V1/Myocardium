/* Kairos — five ready plans and the rule that suggests one. Nothing about any person is kept in this file:
   height and answers live in settings.profile, body weight in the weight log, both on the device. */
(function(){
const St=window.FORM_STORE,S=St.S,D=window.FORM_DEFAULTS;
const day=(id,title,slots,wod)=>({id,title,slots:slots.split(' '),...(wod?{wod:wod.split(' ')}:{})}); // wod: the timed workouts that take turns at the end of this day
// easier: gentler moves by slot, offered to beginners, sore knees or hips and higher body weights. Never a move already in that workout.
const PLANS=[
 {id:'gym',name:'Full Gym',line:'Barbells, dumbbells and machines. The best one for adding weight over time.',need:'A gym with barbells, dumbbells, cables and machines.',days:D.PROGRAM.days},
 {id:'cross',name:'CrossFit Style',line:'Lift first, then race the clock. Every day ends with a timed workout. The hardest on your lungs.',need:'A rack and barbell, a pull-up bar, a low bar, a kettlebell, dumbbells, a box, a rope and a wall ball. You can swap moves your gym has no gear for.',
  days:[day('A','Front Squat + Pull-Ups','front-squat pull-up push-up reverse-lunge','every swingbox'),
   day('B','Deadlift + Overhead Press','jump-squat deadlift overhead-press inverted-row','ropeball burpees'),
   day('C','Back Squat + Chin-Ups','back-squat chin-up pike-push-up rdl','rowsnatch annie')],
  easier:{'A:1':'lat-pulldown','A:2':'incline-push-up','B:0':'air-squat','C:1':'lat-pulldown','C:2':'seated-db-press'}},
 {id:'mix',name:'Gym + Bodyweight',line:'About half weights, half your own body. Strength and all-round fitness together.',need:'A gym with a pull-up bar, parallel bars and a low bar.',
  days:[day('A','Squat + Push-Ups','back-squat push-up seated-cable-row single-leg-bridge db-lateral-raise curl plank'),
   day('B','Deadlift + Pull-Ups','deadlift pull-up seated-db-press split-squat dip standing-calf hanging-leg-raise'),
   day('C','Leg Press + Flat Press','leg-press flat-db-press inverted-row leg-curl pike-push-up side-plank burpee')],
  easier:{'A:1':'incline-push-up','B:1':'lat-pulldown','B:3':'reverse-lunge','B:4':'machine-chest-press','B:6':'cable-crunch','C:4':'seated-db-press','C:6':'mountain-climber'}},
 {id:'low',name:'Low Impact',line:'Mostly machines that hold you steady. No jumps, no burpees, and easy to learn.',need:'A gym with machines, cables, a bench and dumbbells.',
  days:[day('A','Leg Press + Chest Press','leg-press machine-chest-press seated-cable-row leg-curl db-lateral-raise triceps-pressdown cable-crunch'),
   day('B','Hip Thrust + Pulldown','hip-thrust lat-pulldown seated-db-press rear-delt-fly curl seated-calf plank'),
   day('C','Leg Press + Incline Press','leg-press incline-db-press chest-supported-row leg-curl cable-lateral-raise overhead-triceps standing-calf')]},
 {id:'home',name:'No Gym',line:'Only your body, at home or in a park.',need:'Floor space, a sturdy chair, a towel on a smooth floor, a pull-up bar and a low bar. Many parks have both bars.',
  days:[day('A','Pull-Ups + Push-Ups','pull-up push-up split-squat slider-leg-curl pike-push-up plank mountain-climber'),
   day('B','Chin-Ups + Lunges','chin-up decline-push-up reverse-lunge single-leg-bridge diamond-push-up hollow-hold burpee'),
   day('C','Rows + Squats','inverted-row push-up air-squat slider-leg-curl pike-push-up single-leg-calf side-plank')],
  easier:{'A:0':'inverted-row','A:1':'incline-push-up','A:2':'air-squat','A:3':'single-leg-bridge','B:0':'inverted-row','B:1':'incline-push-up','B:4':'push-up','B:6':'mountain-climber','C:1':'incline-push-up','C:3':'single-leg-bridge'}},
];
const byId=id=>PLANS.find(p=>p.id===id);
const current=()=>byId(St.planId())||PLANS[0];

/* ---------- the person ---------- */
const GOALS=[['muscle','Build muscle'],['fit','Get fitter'],['keep','Stay in shape']],PLACES=[['gym','Gym'],['home','No gym']],LEVELS=[['new','New'],['some','Some'],['year','Over a year']];
function profile(){const p=S.settings.profile,w=S.weights[0];return p&&p.cm&&p.goal&&p.place&&p.level&&w?{...p,kg:w.kg,bmi:w.kg/(p.cm/100)**2}:null}
/* The suggestion. Where you train and sore joints come first, then BMI at the two ends of the adult scale (under 18.5, 30 and over), then the goal.
   BMI can't tell muscle from fat, so someone who has lifted for over a year is not steered away from anything by a high one. */
const heavyFor=p=>p.bmi>=30&&p.level!=='year',gentle=p=>!!(p.joints||heavyFor(p)||p.level==='new');
function suggest(p){
 const heavy=heavyFor(p),easier=gentle(p);
 const out=(id,also,why)=>({id,also,why,easier:easier&&!!byId(id).easier});
 if(p.place==='home')return out('home',null,'You train without a gym, and this is the one plan that needs none.'+(easier?' It starts with the easier versions.':''));
 if(p.joints)return out('low','gym','Your knees or hips are sore. This plan has no jumps or burpees, and most moves are supported.');
 if(heavy)return out('low','mix','At a higher body weight, jumps and burpees load your knees and hips more. This plan has none, and still trains every big muscle at least twice a week.');
 if(p.bmi<18.5)return out('gym','mix','Your BMI is on the low side, so this puts the work into lifting and building, not into burning energy.');
 const free=p.bmi<30?' Your BMI rules nothing out, so your goal decides.':'';
 if(p.goal==='muscle')return out('gym','mix','You want muscle, and this plan has the most lifts you can keep adding weight to.'+free);
 if(p.goal==='fit')return p.level==='new'||p.bmi>=30?out('mix','gym',p.level==='new'?'You want to get fitter and you are new to this. Here you learn the lifts first, with fewer burpees than CrossFit Style.'+free:'You want to get fitter. This mixes lifting and bodyweight work with far fewer jumps than CrossFit Style.')
  :out('cross','mix','You want to get fitter, and this plan has the most whole-body work.'+free);
 return out('mix','gym','You want to stay in shape, and this trains strength and fitness together.'+free);
}

/* ---------- choosing one ---------- */
// Exercises of a plan's day as they would run: your own swaps, or the easier versions
const swapsFor=(p,easier)=>{const own={...(p.id===St.planId()?S.program.subs:(S.program.saved||{})[p.id])||{}},e=p.easier||{};
 for(const k in e)if(easier)own[k]=own[k]||e[k];else if(own[k]===e[k])delete own[k];return own};
const isEasier=p=>{const s=(p.id===St.planId()?S.program.subs:(S.program.saved||{})[p.id])||{},e=p.easier||{};return Object.keys(e).some(k=>s[k]===e[k])};
async function use(id,easier){const p=byId(id),was=St.clone(S.program),saved={...(was.saved||{}),[St.planId()]:was.subs||{}};
 S.program={plan:id,days:St.clone(p.days),subs:swapsFor(p,easier),saved};await St.kv('program',S.program);
 return async()=>{S.program=was;await St.kv('program',was)}}
// A plan is copied when it is picked, so one picked before its days changed gets the new days here. Swaps and logs stay.
function refresh(){const p=byId(St.planId());if(!p||p.id!=='cross'||S.program.days.some(d=>d.wod))return false;S.program.days=St.clone(p.days);return true}
// What the plan is made of: 0 barbell and dumbbell, 1 machine and cable, 2 bodyweight
const FREEW=['curl','hammer-curl','incline-db-curl','db-lateral-raise'],TYPES=['barbell and dumbbell','machine and cable','bodyweight'];
const typeOf=e=>e.kind==='bodyweight'?2:/-bar$|^db$/.test(e.kind)||FREEW.includes(e.id)?0:1;
const makeup=p=>{const n=[0,0,0];p.days.forEach(d=>d.slots.forEach(s=>n[typeOf(St.exById(s))]++));return n};
window.FORM_PLANS={PLANS,TYPES,GOALS,PLACES,LEVELS,byId,current,profile,suggest,gentle,swapsFor,isEasier,use,refresh,makeup};
})();
