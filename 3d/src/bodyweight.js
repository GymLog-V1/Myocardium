// Bodyweight moves. `free.move(f)` gives the whole body at each share of the clip; see moveTo() in main.js for the fields.
// Lengths of this body in metres: hip to knee, knee to ankle, hip to shoulder, and a leg that is straight but not locked.
const THIGH=.424,SHIN=.395,TRUNK=.505,LEG=.8175,BODY=LEG+TRUNK,D=Math.PI/180;
const TRI=['triceps_brachii_long_head','triceps_brachii_lateral_head'],BICEPS=['biceps_brachii_long_head','biceps_brachii_short_head'],CHEST=['pectoralis_major_sternocostal','pectoralis_major_clavicular','pectoralis_major_abdominal'],QUADS=['vastus_lateralis','vastus_medialis','rectus_femoris'],HAMS=['biceps_femoris_long_head','semitendinosus','semimembranosus'],CALVES=['gastrocnemius_medial_head','gastrocnemius_lateral_head'],GRIP=['flexor_digitorum_superficialis','flexor_carpi_radialis','flexor_carpi_ulnaris'],MIDTRAPS=['trapezius_middle','trapezius_lower'];
const mix=(a,b,u)=>a+(b-a)*u,ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
// A value that eases from key to key: [[share of the clip, value], ...]. Values can be numbers, lists or whole poses.
const blend=(a,b,u)=>typeof a==='number'?mix(a,b,u):Array.isArray(a)?a.map((v,i)=>blend(v,b[i],u)):a&&typeof a==='object'?Object.fromEntries(Object.keys(a).map(k=>[k,blend(a[k],b[k],u)])):a;
const keyed=(f,k,e=ease)=>{let i=1;while(i<k.length-1&&f>k[i][0])i++;const [a,b]=[k[i-1],k[i]];return blend(a[1],b[1],e(Math.min(1,Math.max(0,(f-a[0])/(b[0]-a[0])))))};
// 0 at the start position, 1 in the working position: there, wait, and back.
const rep=(f,a=.42,b=.5,c=.9)=>keyed(f,[[0,0],[a,1],[b,1],[c,0],[1.01,0]]);
const sole=(p,y,z)=>[y*Math.cos(p*D)+z*Math.sin(p*D),z*Math.cos(p*D)-y*Math.sin(p*D)];
// Where the ankle is when the ball of the foot stays at [y,z] and the foot is pitched p degrees (toes up is +).
const onBall=(p,y,z)=>{const [a,b]=sole(p,-.052,.102);return[y-a,z-b]};
// A leg from the hip: thigh `a` degrees forward of straight down, knee bent `k` degrees.
const leg=(hip,a,k,x=.1,o={})=>{const s=(a-k)*D,m=(a-k/2)*D;return{hang:1,at:[x,hip[0]-THIGH*Math.cos(a*D)-SHIN*Math.cos(s),hip[1]+THIGH*Math.sin(a*D)+SHIN*Math.sin(s)],pole:[.05,Math.sin(m),Math.cos(m)],pitch:a-k+(o.point?-o.point:0)}};
// The hip, when the ankle (or knee) and the shoulder are given: the point that is r from one and a trunk's length from the other, on the upper side.
const apex=(A,S,r=LEG)=>{const y=S[0]-A[0],z=S[1]-A[1],d=Math.hypot(y,z),a=(r*r-TRUNK**2+d*d)/(2*d),h=Math.sqrt(Math.max(0,r*r-a*a)),s=Math.sign(z)||1;return[A[0]+y/d*a+s*z/d*h,A[1]+z/d*a-s*y/d*h]};
const tipOf=(hip,S)=>Math.atan2(S[1]-hip[1],S[0]-hip[0])/D;
const both=(leg,arm)=>({L:{leg,arm},R:{leg,arm}});
const PLAIN={tip:0,hip:[.873,.08],foot:[.12,.08],knees:.2,pads:[],frame:[]};
const MAT=(z=0,l=1.95,w=.78)=>({box:[w,.012,l],c:0xb9c0c4,at:()=>[-.0065,z]});
const BENCH=(z,w=1.1,d=.32,h=.42)=>({pads:[[w,.08,d,h-.04,z,0]],frame:[-1,1].flatMap(s=>[[.05,h-.08,.05,(h-.08)/2,z,0,s*(w/2-.14)],[.05,.03,d+.06,.015,z,0,s*(w/2-.14)]])});
const base=(o)=>({clip:[.95,.4],len:3,gear:{kind:'none'},seat:{...PLAIN,...o.seat},...o,...(o.seat?{seat:{...PLAIN,...o.seat}}:{})});

// ---- one straight body from the ankles to the shoulders, face down, turning about the toes
const TOES=-74,line=(A,sy)=>{const a=Math.asin((sy-A[0])/BODY);return{a:a/D,hip:[A[0]+LEG*Math.sin(a),A[1]+LEG*Math.cos(a)],S:[sy,A[1]+BODY*Math.cos(a)]}};
const pushUp=({ball=.016,z=-.7,top=.548,low=.18,x=.29,palm=.036,hz=-.07,pole=[1,.1,-1],flat=[.06,0,1]})=>{const A=onBall(TOES,ball,z),H=line(A,top).S[1]+hz;return f=>{const u=rep(f),L=line(A,mix(top,low,u));
 return{hip:[0,...L.hip],tip:90-L.a,neck:-6,...both({at:[.09,...A],pole:[.06,-.35,1],pitch:TOES,toe:0},{at:[x,palm,H],pole,flat,blades:mix(-8,10,u)})}}};

// Arms that hang, reach or swing with an open hand: `a` degrees forward of straight down, elbow bent `k`.
const reach=(a,k=12,out=.12,o={})=>{const d=t=>[out,-Math.cos(t*D),Math.sin(t*D)];return{upper:d(a),fore:[out*.3,-Math.cos((a+k)*D),Math.sin((a+k)*D)],thumb:[0,Math.sin((a+k)*D),Math.cos((a+k)*D)],open:.7,...o}};
// Standing on one leg and stepping with the other. Front ankle at z `zf`.
const flatFoot=(z,x=.1,yaw=8)=>({at:[x,.063,z],pole:[.12,0,1],pitch:0,toe:0,yaw});
// On your back: shoulders on the floor at z `s`, the trunk lifted `a` degrees from them.
const BACK=.112,supine=(a,s)=>({hip:[0,BACK+TRUNK*Math.sin(a*D),s+TRUNK*Math.cos(a*D)],tip:-90-a,neck:10+a*1.7});
const DOWN={at:[.3,.034,0],pole:[1,.1,0],flat:[.12,0,1]};

