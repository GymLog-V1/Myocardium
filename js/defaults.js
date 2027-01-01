/* Kairos — generic defaults only. No personal data lives in this file:
   everything the person changes is stored on their device. */
(function(){
const APP_NAME='Kairos';
// id, name, group, icon, sets, lo, hi, rest(s), kind, aliases
const E=(id,name,group,icon,sets,lo,hi,rest,kind,aliases=[])=>({id,name,group,icon,sets,lo,hi,rest,kind,aliases});
const EXERCISES=[
 // Workout A
 E('back-squat','Barbell Back Squat','quads','back-squat',3,5,8,180,'lower-bar',['squat','barbell squat']),
 E('incline-db-press','Incline Dumbbell Bench Press','chest','incline-db-press',3,6,10,150,'db',['incline bench press','incline db press']),
 E('chest-supported-row','Chest-Supported Row','back','chest-supported-row',3,8,12,120,'machine',['chest-supported t-bar','t-bar row']),
 E('rdl','Romanian Deadlift','hams','rdl',3,8,10,150,'lower-bar',['romanian deadlift']),
 E('db-lateral-raise','Dumbbell Lateral Raise','shoulders','db-lateral-raise',3,12,15,60,'iso',['db lateral raise','lateral raise']),
 E('triceps-pressdown','Cable Triceps Pressdown','arms','triceps-pressdown',3,10,12,60,'iso',['triceps pressdown','pressdown']),
 E('curl','Dumbbell or EZ-Bar Curl','arms','curl',3,10,12,60,'iso',['ez bar curl','db curl','bicep curl','biceps curl']),
 E('standing-calf','Standing Calf Raise','core','standing-calf',3,10,15,60,'iso',['calf raise']),
 // Workout B
 E('deadlift','Conventional Deadlift','hams','deadlift',3,5,6,210,'lower-bar',['deadlift']),
 E('seated-db-press','Seated Dumbbell Shoulder Press','shoulders','seated-db-press',3,6,10,150,'db',['dumbbell shoulder press','db shoulder press','shoulder press']),
 E('lat-pulldown','Lat Pulldown or Assisted Pull-Up','back','lat-pulldown',3,8,12,120,'machine',['lat pulldown']),
 E('leg-curl','Leg Curl','hams','leg-curl',3,10,12,90,'machine',['seated leg curl','lying leg curl']),
 E('machine-chest-press','Machine Chest Press','chest','machine-chest-press',3,8,12,120,'machine',['chest press']),
 E('cable-lateral-raise','Cable Lateral Raise','shoulders','cable-lateral-raise',2,12,15,60,'iso',[]),
 E('incline-db-curl','Incline Dumbbell Curl','arms','incline-db-curl',2,10,12,60,'iso',['incline bicep curl','incline curl']),
 E('cable-crunch','Cable Crunch','core','cable-crunch',3,12,15,60,'iso',[]),
 // Workout C
 E('leg-press','Leg Press','quads','leg-press',3,8,12,150,'machine',[]),
 E('flat-db-press','Flat Dumbbell Bench Press','chest','flat-db-press',3,8,10,150,'db',['flat db press']),
 E('seated-cable-row','Seated Cable Row','back','seated-cable-row',3,8,12,120,'machine',['cable row','machine row','dumbbell row','bb row','barbell row']),
 E('hip-thrust','Hip Thrust','quads','hip-thrust',3,8,12,120,'lower-bar',[]),
 E('rear-delt-fly','Rear-Delt Fly','shoulders','rear-delt-fly',3,12,15,60,'iso',['reverse pec deck','rope face pull','face pull','reverse cable fly']),
 E('overhead-triceps','Overhead Cable Triceps Extension','arms','overhead-triceps',3,10,12,60,'iso',['overhead triceps ext','overhead triceps extension']),
 E('hammer-curl','Hammer Curl','arms','hammer-curl',2,10,12,60,'iso',[]),
 E('seated-calf','Seated Calf Raise','core','seated-calf',3,12,15,60,'iso',[]),
 // Substitutes
 E('front-squat','Front Squat','quads','front-squat',3,5,8,180,'lower-bar',[]),
 E('lunge','Dumbbell Lunge','quads','lunge',3,8,12,90,'db',['db lunge']),
 E('leg-extension','Leg Extension','quads','leg-extension',3,12,15,75,'machine',[]),
 E('bench-press','Barbell Bench Press','chest','bench-press',3,5,8,180,'upper-bar',['bench press']),
 E('pull-up','Pull-Up','back','pull-up',3,6,10,120,'bodyweight',['pull ups','pull-ups','chin-up']),
 E('overhead-press','Overhead Barbell Press','shoulders','overhead-press',3,5,8,150,'upper-bar',['overhead barbell press']),
 E('hanging-leg-raise','Hanging Leg Raise','core','hanging-leg-raise',3,10,15,45,'bodyweight',[]),
 E('plank','Plank (seconds)','core','plank',3,30,60,45,'bodyweight',[]),
 E('db-overhead-triceps','Dumbbell Overhead Triceps Extension','arms','overhead-triceps',3,10,12,60,'iso',[]),
 E('db-rear-delt-fly','Bent-Over Dumbbell Rear-Delt Fly','shoulders','rear-delt-fly',3,12,15,60,'iso',[]),
];
// Bodyweight moves: no equipment, or just a bar, a bench or a chair. how: a short cue. next: a harder move to try once every set reaches the top of the range.
const B=(id,name,group,sets,lo,hi,rest,how,next,aliases=[])=>({...E(id,name,group,id,sets,lo,hi,rest,'bodyweight',aliases),how,next});
EXERCISES.push(
 B('push-up','Push-Up','chest',3,8,20,90,'Hands just wider than your shoulders, body in one straight line. Lower until your chest is just above the floor.','decline-push-up',['push ups','pushups','press up']),
 B('incline-push-up','Incline Push-Up','chest',3,8,20,90,'The easier version. Hands on a bench, sofa or counter that will not move, body straight, chest to the edge.','push-up'),
 B('decline-push-up','Feet-Elevated Push-Up','chest',3,8,15,90,'Feet on a chair or bench, hands on the floor. Keep your hips level with your shoulders and heels.','',['decline push up']),
 B('diamond-push-up','Close-Grip Push-Up','arms',3,6,15,90,'Hands close together under your chest, elbows near your sides. Go wider if your wrists complain.','',['diamond push up']),
 B('dip','Parallel-Bar Dip','chest',3,6,12,120,'Lower until your upper arms are about level with the floor, then press up. Stop higher if the front of your shoulder hurts.','',['dips']),
 B('pike-push-up','Pike Push-Up','shoulders',3,5,12,90,'Hips high, like an upside-down V. Lower the top of your head towards the floor, then press back up.',''),
 B('chin-up','Chin-Up','back',3,5,10,120,'Palms facing you, hands shoulder-width. Start from straight arms and pull until your chin is over the bar.','',['chin ups']),
 B('inverted-row','Inverted Row','back',3,8,15,90,'Hang under a fixed low bar with your heels on the floor and body straight. Pull your chest to the bar. Bend your knees to make it easier.','pull-up',['ring row']),
 B('air-squat','Bodyweight Squat','quads',3,15,25,60,'Feet about shoulder-width, whole foot down. Sit down and back as deep as you can with control, then stand tall.','split-squat',['air squat']),
 B('reverse-lunge','Reverse Lunge (each side)','quads',3,8,15,75,'Step back and lower until your back knee is just above the floor. Push up through the front foot.','split-squat'),
 B('split-squat','Bulgarian Split Squat (each side)','quads',3,8,15,90,'Back foot on a chair or bench, most of your weight on the front foot. Lower straight down.',''),
 B('jump-squat','Jump Squat','quads',3,6,12,90,'Squat, jump, and land softly with bent knees. Reset before each one. Stop when the jumps get lower.',''),
 B('single-leg-bridge','Single-Leg Glute Bridge (each side)','quads',3,8,15,60,'On your back, one foot down and the other leg up. Push through the heel until hip and knee are in line, without arching your back.','slider-leg-curl'),
 B('slider-leg-curl','Sliding Leg Curl','hams',3,6,12,75,'On your back, heels on a towel on a smooth floor. Lift your hips, slide your heels out slowly, then pull them back in.','',['hamstring slider']),
 B('single-leg-calf','Single-Leg Calf Raise (each side)','core',3,10,20,45,'Ball of one foot on a step, hand on a wall for balance. Drop your heel, then rise as high as you can.',''),
 B('side-plank','Side Plank (seconds each side)','core',3,20,45,45,'Elbow under your shoulder, hips up, body in one line from head to feet.',''),
 B('hollow-hold','Hollow Hold (seconds)','core',3,15,40,45,'On your back, lift your shoulders and legs a little. Your lower back stays pressed into the floor. Bend your knees if it lifts.','hanging-leg-raise'),
 B('sit-up','Sit-Up','core',3,12,25,45,'Knees bent, roll up one part of your back at a time, and lower slowly. Do not pull on your neck.','hollow-hold',['sit ups']),
 B('burpee','Burpee','cardio',3,8,15,90,'Hands down, feet back to a plank, chest to the floor, feet in, then a small jump. Step instead of jumping to make it easier.','',['burpees']),
 B('mountain-climber','Mountain Climber (seconds)','cardio',3,20,45,45,'Start in a plank and bring one knee at a time towards your chest. Keep your hips low and shoulders over your hands.',''),
);
Object.assign(EXERCISES.find(e=>e.id==='pull-up'),{how:'Palms facing away. Start from straight arms and pull until your chin is over the bar. Not there yet? Step up from a chair and lower slowly.'});
Object.assign(EXERCISES.find(e=>e.id==='hanging-leg-raise'),{how:'Hang still and lift your legs without swinging. Bend your knees to make it easier.'});
Object.assign(EXERCISES.find(e=>e.id==='plank'),{how:'Elbows under your shoulders, body in one line. Stop when your hips start to sag.',next:'hollow-hold'});
// Workouts for days without a gym. They sit outside the A, B, C order, so doing one never moves it on.
const FREE=[
 {id:'H',title:'Full Body, No Equipment',need:'Only floor space. Nothing here trains your back directly, because that needs something to pull on.',slots:['push-up','reverse-lunge','pike-push-up','single-leg-bridge','plank','mountain-climber','burpee']},
 {id:'P',title:'Pull-Up Bar + Bodyweight',need:'A pull-up bar, a low bar, parallel bars and a bench. Many outdoor workout parks have them all.',slots:['pull-up','decline-push-up','split-squat','inverted-row','dip','single-leg-calf','hanging-leg-raise']},
];
// What to do when the equipment is taken: same muscles, different equipment, best match first. The first one not already in the workout is offered. Moves that need nothing have no entry.
// CrossFit moves, used in the timed workouts (js/wod.js). Those with only: true need metres or a clock, so they are not offered as a swap in a normal workout.
const X=(id,name,group,kind,lo,hi,rest,how,extra={},aliases=[])=>({...E(id,name,group,id,3,lo,hi,rest,kind,aliases),how,...extra});
EXERCISES.push(
 X('kb-swing','Kettlebell Swing','hams','db',12,20,90,'Push your hips back with a flat back, then snap them forward so the bell floats to chest height. Your arms only guide it. No kettlebell? Hold a dumbbell by one end.',{},['kettlebell swings','kb swing','russian swing']),
 X('thruster','Barbell Thruster','quads','upper-bar',8,12,120,'A front squat that runs straight into an overhead press. Drive up hard with your legs so the bar is already moving when you press.',{},['thrusters']),
 X('db-thruster','Dumbbell Thruster','quads','db',8,12,120,'Dumbbells on your shoulders, squat down, then stand up fast and press them overhead in one move. The weight is per dumbbell.',{},['dumbbell thrusters']),
 X('db-snatch','One-Arm Dumbbell Snatch','shoulders','db',8,12,90,'One dumbbell on the floor between your feet. Flat back, stand up fast and bring it overhead close to your body. Change hands every rep.',{},['dumbbell snatch','db snatches']),
 X('wall-ball','Wall Ball','quads','db',10,20,90,'Hold the ball at your chest, squat, then stand and throw it at a high target on the wall. Catch it on the way into the next squat.',{},['wall balls','wall-ball shots']),
 X('box-jump','Box Jump','quads','bodyweight',5,10,90,'Jump with both feet, land softly with your whole foot on the box and stand tall. Step down, do not jump down.',{},['box jumps']),
 X('box-step-up','Box Step-Up (alternating legs)','quads','bodyweight',10,20,60,'Whole foot on the box, lean in a little and push through that foot until you stand tall. Use a low box if your knees complain.',{},['step ups','step-up']),
 X('step-burpee','Step-Back Burpee','cardio','bodyweight',6,12,75,'No jumping. Hands on the floor or a bench, step one foot back at a time into a plank, step back in and stand tall.',{},['burpee step back']),
 X('jump-rope','Jump Rope','cardio','bodyweight',30,100,60,'Small, quiet jumps on the balls of your feet. Turn the rope with your wrists, elbows close to your sides.',{},['skipping','single unders']),
 X('double-under','Double-Under','cardio','bodyweight',10,50,60,'The rope goes under your feet twice in one jump. Jump a little higher and flick your wrists faster.',{},['double unders']),
 X('run','Run','cardio','bodyweight',200,400,60,'Start slower than you want to. The last round should be as fast as the first.',{only:true}),
 X('row-erg','Rowing Machine','cardio','bodyweight',200,500,60,'Push with your legs first, then lean back, then pull the handle to your ribs. Reverse it on the way in.',{only:true},['rower','row erg']),
);
const BACKUPS={
 'back-squat':'leg-press front-squat lunge','front-squat':'leg-press lunge split-squat','leg-press':'lunge leg-extension split-squat','lunge':'split-squat leg-extension',
 'leg-extension':'lunge split-squat','hip-thrust':'single-leg-bridge rdl','deadlift':'rdl hip-thrust','rdl':'leg-curl slider-leg-curl',
 'leg-curl':'slider-leg-curl rdl','incline-db-press':'machine-chest-press push-up','flat-db-press':'machine-chest-press push-up','machine-chest-press':'flat-db-press push-up',
 'bench-press':'flat-db-press machine-chest-press push-up','dip':'machine-chest-press diamond-push-up push-up','seated-db-press':'overhead-press pike-push-up','overhead-press':'seated-db-press pike-push-up',
 'chest-supported-row':'seated-cable-row inverted-row','seated-cable-row':'chest-supported-row inverted-row','inverted-row':'seated-cable-row chest-supported-row','lat-pulldown':'pull-up chin-up',
 'pull-up':'lat-pulldown inverted-row','chin-up':'lat-pulldown inverted-row','db-lateral-raise':'cable-lateral-raise','cable-lateral-raise':'db-lateral-raise',
 'rear-delt-fly':'db-rear-delt-fly','db-rear-delt-fly':'rear-delt-fly','triceps-pressdown':'db-overhead-triceps diamond-push-up','overhead-triceps':'db-overhead-triceps diamond-push-up',
 'db-overhead-triceps':'triceps-pressdown diamond-push-up','curl':'hammer-curl incline-db-curl','incline-db-curl':'curl hammer-curl','hammer-curl':'curl incline-db-curl',
 'standing-calf':'seated-calf single-leg-calf','seated-calf':'standing-calf single-leg-calf','cable-crunch':'hanging-leg-raise sit-up','hanging-leg-raise':'cable-crunch sit-up',
 'split-squat':'lunge reverse-lunge',
 'kb-swing':'rdl hip-thrust','thruster':'db-thruster','db-thruster':'thruster lunge','db-snatch':'kb-swing','wall-ball':'db-thruster air-squat','box-jump':'jump-squat box-step-up','box-step-up':'reverse-lunge',
};
const PROGRAM={days:[
 {id:'A',title:'Squat + Incline Bench',slots:['back-squat','incline-db-press','chest-supported-row','rdl','db-lateral-raise','triceps-pressdown','curl','standing-calf']},
 {id:'B',title:'Deadlift + Shoulder Press',slots:['deadlift','seated-db-press','lat-pulldown','leg-curl','machine-chest-press','cable-lateral-raise','incline-db-curl','cable-crunch']},
 {id:'C',title:'Leg Press + Flat Press',slots:['leg-press','flat-db-press','seated-cable-row','hip-thrust','rear-delt-fly','overhead-triceps','hammer-curl','seated-calf']},
]};
// Default weight jumps in kg, by exercise kind (editable in Settings)
const INCREMENTS={'upper-bar':2.5,'lower-bar':5,'db':2,'machine':2.5,'iso':1,'bodyweight':0};
// Food estimates. per: 'serving' (with servingG) or '100g'. All values are rough, editable estimates.
const F=(id,name,per,kcal,p,servingG,state,note='')=>({id,name,per,kcal,p,servingG,state,note,est:true});
const FOODS=[
 F('oats','Rolled oats (dry)','100g',379,13,40,'raw'),
 F('whey','Whey protein (1 scoop)','serving',120,24,30,''),
 F('milk','Milk, toned','100g',58,3.2,200,''),
 F('banana','Banana, medium','serving',105,1.3,118,''),
 F('khichdi','Khichdi, homemade (cooked)','100g',125,5,300,'cooked','Depends on your recipe: edit, or use the batch calculator.'),
 F('egg','Egg, whole (large)','serving',72,6.3,50,''),
 F('roti','Roti, whole wheat','serving',110,3.5,40,''),
 F('chicken-cooked','Chicken breast (cooked)','100g',165,31,200,'cooked'),
 F('chicken-raw','Chicken breast (raw)','100g',120,22.5,200,'raw'),
 F('rice-cooked','White rice (cooked)','100g',130,2.7,200,'cooked'),
 F('rice-raw','White rice (dry, raw)','100g',360,7,75,'raw'),
 F('veg','Mixed vegetables','100g',45,2.5,100,''),
 F('oil','Cooking oil or ghee (1 tsp)','serving',40,0,5,''),
 F('yogurt','Plain yogurt (dahi)','100g',61,3.5,150,''),
 F('greek-yogurt','Greek yogurt','100g',97,9,150,''),
 F('paneer','Paneer','100g',265,18,100,''),
 F('dal','Dal, cooked','100g',105,6,200,'cooked'),
 F('peanut-butter','Peanut butter (1 tbsp)','serving',95,3.5,16,''),
 F('apple','Apple, medium','serving',95,0.5,180,''),
 F('bread','Bread slice, whole wheat','serving',80,4,30,''),
 F('salmon','Salmon fillet (cooked)','100g',206,22,150,'cooked'),
 F('salmon-raw','Salmon fillet (raw)','100g',208,20.4,150,'raw'),
 F('thigh-cooked','Chicken thigh, skinless (cooked)','100g',179,24.8,150,'cooked'),
 F('thigh-raw','Chicken thigh, skinless (raw)','100g',121,19.7,150,'raw'),
 F('beef-cooked','Beef mince, 90% lean (cooked)','100g',217,26.1,150,'cooked'),
 F('beef-raw','Beef mince, 90% lean (raw)','100g',176,20,150,'raw'),
 F('pork-cooked','Pork loin, lean (cooked)','100g',173,27.6,150,'cooked'),
 F('pork-raw','Pork loin, lean (raw)','100g',127,22.4,150,'raw'),
 // for the meal plans
 F('tuna','Tuna, canned in water (drained)','100g',86,19.4,120,''),
 F('tofu','Tofu, firm','100g',144,17.3,150,''),
 F('chickpeas','Chickpeas (cooked)','100g',164,8.9,200,'cooked'),
 F('black-beans','Black beans (cooked)','100g',132,8.9,200,'cooked'),
 F('pasta','Pasta (cooked)','100g',158,5.8,200,'cooked'),
 F('potato','Potatoes (cooked)','100g',87,1.9,200,'cooked'),
 F('blueberries','Blueberries','100g',57,0.7,80,''),
];
// Weekday template: meal -> [foodId, qty, unit('g'|'serving')]
const TEMPLATE={
 breakfast:[['oats',100,'g'],['whey',1,'serving'],['milk',200,'g'],['banana',1,'serving']],
 lunch:[['khichdi',300,'g'],['egg',3,'serving'],['roti',1,'serving']],
 dinner:[['chicken-cooked',200,'g'],['rice-cooked',200,'g'],['veg',100,'g'],['oil',2,'serving']],
};
// Post-workout shake, offered under Snacks on training days
const SHAKE={id:'tpl-snacks',name:'Post-workout shake',template:'snacks',items:[{foodId:'whey',qty:1,unit:'serving'}]};
// Supplements. when: 'daily' | 'train' | 'food' (counted from the food diary). stock: null until the person adds a tub.
const SUPPS=[
 {id:'whey',name:'Whey',when:'food',foodId:'whey',unit:'scoop',dose:1,color:'p20',stock:null},
 {id:'creatine',name:'Creatine',when:'daily',unit:'g',dose:5,color:'sage',stock:null},
 {id:'pre',name:'Pre-workout',when:'train',unit:'scoop',dose:1,color:'lavender',stock:null},
];
// Things to buy. amt: 'mass' (kg or lb), 'g', 'n' (count). food: used to work out protein. supp: tub it refills.
const BUYS=[
 {id:'whey',name:'Whey',group:'Whey',amt:'mass',food:'whey',supp:'whey',color:'p20'},
 {id:'creatine',name:'Creatine',group:'Creatine',amt:'g',supp:'creatine',color:'sage'},
 {id:'pre',name:'Pre-workout',group:'Pre-workout',amt:'n',unit:'scoops',supp:'pre',color:'lavender'},
 {id:'chicken',name:'Chicken',group:'Meat',amt:'mass',food:'chicken-raw',color:'hot'},
 {id:'beef',name:'Beef',group:'Meat',amt:'mass',food:'beef-raw',color:'hot'},
 {id:'pork',name:'Pork',group:'Meat',amt:'mass',food:'pork-raw',color:'hot'},
 {id:'eggs',name:'Eggs',group:'Eggs',amt:'n',unit:'eggs',food:'egg',color:'ochre'},
 {id:'fish',name:'Fish',group:'Fish',amt:'mass',food:'salmon-raw',color:'blue'},
 {id:'other',name:'Other',group:'Other',amt:null,color:'stone'},
];
const SETTINGS={currency:'$',budget:null,awake:true,schema:1,units:'kg',theme:'light',weeklyTarget:3,sound:true,vibrate:true,
 targets:{train:{kcal:2400,p:180},rest:{kcal:2250,p:160}},increments:INCREMENTS,mealSplit:{breakfast:.3,lunch:.3,dinner:.3,snacks:.1}};
window.FORM_DEFAULTS={APP_NAME,EXERCISES,BACKUPS,PROGRAM,FREE,FOODS,TEMPLATE,SHAKE,SUPPS,BUYS,SETTINGS};
})();
