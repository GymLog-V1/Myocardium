/* Kairos — which muscles each lift trains, and a rough recovery estimate from logged workouts.
   Roles follow 3d/src/exercises.js: `main` is its primary list, `help` its secondary list. Expected roles, not measured activity. */
(function(){
const St=window.FORM_STORE,S=St.S,H=36e5;
// The order matters: body/parts.png stores muscle n (from 1) as grey level n*20.
const GROUPS=[
 ['quads','Quads',['vastus_lateralis','vastus_medialis','rectus_femoris']],
 ['glutes','Glutes',['gluteus_maximus','gluteus_medius']],
 ['hams','Hamstrings',['biceps_femoris_long_head','semitendinosus','semimembranosus']],
 ['calves','Calves',['gastrocnemius_medial_head','gastrocnemius_lateral_head','soleus']],
 ['chest','Chest',['pectoralis_major_clavicular','pectoralis_major_sternocostal','pectoralis_major_abdominal']],
 ['back','Back',['latissimus_dorsi','teres_major','trapezius_middle','trapezius_lower']],
 ['front','Front shoulders',['deltoid_anterior']],
 ['side','Side shoulders',['deltoid_lateral']],
 ['rear','Rear shoulders',['deltoid_posterior']],
 ['biceps','Biceps',['biceps_brachii_long_head','biceps_brachii_short_head']],
 ['triceps','Triceps',['triceps_brachii_long_head','triceps_brachii_lateral_head']],
 ['abs','Abs',['rectus_abdominis','external_oblique']],
].map(([id,name,parts])=>({id,name,parts}));
const R=(main,help='')=>({main:main?main.split(' '):[],help:help?help.split(' '):[]});
const ROLES={
 'back-squat':R('quads glutes','hams calves'),'deadlift':R('quads glutes hams'),'rdl':R('glutes hams'),'leg-press':R('quads glutes','hams'),'leg-curl':R('hams','calves'),'hip-thrust':R('glutes','quads hams'),'standing-calf':R('calves'),'seated-calf':R('calves'),
 'incline-db-press':R('chest front','triceps'),'flat-db-press':R('chest','front triceps'),'machine-chest-press':R('chest','front triceps'),
 'chest-supported-row':R('back','rear biceps'),'seated-cable-row':R('back','rear biceps'),'lat-pulldown':R('back','rear biceps'),
 'seated-db-press':R('front side','triceps'),'db-lateral-raise':R('side','front rear'),'cable-lateral-raise':R('side','front rear'),'rear-delt-fly':R('rear','back side'),
 'curl':R('biceps'),'hammer-curl':R('biceps'),'incline-db-curl':R('biceps'),'triceps-pressdown':R('triceps'),'overhead-triceps':R('triceps'),'cable-crunch':R('abs'),
 // Not in 3D: matched to the closest lift above.
 'front-squat':R('quads glutes','hams calves'),'lunge':R('quads glutes','hams calves'),'leg-extension':R('quads'),
 'bench-press':R('chest','front triceps'),'pull-up':R('back','rear biceps'),'overhead-press':R('front side','triceps'),
 'db-overhead-triceps':R('triceps'),'db-rear-delt-fly':R('rear','back side'),'hanging-leg-raise':R('abs'),'plank':R('abs'),
 // Bodyweight. Burpees and mountain climbers are mostly conditioning, so they only count as helping.
 'push-up':R('chest','front triceps'),'incline-push-up':R('chest','front triceps'),'decline-push-up':R('chest','front triceps'),'diamond-push-up':R('triceps chest','front'),'dip':R('chest triceps','front'),'pike-push-up':R('front','triceps side chest'),
 'chin-up':R('back','rear biceps'),'inverted-row':R('back','rear biceps'),
 'air-squat':R('quads glutes','hams calves'),'reverse-lunge':R('quads glutes','hams calves'),'split-squat':R('quads glutes','hams calves'),'jump-squat':R('quads glutes','hams calves'),'single-leg-bridge':R('glutes','quads hams'),'slider-leg-curl':R('hams','glutes calves'),'single-leg-calf':R('calves'),
 'side-plank':R('abs','glutes'),'hollow-hold':R('abs'),'sit-up':R('abs'),'burpee':R('','quads glutes chest front triceps'),'step-burpee':R('','quads glutes chest front triceps'),
 // CrossFit moves. Running, rowing and rope work are conditioning too.
 'kb-swing':R('glutes hams','quads'),'thruster':R('quads glutes front','triceps side'),'db-thruster':R('quads glutes front','triceps side'),'db-snatch':R('glutes front','hams quads side'),'wall-ball':R('quads glutes','front triceps'),
 'box-jump':R('quads glutes','hams calves'),'box-step-up':R('quads glutes','hams calves'),'jump-rope':R('','calves'),'double-under':R('','calves'),'run':R('','quads hams calves'),'row-erg':R('','quads glutes back biceps'),
'mountain-climber':R('','abs quads front'),
};
// A lift the person added has only a rough group. Shoulders, arms and core are too vague to place, so those stay off the map.
const ROUGH={quads:R('quads'),hams:R('hams'),chest:R('chest'),back:R('back')};
const rolesOf=id=>ROLES[id]||(S.customEx.some(e=>e.id===id)?ROUGH[St.exById(id).group]:null)||null;

/* The estimate. Main muscles: recovering for a day, nearly ready for a second day, then likely ready. Muscles that only helped: nearly ready for a day.
   A rule of thumb in line with studies that find most strength back within about 48 hours. Sets to failure can take longer. */
const MAIN=48*H,HELP=24*H;
function recovery(now=Date.now()){
 const out=GROUPS.map(g=>({...g,main:null,help:null,sets:0,lift:null})),by=Object.fromEntries(out.map(g=>[g.id,g]));let missed=0;
 for(const s of S.sessions){const t=Math.min(now,s.finishedAt||St.pd(s.date).getTime()),week=now-t<7*24*H;
  for(const it of s.items){const n=it.skipped?0:St.workSets(it).length;if(!n)continue;const r=rolesOf(it.ex);if(!r){if(week)missed++;continue}
   for(const k of r.main){const g=by[k];if(week)g.sets+=n;if(g.main==null||t>g.main){g.main=t;g.lift=it.ex;g.timed=false}}
   for(const k of r.help){const g=by[k];if(g.help==null||t>g.help)g.help=t}}
  // a timed workout trains its muscles too, but its reps are not counted as sets
  for(const x of s.wod&&s.wod.done?s.wod.moves:[]){const r=(x.reps||s.wod.kind==='tabata')&&rolesOf(x.ex);if(!r)continue;
   for(const k of r.main){const g=by[k];if(g.main==null||t>g.main){g.main=t;g.lift=x.ex;g.timed=true}}
   for(const k of r.help){const g=by[k];if(g.help==null||t>g.help)g.help=t}}}
 for(const g of out){g.readyAt=Math.max(g.main==null?0:g.main+MAIN,g.help==null?0:g.help+HELP);
  g.state=g.main!=null&&now-g.main<24*H?'recovering':g.readyAt>now?'nearly':'ready';
  g.helped=g.help!=null&&(g.main==null||g.readyAt>now&&g.help+HELP>g.main+MAIN)} // the wait comes from helping, not from its own sets
 return{groups:out,missed,ready:out.filter(g=>g.state==='ready').length,readyAt:Math.max(...out.map(g=>g.readyAt))};
}
// When every muscle a workout trains directly is likely ready (0 when they all are).
function workoutReady(exIds,rec=recovery(),now=Date.now()){const ks=new Set(exIds.flatMap(id=>(rolesOf(id)||{main:[]}).main));const t=Math.max(0,...rec.groups.filter(g=>ks.has(g.id)).map(g=>g.readyAt));return t>now?t:0}

/* Still pictures of the body, coloured without loading 3D, his in body/ and hers in body/f/: each pixel comes from the grey, orange or red picture, depending on its muscle. */
const TINT={recovering:'#d02a1c',nearly:'#ee8a52'},W=390,HT=792;const pics={};
const img=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=2*W;c.height=HT;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0);ok(x.getImageData(0,0,2*W,HT).data)};i.onerror=no;i.src=u});
async function drawBody(canvas,side,rec){
 const dir=S.settings.body==='f'?'body/f/':'body/';try{const [parts,...by]=await(pics[dir]||=Promise.all(['parts.png','ready.webp','nearly.webp','recovering.webp'].map(f=>img(dir+f))));
  const at=['ready','nearly','recovering'],pick=[0,...rec.groups.map(g=>at.indexOf(g.state))],x0=side==='back'?W:0;canvas.width=W;canvas.height=HT;const x=canvas.getContext('2d'),o=x.createImageData(W,HT),d=new Uint32Array(o.data.buffer),src=by.map(b=>new Uint32Array(b.buffer));
  for(let y=0,n=0;y<HT;y++)for(let q=0;q<W;q++,n++){const i=y*2*W+x0+q;d[n]=src[pick[Math.round(parts[i*4]/20)]||0][i]}
  x.putImageData(o,0,0)}catch{delete pics[dir]}
}
const tints=rec=>Object.fromEntries(rec.groups.filter(g=>TINT[g.state]).flatMap(g=>g.parts.map(p=>[p,TINT[g.state]])));
const groupOfPart=p=>GROUPS.find(g=>g.parts.includes(p));
window.FORM_MUSCLES={GROUPS,ROLES,rolesOf,recovery,workoutReady,drawBody,tints,groupOfPart};
})();