// ---- hanging from a bar at [y,z]
const RIG=(y,z,w=.62)=>[{rod:.016,at:()=>[[-w,y,z],[w,y,z]]},{rod:.024,both:1,at:()=>[[w,0,z],[w,y+.03,z]]},{rod:.02,both:1,at:()=>[[w,.02,z-.38],[w,.02,z+.38]]}];
const hang=({bar,x,thumb,pole,top,sink,lean})=>f=>{const u=rep(f),hip=[0,mix(bar-1.075,bar+top-TRUNK,u),0],S=[mix(bar-.6,bar+top,u),mix(-.015,sink,u)],tip=mix(2,lean,u),h=[S[0]-TRUNK*Math.cos(tip*D),S[1]-TRUNK*Math.sin(tip*D)];
 return{hip:[0,...h],tip,pin:['both',[0,...S]],neck:mix(-4,-10,u),...both(leg(h,mix(4,10,u),mix(14,30,u),.07,{point:25}),{at:[x,bar,0],pole,thumb,lift:mix(1,.25,u),blades:mix(0,10,u)})}};

const PRESS={triceps:['Triceps','Back of the upper arm. They straighten the elbow.',TRI],chest:['Chest','Front of the ribcage. It brings the upper arm forward and across the body.',CHEST]};
const ABS={obliques:['Obliques','Sides of the waist. They stop your body from twisting and your hips from sagging.',['external_oblique']]};
const PULL={midtraps:['Mid and lower traps','Middle of the back. They draw the shoulder blades down and together.',MIDTRAPS],biceps:['Biceps','Front of the upper arm. They bend the elbow as you pull.',BICEPS],grip:['Grip','Forearm muscles that hold the bar.',GRIP]};
const LEGS={quads:['Quads','Front of the thigh. They straighten the knee and drive you up.',QUADS],hamstrings:['Hamstrings','Back of the thigh. They help extend the hip.',HAMS],calves:['Calves','Back of the lower leg. They steady the ankle.',CALVES]};
const PUSH_ROLES={primary:['chest'],secondary:['triceps','deltoid_anterior'],stabilizer:['serratus_anterior','rectus_abdominis','external_oblique']};
const LYING={h:1.05,w:2.05,y:.28,z:0,tilt:1.36};

export const BODYWEIGHT={
 'push-up':{
  title:'Push-up',word:'push-up',clip:'shoulder-press',alt:'Muscle body at the bottom of a push-up, with the chest in red',aria:'Muscle body doing a push-up.',view:{...LYING,turn:.95},
  free:base({len:3,shadow:[.75,1.55,0,0],parts:[MAT()],move:pushUp({})}),
  phases:[[.42,'Lowering','Body in one straight line. Elbows angled back, not straight out.'],[.5,'Bottom','Chest just above the floor.'],[.9,'Pressing up','Push the floor away. Hips and shoulders rise together.'],[1.01,'Top','Arms straight, shoulders over your hands.']],
  roles:PUSH_ROLES,groups:{...PRESS},
  hidden:'The rotator cuff keeps the shoulder steady, and sits under other muscles. Across 30 studies of push-ups, the chest and triceps were usually the most active. In an 8-week study of 18 men, push-ups made easy enough to match a light bench press grew both about as much.'},
 'incline-push-up':{
  title:'Incline push-up',word:'push-up',clip:'shoulder-press',alt:'Muscle body doing a push-up with the hands on a bench, with the chest in red',aria:'Muscle body doing a push-up with the hands on a bench.',view:{h:1.5,w:2.0,y:.5,z:.02,tilt:1.36,turn:1.0},
  free:base({shadow:[.75,1.35,0,-.1],seat:BENCH(.5,1.1,.34),move:pushUp({top:.985,low:.655,z:-.66,palm:.456,hz:.06})}),
  phases:[[.42,'Lowering','Body straight from head to heels. Lower your chest to the edge.'],[.5,'Bottom','Chest close to the bench, elbows angled back.'],[.9,'Pressing up','Push away from the bench without letting your hips sag.'],[1.01,'Top','Arms straight. The higher the surface, the easier it gets.']],
  roles:PUSH_ROLES,groups:{...PRESS},
  hidden:'Raising your hands takes weight off your arms: one study of 23 people measured less load the higher the hands were. Use something that cannot slide.'},
 'decline-push-up':{
  title:'Feet-elevated push-up',word:'push-up',clip:'shoulder-press',alt:'Muscle body doing a push-up with the feet on a bench, with the chest in red',aria:'Muscle body doing a push-up with the feet on a bench.',view:{h:1.3,w:2.1,y:.36,z:0,tilt:1.36,turn:.95},
  free:base({shadow:[.75,1.55,0,.05],seat:BENCH(-.72,.9,.34),move:pushUp({ball:.436,top:.548,low:.19,z:-.7})}),
  phases:[[.42,'Lowering','Hips level with your shoulders and heels. Don\'t let them sag.'],[.5,'Bottom','Chest just above the floor.'],[.9,'Pressing up','Push the floor away in one piece.'],[1.01,'Top','Arms straight, body level.']],
  roles:{primary:['chest'],secondary:['deltoid_anterior','triceps'],stabilizer:['serratus_anterior','rectus_abdominis','external_oblique']},groups:{...PRESS},
  hidden:'Raising your feet puts more of your weight on your hands, so it is harder than a normal push-up. The rotator cuff keeps the shoulder steady under the other muscles.'},
 'diamond-push-up':{
  title:'Close-grip push-up',word:'push-up',clip:'shoulder-press',alt:'Muscle body doing a push-up with the hands close together, with the triceps and chest in red',aria:'Muscle body doing a close-grip push-up.',view:{...LYING,turn:.95},
  free:base({shadow:[.75,1.55,0,0],parts:[MAT()],move:pushUp({x:.105,hz:-.1,low:.2,pole:[.75,.1,-1],flat:[-.42,0,.9]})}),
  phases:[[.42,'Lowering','Hands close together under your chest. Elbows stay near your sides.'],[.5,'Bottom','Chest just above your hands.'],[.9,'Pressing up','Straighten your elbows and keep your body in one line.'],[1.01,'Top','Arms straight. Go wider if your wrists complain.']],
  roles:{primary:['triceps','chest'],secondary:['deltoid_anterior'],stabilizer:['serratus_anterior','rectus_abdominis','external_oblique']},groups:{...PRESS},
  hidden:'In one study of 40 people, hands close together worked the triceps and chest more than hands wide apart. The third part of the triceps, the medial head, works too. It sits under the other two.'},
 dip:{
  title:'Parallel-bar dip',word:'dip',clip:'shoulder-press',alt:'Muscle body dipping between two parallel bars, with the chest and triceps in red',aria:'Muscle body doing a dip between two parallel bars.',view:{h:2.25,w:1.7,y:.98,z:-.02,turn:.8},
  free:base({shadow:[.6,.7,0,0],parts:[{rod:.019,both:1,at:()=>[[.265,1.06,-.42],[.265,1.06,.42]]},...[-.36,.36].flatMap(z=>[{rod:.019,both:1,at:()=>[[.265,0,z],[.265,1.06,z]]}]),{rod:.019,both:1,at:()=>[[.265,.02,-.5],[.265,.02,.5]]},{rod:.016,at:()=>[[-.265,.02,-.5],[.265,.02,-.5]]}],
   move:f=>{const u=rep(f),S=[mix(1.655,1.365,u),mix(.03,.2,u)],tip=mix(8,26,u),h=[S[0]-TRUNK*Math.cos(tip*D),S[1]-TRUNK*Math.sin(tip*D)];
    return{hip:[0,...h],tip,pin:['both',[0,...S]],neck:mix(-4,-14,u),L:{leg:leg(h,mix(6,10,u),70,.06,{point:25}),arm:{at:[.265,1.06,0],pole:[.35,0,-1],thumb:[0,0,1],blades:mix(-4,8,u)}},R:{leg:leg(h,mix(2,6,u),82,.05,{point:25}),arm:{at:[.265,1.06,0],pole:[.35,0,-1],thumb:[0,0,1],blades:mix(-4,8,u)}}}}}),
  phases:[[.42,'Lowering','Lean forward a little. Elbows go back, shoulders stay down.'],[.5,'Bottom','Upper arms about level with the floor. Stop higher if your shoulder hurts.'],[.9,'Pressing up','Press down on the bars until your arms are straight.'],[1.01,'Top','Arms straight, shoulders away from your ears.']],
  roles:{primary:['chest','triceps'],secondary:['deltoid_anterior'],stabilizer:['serratus_anterior','trapezius_lower','latissimus_dorsi','grip']},groups:{...PRESS,grip:['Grip','Forearm muscles that hold the bars.',GRIP]},
  hidden:'In a study of 13 men, the triceps and chest did most of the work, and dips on bars took the shoulder less far back than dips off a bench. The rotator cuff helps too, under the other muscles.'},
 'pike-push-up':{
  title:'Pike push-up',word:'push-up',clip:'shoulder-press',alt:'Muscle body in an upside-down V lowering the head to the floor, with the front shoulders in red',aria:'Muscle body doing a pike push-up.',view:{h:1.35,w:1.85,y:.42,z:-.02,tilt:1.42,turn:.45},
  free:base({shadow:[.7,1.25,0,0],parts:[MAT(0,1.7)],move:f=>{const u=rep(f),A=onBall(mix(-42,-58,u),.016,-.53),S=[mix(.537,.3,u),mix(.182,.45,u)],h=apex(A,S),tip=tipOf(h,S);
    return{hip:[0,...h],tip,neck:mix(6,-6,u),...both({at:[.1,...A],pole:[.06,0,1],pitch:mix(-42,-58,u),toe:0},{at:[.27,.036,.4],pole:[1,.1,-.8],flat:[.08,0,1],lift:mix(.9,.55,u)})}}}),
  phases:[[.42,'Lowering','Hips stay high. Head goes down and slightly in front of your hands.'],[.5,'Bottom','Top of your head just above the floor, elbows angled back.'],[.9,'Pressing up','Push up and back to the upside-down V.'],[1.01,'Top','Arms and back in one line. Bend your knees if your hamstrings are tight.']],
  roles:{primary:['deltoid_anterior'],secondary:['triceps','deltoid_lateral','pectoralis_major_clavicular'],stabilizer:['trapezius_upper','serratus_anterior','rectus_abdominis']},groups:{...PRESS},
  hidden:'We found no study that measured the muscles in this exact move. These roles come from overhead presses, which move the arm in a similar way. The rotator cuff helps under the other muscles.'},
 'pull-up':{
  title:'Pull-up',word:'pull-up',clip:'shoulder-press',alt:'Muscle body pulling the chin over a bar with the palms facing away, with the lats in red',aria:'Muscle body doing a pull-up.',view:{h:2.7,w:1.6,y:1.22,z:0,turn:2.6},
  free:base({shadow:[.6,.6,0,0],parts:RIG(2.2,0),move:hang({bar:2.2,x:.26,thumb:[-1,0,0],pole:[1,-.6,-.1],top:-.135,sink:-.17,lean:-14})}),
  phases:[[.42,'Pulling up','Drive your elbows down towards your sides.'],[.5,'Top','Chin over the bar, chest up.'],[.9,'Lowering','Lower slowly all the way.'],[1.01,'Hang','Arms straight, palms facing away. No swinging.']],
  roles:{primary:['latissimus_dorsi'],secondary:['teres_major','biceps','deltoid_posterior','midtraps'],stabilizer:['infraspinatus','pectoralis_major_sternocostal','external_oblique','grip']},groups:{...PULL},
  hidden:'The rhomboids and the brachialis help too, under other muscles. In a study of 25 people, the lower traps worked a little more with palms facing away, and the biceps more with palms facing you.'},
 'chin-up':{
  title:'Chin-up',word:'chin-up',clip:'shoulder-press',alt:'Muscle body pulling the chin over a bar with the palms facing in, with the lats in red',aria:'Muscle body doing a chin-up.',view:{h:2.7,w:1.6,y:1.22,z:0,turn:2.6},
  free:base({shadow:[.6,.6,0,0],parts:RIG(2.2,0),move:hang({bar:2.2,x:.175,thumb:[1,0,0],pole:[.35,-1,.5],top:-.135,sink:-.17,lean:-14})}),
  phases:[[.42,'Pulling up','Pull your elbows down in front of you, close to your sides.'],[.5,'Top','Chin over the bar, chest up.'],[.9,'Lowering','Lower slowly all the way.'],[1.01,'Hang','Arms straight, palms facing you, hands shoulder-width.']],
  roles:{primary:['latissimus_dorsi'],secondary:['biceps','teres_major','deltoid_posterior','midtraps'],stabilizer:['infraspinatus','pectoralis_major_sternocostal','external_oblique','grip']},groups:{...PULL,biceps:['Biceps','Front of the upper arm. They bend the elbow. In a study of 25 people, they worked harder with palms facing you than facing away.',BICEPS]},
  hidden:'The rhomboids and the brachialis help too, under other muscles.'},
 // the woman stops two degrees lower, where the bar reaches her chest
 'inverted-row':{
  title:'Inverted row',word:'row',clip:'shoulder-press',alt:'Muscle body pulling the chest to a low bar with the heels on the floor, with the lats and mid traps in red',aria:'Muscle body doing an inverted row under a low bar.',view:{h:1.45,w:2.15,y:.46,z:0,tilt:1.34,turn:2.0},
  free:base({shadow:[.75,1.5,0,0],parts:RIG(.8,-.3,.58),move:(f,she)=>{const u=rep(f),a=mix(9.5,she?28:30,u)*D,A=[.062,.67],h=[A[0]+LEG*Math.sin(a),A[1]-LEG*Math.cos(a)];
    return{hip:[0,...h],tip:-90+a/D,neck:6,...both({at:[.09,...A],pole:[.06,1,.3],pitch:80-a/D},{at:[.26,.8,-.3],pole:[1,-.9,-.35],thumb:[-1,0,0],lift:mix(.15,0,u),blades:mix(-12,14,u)})}}}),
  phases:[[.42,'Pulling','Pull your chest to the bar. Body straight from head to heels.'],[.5,'Top','Shoulder blades together, hips up.'],[.9,'Lowering','Lower slowly until your arms are straight.'],[1.01,'Bottom','Body in one line. Bend your knees to make it easier.']],
  roles:{primary:['latissimus_dorsi','midtraps'],secondary:['deltoid_posterior','biceps','teres_major'],stabilizer:['trapezius_upper','gluteus_maximus','hamstrings','grip']},groups:{...PULL,midtraps:['Mid and lower traps','Middle of the back. They pull the shoulder blades together.',MIDTRAPS],hamstrings:['Hamstrings','Back of the thigh. They keep your hips up.',HAMS]},
  hidden:'The rhomboids and lower back work too, under other muscles. In a study of 26 people, the lats, biceps, rear delts and lower traps were all very active, whichever way the palms faced.'},
 'air-squat':{
  title:'Bodyweight squat',word:'squat',clip:'shoulder-press',alt:'Muscle body at the bottom of a bodyweight squat, with the thighs and glutes in red',aria:'Muscle body doing a bodyweight squat.',view:{h:1.95,w:1.5,y:.83,z:.05,turn:.75},
  free:base({shadow:[.75,.8,0,.05],move:f=>{const u=rep(f);return{hip:[0,mix(.872,.385,u),mix(.08,-.17,u)],tip:mix(1,38,u),curl:0,neck:mix(0,-22,u),...both({at:[.15,.063,.08],pole:[.42,0,1],pitch:0,toe:0,yaw:20},reach(mix(4,88,u),mix(10,6,u),.1,{lift:mix(0,.35,u)}))}}}),
  phases:[[.42,'Lowering','Sit down and back. Knees in line with your toes.'],[.5,'Bottom','As deep as you can with control. Whole foot down.'],[.9,'Rising','Push the floor away.'],[1.01,'Standing','Stand tall before the next rep.']],
  roles:{primary:['quads','gluteus_maximus'],secondary:['adductor_magnus','hamstrings','soleus'],stabilizer:['gluteus_medius','rectus_abdominis','external_oblique']},groups:{...LEGS},
  hidden:'The lower back and deepest quad work too, but sit hidden under other muscles. In a small 6-week study, six women who trained with only their body weight, moving on to lunges and split squats, got thicker glutes, front thighs and calves.'},
 'reverse-lunge':{
  title:'Reverse lunge',word:'lunge',clip:'shoulder-press',idle:/_right$/,alt:'Muscle body stepping one foot back into a lunge, with the front thigh and glute in red',aria:'Muscle body doing a reverse lunge.',view:{h:1.95,w:1.75,y:.83,z:-.02,turn:.95},
  free:base({len:3.4,shadow:[.6,1.15,0,-.1],move:f=>{const zf=.24,B=onBall(-72,.016,zf-.94),k=(v,p)=>keyed(f,[[0,v[0]],[.2,v[1]],[.42,v[2]],[.5,v[2]],[.72,v[1]],[.92,v[0]],[1.01,v[0]]],p),y=k([.872,.66,.505]),z=k([zf,zf-.34,zf-.415]),step=k([0,1,1]),pitch=keyed(f,[[0,0],[.06,-35],[.2,-60],[.42,-72],[.5,-72],[.72,-60],[.87,-25],[.92,0],[1.01,0]]),b=onBall(pitch,.016,mix(zf+.102,zf-.94-.0,step));
    return{hip:[0,y,z],tip:k([1,7,9]),neck:-4,L:{leg:flatFoot(zf),arm:reach(k([4,2,0]),14,.2)},R:{leg:{at:[.1,b[0]+.1*Math.sin(Math.PI*step)**2,b[1]],pole:[.08,-.25,1],pitch,toe:mix(pitch*.6,0,Math.abs(2*step-1))},arm:reach(k([4,2,0]),14,.2)}}}}),
  phases:[[.2,'Stepping back','Step straight back onto the ball of your foot.'],[.42,'Lowering','Drop your back knee towards the floor. Chest tall.'],[.5,'Bottom','Back knee just above the floor. Front heel down.'],[.72,'Rising','Push up through your front foot.'],[1.01,'Standing','Bring your foot back in. Do both sides.']],
  roles:{primary:['quads','gluteus_maximus'],secondary:['hamstrings','adductor_magnus','calves'],stabilizer:['gluteus_medius','rectus_abdominis','external_oblique']},groups:{...LEGS},
  hidden:'Only the front leg is coloured, because it does most of the work. The side glute keeps your knee and hips from wobbling. In a study of 20 people doing forward lunges with weights, the quads were the most active, then the glutes.'},
 'split-squat':{
  title:'Bulgarian split squat',word:'split squat',clip:'shoulder-press',idle:/_right$/,alt:'Muscle body in a split squat with the back foot on a bench, with the front thigh and glute in red',aria:'Muscle body doing a Bulgarian split squat.',view:{h:1.95,w:1.8,y:.83,z:-.1,turn:.95},
  free:base({shadow:[.6,1.1,0,-.05],seat:BENCH(-.66,.8,.32),move:f=>{const u=rep(f),zf=.27;return{hip:[0,mix(.835,.505,u),mix(zf-.24,zf-.33,u)],tip:mix(4,16,u),neck:mix(-2,-8,u),L:{leg:flatFoot(zf),arm:reach(mix(4,10,u),14,.2)},R:{leg:{at:[.1,.487,-.50],pole:[.06,-1,.6],pitch:-172,toe:-176},arm:reach(mix(4,10,u),14,.2)}}}}),
  phases:[[.42,'Lowering','Most of your weight on the front foot. Lower straight down.'],[.5,'Bottom','Back knee just above the floor. Front heel stays down.'],[.9,'Rising','Push through your front foot.'],[1.01,'Top','Stand tall, hips facing forward. Do both sides.']],
  roles:{primary:['quads','gluteus_maximus'],secondary:['hamstrings','adductor_magnus','calves'],stabilizer:['gluteus_medius','rectus_abdominis','external_oblique']},groups:{...LEGS},
  hidden:'Only the front leg is coloured. In one study it carried about 84% of the load. In another, of 20 women, its glutes and hamstrings were most active near the bottom.'},
 'jump-squat':{
  title:'Jump squat',word:'jump',clip:'shoulder-press',alt:'Muscle body jumping up from a squat, with the thighs and glutes in red',aria:'Muscle body doing a jump squat.',view:{h:2.5,w:1.5,y:1.05,z:.05,turn:.8},
  free:base({len:4,shadow:[.7,.75,0,.05],move:f=>{const T=.4,N=.58,t=Math.min(1,Math.max(0,(f-T)/(N-T))),up=.24*4*t*(1-t),air=t>0&&t<1,
    toe=keyed(f,[[0,0],[.3,0],[T,-38],[.47,-48],[N,-30],[.62,0],[1.01,0]]),[ay,az]=onBall(toe,.016,.187),
    y=keyed(f,[[0,.872],[.25,.47],[.3,.47],[T,.935],[N,.9],[.7,.52],[.74,.52],[.93,.872],[1.01,.872]],x=>x*x*(3-2*x)),z=keyed(f,[[0,.08],[.25,-.13],[.3,-.13],[T,.1],[N,.06],[.7,-.1],[.74,-.1],[.93,.08],[1.01,.08]]),tip=keyed(f,[[0,1],[.25,36],[.3,36],[T,3],[N,8],[.7,32],[.74,32],[.93,1],[1.01,1]]);
    return{hip:[0,y+up,z],tip,neck:-tip*.5,shadow:[.7-.9*up,.75-.9*up,0,.05],...both({at:[.15,ay+up,az],pole:[.4,0,1],pitch:toe,toe:air?toe*.6:0,yaw:15},reach(keyed(f,[[0,2],[.25,-38],[.3,-38],[T,60],[.49,70],[N,35],[.72,25],[.93,2],[1.01,2]]),22,.16))}}}),
  phases:[[.3,'Loading','Sit into a quick squat. Arms swing back.'],[.4,'Driving up','Push the floor away hard.'],[.58,'In the air','Stand tall in the air, toes pointing down.'],[.74,'Landing','Land softly on bent knees, balls of your feet first.'],[1.01,'Reset','Stand tall before the next one. Stop when your jumps get lower.']],
  roles:{primary:['quads','gluteus_maximus'],secondary:['calves','soleus','hamstrings'],stabilizer:['gluteus_medius','rectus_abdominis','external_oblique']},groups:{...LEGS,calves:['Calves','Back of the lower leg. They push you off the floor and help you land softly.',CALVES]},
  hidden:'The jump is slowed down here so you can follow it. In an 8-week study of 36 men, jump squats grew the outer and inner quads, but not the centre one.'},
 'single-leg-bridge':{
  title:'Single-leg glute bridge',word:'bridge',clip:'shoulder-press',idle:/_right$/,alt:'Muscle body lifting the hips with one foot on the floor and the other leg straight, with the glute in red',aria:'Muscle body doing a single-leg glute bridge.',view:{h:1.05,w:1.9,y:.28,z:.05,tilt:1.38,turn:1.2},
  free:base({shadow:[.65,1.45,0,0],parts:[MAT(.02,1.75)],move:f=>{const u=rep(f),a=mix(1,22,u),P=supine(a,-.58),h=[P.hip[1],P.hip[2]];
    return{...P,L:{leg:{at:[.09,.063,.235],pole:[.05,1,.5],pitch:0,toe:0},arm:{...DOWN,at:[.3,.034,-.1]}},R:{leg:{...leg(h,90+mix(34,23,u),4,.09,{point:12})},arm:{...DOWN,at:[.3,.034,-.1]}}}}}),
  phases:[[.42,'Driving up','Push through your heel. Keep your hips level.'],[.5,'Top','Shoulder, hip and knee in one line. Don\'t arch your back.'],[.9,'Lowering','Lower slowly until your hips almost touch the floor.'],[1.01,'Bottom','Ribs down, brace, and go again. Do both sides.']],
  roles:{primary:['gluteus_maximus'],secondary:['hamstrings','quads'],stabilizer:['gluteus_medius','adductor_magnus','external_oblique']},groups:{...LEGS,hamstrings:['Hamstrings','Back of the thigh. They help lift the hips. In a study of 28 people, putting the foot closer to the hips eased the load on them and kept the glutes working.',HAMS],quads:['Quads','Front of the thigh. They keep the knee steady.',QUADS]},
  hidden:'Only the working leg is coloured. The lower back helps hold your hips up, under other muscles. If your hamstrings cramp, bring your foot closer to your hips.'},
 'slider-leg-curl':{
  title:'Sliding leg curl',word:'leg curl',clip:'shoulder-press',alt:'Muscle body on its back sliding the heels out on a towel, with the hamstrings in red',aria:'Muscle body doing a sliding leg curl.',view:{h:1.1,w:2.1,y:.26,z:.02,tilt:1.5,turn:.75},
  free:base({len:3.6,shadow:[.65,1.5,0,0],parts:[{box:[.34,.01,.24],c:0xd9a441,at:u=>[.006,mix(-.68+.845,-.68+1.265,rep(u,.45,.52,.9))-.01]}],move:f=>{const u=rep(f,.45,.52,.9),P=supine(mix(22,8.5,u),-.68);
    return{...P,...both({at:[.09,.068,mix(-.68+.845,-.68+1.265,u)],pole:[.05,1,.4],pitch:mix(14,62,u)},{...DOWN,at:[.3,.034,-.2]})}}}),
  phases:[[.45,'Sliding out','Slide your heels away slowly. Keep your hips off the floor.'],[.52,'Long','Legs nearly straight, hips still up.'],[.9,'Pulling in','Dig your heels in and pull them back under your knees.'],[1.01,'Bridge','Hips high, ribs down.']],
  roles:{primary:['hamstrings'],secondary:['gluteus_maximus','calves'],stabilizer:['rectus_abdominis','external_oblique','adductor_magnus']},groups:{...LEGS,hamstrings:['Hamstrings','Back of the thigh. They bend the knees and help hold the hips up. In a study of 12 people, they worked harder than the glutes here.',HAMS],calves:['Calves','Back of the lower leg. They cross the knee, so they help pull your heels in.',CALVES]},
  hidden:'The lower back helps keep your hips up, under other muscles. Use a towel on a smooth floor, or sliders on carpet.'},
 'single-leg-calf':{
  title:'Single-leg calf raise',word:'calf raise',clip:'shoulder-press',idle:/_right$/,alt:'Muscle body rising onto the ball of one foot on a step, with the calf in red',aria:'Muscle body doing a single-leg calf raise on a step.',view:{h:2.2,w:1.45,y:.98,z:.18,turn:2.45},
  free:base({shadow:[.6,.6,0,.1],parts:[{box:[.62,.13,.3],c:0xc9a67a,at:()=>[.065,.29]},{box:[1.2,1.8,.03],c:0xe3dcd2,fade:1,at:()=>[.9,.645]}],move:f=>{const u=rep(f,.4,.52,.9),p=mix(15,-32,u),[y,z]=onBall(p,.146,.16),d=LEG-.003,h=[y+Math.sqrt(d*d-.0005),z+mix(.03,.0,u)+.0];
    return{hip:[.045,h[0],mix(.12,.13,u)],tip:1,L:{leg:{at:[.06,y,z],pole:[.05,0,1],pitch:p,toe:0},arm:{at:[.25,1.33+(h[0]-.93),.6],pole:[.5,-1,-.1],flat:[.05,1,0],up:[0,0,-1]}},R:{leg:{...leg([h[0],.12],8,82,.05,{point:10}),hang:0},arm:reach(3,12,.14)}}}}),
  phases:[[.4,'Rising','Push through the ball of your foot. Heel as high as it goes.'],[.52,'Top','Pause and squeeze your calf.'],[.9,'Lowering','Lower slowly until your heel is below the step.'],[1.01,'Stretch','Feel the stretch. Fingertips on the wall only for balance. Do both sides.']],
  roles:{primary:['calves'],secondary:['soleus'],stabilizer:['fibularis_longus','gluteus_medius','quads']},groups:{...LEGS,calves:['Outer calves','The gastrocnemius, the two-headed muscle that shapes the calf. It crosses the knee, so it works best with a straight leg.',CALVES],quads:['Quads','Front of the thigh. They keep your knee straight.',QUADS]},
  hidden:'Only the working leg is coloured. In a 12-week MRI study with machines, standing raises grew the outer calves far more than seated ones.'},
 plank:{
  title:'Plank',word:'plank',clip:'shoulder-press',alt:'Muscle body holding a plank on the forearms, with the abs in red',aria:'Muscle body lifting into a forearm plank and holding it.',view:{...LYING,y:.2,turn:.95,tilt:1.45},
  free:base({len:6,shadow:[.75,1.5,0,0],parts:[MAT()],move:f=>{const u=keyed(f,[[0,0],[.16,1],[.86,1],[1.01,0]]),br=u*.003*Math.sin(f*Math.PI*8),A=onBall(mix(-62,TOES,u),.016,-.68),L=line(A,.322),S=[.325+br,mix(L.S[1]-.045,L.S[1],u)],K=[.075,A[1]+SHIN*.99],low=apex(K,S,THIGH),h=[mix(low[0],L.hip[0]+.006,u)+br,mix(low[1],L.hip[1],u)];
    return{hip:[0,...h],tip:tipOf(h,S),neck:-8,...both({at:[.09,...A],pole:[.05,-.6,1],pitch:mix(-62,TOES,u),toe:0},{upper:[mix(.02,.03,u),-1,mix(.16,0,u)],fore:[-.12,-.06,1],flat:[-.1,0,1],blades:-6})}}}),
  phases:[[.16,'Lifting','Elbows under your shoulders. Lift your knees and hips.'],[.5,'Hold','One straight line from head to heels. Squeeze your glutes and tuck your hips slightly.'],[.86,'Breathe','Keep breathing. Don\'t let your hips sag or pike up.'],[1.01,'Resting','Stop when your hips start to drop, then lower your knees.']],
  roles:{primary:['rectus_abdominis'],secondary:['external_oblique'],stabilizer:['serratus_anterior','rectus_femoris','gluteus_maximus','pectoralis_major_sternocostal']},groups:{},
  hidden:'The deepest abdominal muscles and inner obliques hold you up too, but sit under the others. In a study of 19 people, tucking the hips and moving the elbows further forward made the abs work harder.'},
 'side-plank':{
  title:'Side plank',word:'side plank',clip:'shoulder-press',idle:/_right$/,alt:'Muscle body holding a side plank on one forearm, with the lower side of the waist and hip in red',aria:'Muscle body lifting into a side plank and holding it.',view:{h:1.25,w:2.05,y:.38,z:0,tilt:1.45,turn:.35},
  free:base({len:6,shadow:[1.4,.75,0,0],parts:[{box:[1.95,.012,.78],c:0xb9c0c4,at:()=>[-.0065,.08]}],move:f=>{const u=keyed(f,[[0,0],[.18,1],[.84,1],[1.01,0]]),br=u*.003*Math.sin(f*Math.PI*8),F=[-.69,.15],C=[.605,.47],a=mix(1,14,u),h=[F[0]+LEG*Math.cos(a*D),F[1]+LEG*Math.sin(a*D)+br],c=Math.cos(a*D),s=Math.sin(a*D),trunk=Math.atan2(C[1]-h[1],C[0]-h[0])/D;
    const foot=k=>({abs:1,at:[F[0]+k*.045*s,F[1]-k*.045*c,0],pole:[0,0,1],roll:-90+a,pitch:-4});
    return{hip:[...h,0],roll:-90+a,bend:(trunk-a)*1.15,neck:0,pin:['LeftArm',[C[0]+.04,.322,0]],L:{leg:foot(1),arm:{abs:1,upper:[0,-1,.02],fore:[.05,-.06,1],flat:[0,0,1],open:1}},R:{leg:foot(-1),arm:{abs:1,upper:[-c,-s+.12,.06],fore:[-c,-s-.28,.02],thumb:[0,0,1],open:.75}}}}}),
  phases:[[.18,'Lifting','Elbow under your shoulder. Push your hips up off the floor.'],[.5,'Hold','One straight line from head to feet. Hips high and stacked.'],[.84,'Breathe','Push the floor away with your forearm and keep breathing.'],[1.01,'Resting','Lower your hips with control. Do both sides.']],
  roles:{primary:['obliques','gluteus_medius'],secondary:['rectus_abdominis'],stabilizer:['deltoid_lateral','latissimus_dorsi','serratus_anterior']},groups:{obliques:['Obliques','Sides of the waist. The lower side holds your hips up against gravity.',['external_oblique']]},
  hidden:'Only the side nearest the floor is coloured, because it works hardest. In a study of 25 people, the side glute on that side was the most active, with the obliques and lower back helping.'},
 'hollow-hold':{
  title:'Hollow hold',word:'hold',clip:'shoulder-press',alt:'Muscle body on its back with the shoulders and legs lifted, with the abs in red',aria:'Muscle body lifting into a hollow hold and holding it.',view:{h:1.0,w:2.55,y:.24,z:-.06,tilt:1.38,turn:1.2},
  free:base({len:6,shadow:[.7,1.6,0,0],parts:[MAT(.03,2.15)],move:f=>{const u=keyed(f,[[0,0],[.18,1],[.84,1],[1.01,0]]),br=u*.7*Math.sin(f*Math.PI*8),h=[.112,-.03],l=mix(2,15,u)+br;
    return{hip:[0,...h],tip:mix(-90,-92,u),curl:mix(0,25,u)+br,neck:mix(10,12,u),...both({...leg(h,90+l,3,.065,{point:28})},{upper:[.1,mix(.12,.38,u),-1],fore:[-.05,mix(.0,.3,u),-1],thumb:[0,1,.3],open:1,lift:.9})}}}),
  phases:[[.18,'Lifting','Press your lower back into the floor, then lift your shoulders and legs.'],[.5,'Hold','A slight banana shape. Lower back stays down.'],[.84,'Breathe','Small breaths. If your back lifts, bend your knees or raise your legs.'],[1.01,'Resting','Lower slowly and reset.']],
  roles:{primary:['rectus_abdominis'],secondary:['external_oblique','rectus_femoris'],stabilizer:['tensor_fasciae_latae','sartorius','quads']},groups:{quads:['Outer and inner quads','Front of the thigh. They keep your knees straight.',['vastus_lateralis','vastus_medialis']]},
  hidden:'The deep hip flexors hold your legs up, and sit under other muscles. We found no study of this exact hold, so these roles come from studies of similar ab exercises.'},
 'sit-up':{
  title:'Sit-up',word:'sit-up',clip:'shoulder-press',alt:'Muscle body curling up from the floor with bent knees, with the abs in red',aria:'Muscle body doing a sit-up.',view:{h:1.25,w:1.85,y:.38,z:.05,tilt:1.38,turn:1.15},
  free:base({len:3.6,shadow:[.65,1.3,0,0],parts:[MAT(0,1.75)],move:f=>{const c=keyed(f,[[0,0],[.16,36],[.42,30],[.5,30],[.74,36],[.92,0],[1.01,0]]),t=keyed(f,[[0,-90],[.1,-90],[.42,-22],[.5,-22],[.82,-90],[1.01,-90]]),h=[.112,-.08];
    return{hip:[0,...h],tip:t,curl:c,neck:mix(10,4,c/36),...both({at:[.1,.063,h[1]+.56],pole:[.06,1,.4],pitch:0,toe:0},{chest:1,at:[.125,1.555,.035],pole:[1,-.25,.25],thumb:[-.2,.9,.4],open:.7,lift:.45})}}}),
  phases:[[.16,'Curling','Lift your head and shoulders first. Hands only rest by your ears.'],[.42,'Sitting up','Roll up one part of your back at a time.'],[.5,'Top','Chest near your thighs, feet flat.'],[.92,'Lowering','Roll back down slowly, lower back first.'],[1.01,'Bottom','Brace before the next one.']],
  roles:{primary:['rectus_abdominis'],secondary:['external_oblique','rectus_femoris'],stabilizer:['sternocleidomastoid','tensor_fasciae_latae']},groups:{},
  hidden:'The deep hip flexors do a lot of the second half, and sit under other muscles. In a study of 18 men, curling up first made the abs work harder than sitting up with a flat back.'},
 'hanging-leg-raise':{
  title:'Hanging leg raise',word:'leg raise',clip:'shoulder-press',alt:'Muscle body hanging from a bar with straight legs raised in front, with the abs in red',aria:'Muscle body doing a hanging leg raise.',view:{h:2.5,w:1.75,y:1.14,z:.12,turn:.95},
  free:base({len:3.4,shadow:[.6,.7,0,.1],parts:RIG(2.2,0),move:f=>{const u=rep(f),t=mix(2,-24,u),S=[1.6,mix(-.015,-.05,u)],h=[S[0]-TRUNK*Math.cos(t*D),S[1]-TRUNK*Math.sin(t*D)];
    return{hip:[0,...h],tip:t,curl:mix(0,26,u),pin:['both',[0,...S]],neck:mix(-4,4,u),...both(leg(h,mix(3,94,u),mix(5,8,u),.07,{point:20}),{at:[.24,2.2,0],pole:[1,-.3,.1],thumb:[-1,0,0],lift:1,blades:0})}}}),
  phases:[[.42,'Raising','Lift your legs without swinging. Curl your hips up at the top.'],[.5,'Top','Legs about level with the floor.'],[.9,'Lowering','Lower slowly so you don\'t start to swing.'],[1.01,'Hang','Hang still, shoulders active. Bend your knees to make it easier.']],
  roles:{primary:['rectus_abdominis'],secondary:['external_oblique','rectus_femoris'],stabilizer:['latissimus_dorsi','tensor_fasciae_latae','grip']},groups:{grip:['Grip','Forearm muscles that hold the bar.',GRIP]},
  hidden:'The deep hip flexors lift your legs, and sit under other muscles. In a study of 14 men, straight-leg raises worked the abs very hard, and also put a high load on the lower back. Skip them if they hurt your back.'},
 'mountain-climber':{
  title:'Mountain climber',word:'mountain climber',clip:'shoulder-press',alt:'Muscle body in a high plank driving one knee towards the chest, with the abs in red',aria:'Muscle body doing mountain climbers.',view:{...LYING,y:.3,h:1.15,turn:1.0,tilt:1.42},
  free:base({len:2.6,shadow:[.75,1.5,0,0],parts:[MAT()],move:f=>{const A=onBall(TOES,.016,-.7),S=[.545,A[1]+1.23],h=apex(A,[S[0]-.0,S[1]]),hip=[h[0],h[1]],V=Math.hypot(A[0]-hip[0],A[1]-hip[1]),n=(THIGH**2+SHIN**2-V*V)/(2*THIGH*SHIN),k0=180-Math.acos(Math.max(-1,Math.min(1,n)))/D,a0=Math.atan2(A[1]-hip[1],hip[0]-A[0])/D+Math.asin(SHIN*Math.sin(k0*D)/V)/D;
    const drive=t=>{const u=ease(t<.5?t*2:2-2*t),l=leg(hip,mix(a0,62,u),k0+(146-k0)*Math.sin(Math.min(1,u*1.25)*Math.PI/2)**1.1*(u>0?1:0),.085);return u<=0?{at:[.085,...A],pole:[.05,-.5,1],pitch:TOES,toe:0}:{...l,at:blend([.085,...A],l.at,Math.min(1,u*6)).map((v,i)=>i?v:v+.07*Math.sin(Math.PI*Math.min(1,u))),pole:[.3,...l.pole.slice(1)],pitch:mix(TOES,-104,Math.min(1,u*1.5)),toe:mix(0,-95,Math.min(1,u*2)),hang:0}},arm={at:[.235,.036,S[1]+.005],pole:[1,.1,-1],flat:[.06,0,1],blades:-8};
    return{hip:[0,...hip],tip:tipOf(hip,S),neck:-8,L:{leg:drive(Math.min(1,f*2)),arm},R:{leg:drive(Math.max(0,f*2-1)),arm}}}}),
  phases:[[.25,'Knee in','Drive one knee towards your chest.'],[.5,'Back','Put that foot back down. Shoulders stay over your hands.'],[.75,'Other knee','Same on the other side. Hips low and still.'],[1.01,'Back','Find a steady rhythm. Slower is fine.']],
  roles:{primary:['rectus_abdominis'],secondary:['external_oblique','rectus_femoris'],stabilizer:['deltoid_anterior','serratus_anterior','triceps','quads']},groups:{triceps:['Triceps','Back of the upper arm. They keep your arms straight.',TRI],quads:['Outer and inner quads','Front of the thigh. They straighten the leg as it goes back.',['vastus_lateralis','vastus_medialis']]},
  hidden:'This one is mostly for your heart and lungs. The deep hip flexors pull the knee in, under other muscles. We found no study of this exact move on the floor, so these roles come from planks and knee raises.'},
 burpee:{
  title:'Burpee',word:'burpee',clip:'shoulder-press',alt:'Muscle body doing a burpee, with the thighs, glutes and chest in colour',aria:'Muscle body doing a burpee: hands down, feet back, chest to the floor, feet in, and a small jump.',view:{h:2.59,w:2.15,y:1.05,z:0,tilt:1.36,turn:1.05},
  free:base({len:7.4,shadow:[.75,1.4,0,0],move:f=>{const H=.56,zf=.24,A=onBall(TOES,.016,H-1.28),P=line(A,.535),Q=line(A,.165),W=(at,flat,up,pole=[1,.1,-1])=>({at,flat,up,pole,open:1,lift:0,blades:0}),hand=W([.27,.036,H-.03],[.06,0,1],[0,1,0]),
     side=W([.27,.87,.11+.16],[0,-1,.12],[1,0,0],[.5,0,-1]),foot=(y,z,pitch,toe=0,x=.15)=>({at:[x,y,z],pole:[.35,.1,1],pitch,toe,yaw:8}),stand={hip:[0,.872,zf],tip:1,neck:0,leg:foot(.063,zf,0),arm:{...side,at:[.27,.87,zf+.03]}},
     [cy,cz]=onBall(-34,.016,zf+.06),crouch={hip:[0,.49,zf-.25],tip:86,neck:-34,leg:foot(cy,cz,-34),arm:hand},plank={hip:[0,...P.hip],tip:90-P.a,neck:-8,leg:foot(...A,TOES,0,.1),arm:hand},floor={hip:[0,...Q.hip],tip:90-Q.a,neck:-16,leg:foot(...A,TOES,0,.1),arm:hand},
     hop=(a,b)=>({...blend(a,b,.5),leg:{...blend(a.leg,b.leg,.5),at:[.13,.2,mix(a.leg.at[2],b.leg.at[2],.5)]}}),[ty,tz]=onBall(-38,.016,zf+.1),dip={hip:[0,.6,zf-.14],tip:30,neck:-12,leg:foot(.063,zf,0),arm:W([.27,.55,zf+.05],[0,-1,.5],[1,0,0],[.4,0,-1])},
     off={hip:[0,.93,zf+.01],tip:2,neck:0,leg:foot(ty,tz,-38),arm:W([.22,1.62,zf+.28],[0,1,.35],[1,0,0],[1,.2,.4])},air={...off,hip:[0,1.09,zf+.01],leg:foot(ty+.14,tz,-46,-30),arm:W([.2,1.99,zf+.1],[0,1,.1],[1,0,0],[1,.2,.4])},land={...off,hip:[0,.84,zf-.03],tip:10,neck:-4,arm:W([.25,1.28,zf+.45],[0,-.15,1],[1,0,0],[.6,-1,-.2])};
    const p=keyed(f,[[0,stand],[.13,crouch],[.15,crouch],[.19,hop(crouch,plank)],[.23,plank],[.25,plank],[.35,floor],[.38,floor],[.49,plank],[.5,plank],[.55,hop(plank,crouch)],[.6,crouch],[.66,dip],[.7,{...blend(dip,off,.45),arm:W([.25,1.08,zf+.5],[0,0,1],[1,0,0],[.6,-1,-.2])}],[.75,off],[.8,air],[.87,land],[.925,{...dip,hip:[0,.7,zf-.09],tip:20,neck:-8,arm:W([.27,.86,zf+.33],[0,-.9,1],[1,0,0],[.5,-.5,-1])}],[.995,stand],[1.01,stand]]),l=f<.13||f>.6?0:f<.23?ease((f-.13)/.1):f<.5?1:1-ease((f-.5)/.1);
    return{...p,...both(p.leg,p.arm),shadow:[mix(.7,.75,l),mix(.75,1.5,l),0,mix(zf,-.05,l)]}}}),
  phases:[[.14,'Hands down','Squat and put your hands on the floor.'],[.24,'Feet back','Jump or step your feet back to a plank. Don\'t let your hips sag.'],[.38,'Chest down','Lower your chest to the floor with control.'],[.5,'Press up','Push the floor away, body in one piece.'],[.62,'Feet in','Bring your feet back in, close to your hands.'],[.82,'Jump','Stand up into a small jump, arms up.'],[1.01,'Landing','Land softly on bent knees. Step instead of jumping to make it easier.']],
  roles:{primary:['quads','gluteus_maximus'],secondary:['chest','triceps','deltoid_anterior','calves'],stabilizer:['rectus_abdominis','external_oblique','serratus_anterior','hamstrings']},groups:{...LEGS,...PRESS},
  hidden:'This one is mostly for your heart and lungs, and it uses nearly the whole body. We found no study that measured the muscles in a burpee, so these roles come from its parts: a squat, a push-up and a jump.'},
};
