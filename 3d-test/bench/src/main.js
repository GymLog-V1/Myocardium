// Bench press, right and wrong form, side by side in one view. Movement, body and equipment come from TalktoFit (see LICENSES.txt).
import * as THREE from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {Library} from './talktofit/asset'
import {Skin} from './talktofit/skin'
import {paintMuscles} from './talktofit/paint'

const $=s=>document.querySelector(s),canvas=$('#view'),stage=$('#stage'),V=THREE.Vector3
const PAD=.455,SPEED=.7,FOV=16,HEIGHT=1.82
const CUES={
 flare:{
  good:['Elbows about 60° from your sides','Keep your elbows between tucked in and straight out, with your wrists over your elbows.'],
  bad:['Elbows straight out, near 90°','The upper arms point straight out to the sides, level with the shoulders.'],
  grade:'Mixed evidence',why:'Many coaches advise against 90°, but it isn’t proven to be harmful. In a study of 10 barbell lifters, elbow angle changed the load on the shoulder less than grip width and shoulder blade position did. ACE says elbows further out work the chest more, and closer in work the triceps more. Use the angle that feels good on your shoulders.',
  src:[['Shoulder load study','https://pmc.ncbi.nlm.nih.gov/articles/PMC11224528/'],['ACE guide','https://www.acefitness.org/resources/everyone/exercise-library/19/chest-press/']]},
 half:{
  good:['Handles down to chest level','Lower with control until the handles are level with your chest. Stop earlier if your shoulders hurt.'],
  bad:['Stops about halfway','The weights turn around well above the chest, so the bottom of the rep is missing.'],
  grade:'Best supported',why:'In a 10-week study of 50 trained men, full barbell presses built more strength than two-thirds or one-third reps. It didn’t test dumbbells.',
  src:[['Range of motion study','https://pubmed.ncbi.nlm.nih.gov/31567719/'],['Cleveland Clinic guide','https://health.clevelandclinic.org/bench-press-form']]},
 hips:{
  good:['Hips stay on the bench','Keep your head, shoulders and hips on the bench, and both feet on the floor.'],
  bad:['Hips lift off the bench','The hips rise and the body tips towards the shoulders.'],
  grade:'Coaching advice',why:'ACE says to keep these points in contact for the whole set. We found no study that tested lifting the hips.',
  src:[['ACE guide','https://www.acefitness.org/resources/everyone/exercise-library/19/chest-press/']]}
}
const VIEWS={top:[.02,1,.16],side:[1,.12,.06],front:[.12,.3,1]}
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches

let renderer,scene,camera,controls,skin,geometry,props=[],clock=0,playing=!calm,cue='flare',wrong=false,weights={good:1},fade=null,glide=null,dirty=true,last=0,bottom
const ease=t=>t*t*(3-2*t)

function mesh(asset){
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(asset.floats('positions'),3));g.setAttribute('normal',new THREE.BufferAttribute(asset.floats('normals'),3));g.setIndex(new THREE.BufferAttribute(asset.array('indices',Uint16Array),1));
 let at=0;return new THREE.Mesh(g,asset.header.colors.map((color,i)=>{g.addGroup(at,asset.header.counts[i],i);at+=asset.header.counts[i];const c=new THREE.Color(color),steel=c.getHSL({}).l>.4;return new THREE.MeshStandardMaterial({color,roughness:steel?.38:.7,metalness:steel?.35:0,side:THREE.DoubleSide})}))
}
// Same colours as the rest of the app: grey body, red main muscle, orange helpers.
function bodyMaterial(map){
 const m=new THREE.MeshStandardMaterial({map,color:0xd3c8c4,roughness:.62,side:THREE.DoubleSide});
 m.onBeforeCompile=s=>{
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 paint;varying vec2 vPaint;').replace('#include <begin_vertex>','#include <begin_vertex>\nvPaint=paint;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vPaint;').replace('#include <map_fragment>',`#include <map_fragment>
   vec3 fibre=mix(vec3(1.),sampledDiffuseColor.rgb,.85);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.3,.075)*fibre,smoothstep(.12,.6,vPaint.y));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.66,.022,.012)*fibre,smoothstep(.12,.6,vPaint.x));`)};
 return m
}
function shadow(){
 const m=new THREE.Mesh(new THREE.PlaneGeometry(2.6,2.6),new THREE.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;void main(){float d=length(u*vec2(1.7,1.));gl_FragColor=vec4(.25,.16,.14,.3*pow(max(0.,1.-d),1.6));}'}));
 m.rotation.x=-Math.PI/2;m.position.y=.002;return m
}
function pose(){
 skin.pose(clock,weights);
 const p=geometry.getAttribute('position'),n=geometry.getAttribute('normal'),{weld,points,normals}=skin;
 for(let i=0;i<weld.length;i++){const k=3*weld[i],j=3*i;p.array[j]=points[k];p.array[j+1]=points[k+1];p.array[j+2]=points[k+2];n.array[j]=normals[k];n.array[j+1]=normals[k+1];n.array[j+2]=normals[k+2]}
 p.needsUpdate=n.needsUpdate=true;
 for(const [joint,o] of props)skin.hold(joint,o.position,o.quaternion);
 dirty=true
}
// A point of the upper arm in the current pose: its shoulder or its elbow.
const jointAt=(side,x,y,z)=>{const s=side==='L'?-1:1,k=12*skin.joints.findIndex(j=>j.name==='upper'+side),m=skin.now,p=[s*x*HEIGHT,y*HEIGHT,z*HEIGHT];return new V(...[0,4,8].map(r=>m[k+r]*p[0]+m[k+r+1]*p[1]+m[k+r+2]*p[2]+m[k+r+3]))};
const shoulder=s=>jointAt(s,.106,.782,-.029),elbow=s=>jointAt(s,.162,.641,-.032);
const middle=name=>{const c=new V(),ids=skin.clip.array(name,Uint16Array);for(const i of ids)c.add(new V().fromArray(skin.points,3*i));return c.divideScalar(ids.length)};
const hand=s=>{const v=new V();skin.hold(skin.joints.findIndex(j=>j.name==='grip'+s),v,new THREE.Quaternion());return v};

// Lowest skin of the hips on one side, to show the gap to the bench.
const under=s=>{const c=middle(s>0?'hipsR':'hipsL'),p=skin.points,b=new V(0,9,0);for(let i=0;i<p.length;i+=3)if(p[i]*s>.03&&p[i]*s<.12&&Math.abs(p[i+2]-c.z+.03)<.07&&p[i+1]<b.y)b.set(p[i],p[i+1],p[i+2]);return b};
// Thin guide lines over the picture, so the difference shows on a small screen.
function guides(){
 const w=stage.clientWidth,h=stage.clientHeight,at=v=>{const p=v.clone().project(camera);return [((p.x+1)/2*w).toFixed(1),((1-p.y)/2*h).toFixed(1)]},line=(a,cls)=>`<polyline class="${cls}" points="${a.map(at).join(' ')}"/>`,dot=v=>{const [x,y]=at(v);return `<circle cx="${x}" cy="${y}" r="7"/>`};
 let out='';
 if(cue==='flare')for(const s of 'LR'){const a=shoulder(s),b=elbow(s);out+=line([a,a.clone().add(new V(0,0,.3))],'ref')+line([a,b],'now')+dot(b)}
 if(cue==='half')for(const s of 'LR'){const a=hand(s),x=(s==='L'?-1:1);out+=line([new V(x*.2,bottom.y,bottom.z),new V(x*.66,bottom.y,bottom.z)],'ref')+line([a,new V(a.x,bottom.y,bottom.z)],'now')+dot(a)}
 if(cue==='hips'){const s=camera.position.x>=0?1:-1,a=under(s);if(a.y-PAD>.02)out+=line([a,new V(a.x,PAD,a.z)],'now');out+=dot(a)}
 $('#guides').innerHTML=out
}
function go(from,center,height,width,now){
 const tall=Math.max(height,width/camera.aspect),to={t:new V(...center),d:new V(...from).normalize(),r:tall/(2*Math.tan(FOV*Math.PI/360))};
 if(calm||now){controls.target.copy(to.t);camera.position.copy(to.t).addScaledVector(to.d,to.r);glide=null;controls.update();dirty=true;return}
 const off=camera.position.clone().sub(controls.target);glide={a:{t:controls.target.clone(),d:off.clone().normalize(),r:off.length()},b:to,time:0}
}
const FRAME={flare:[[.1,.92,.36],[0,.6,-.28],1.3,1.3],half:[[.8,.3,.62],[0,.74,-.2],1.3,1.5],hips:[[1,.1,.1],[0,.68,-.12],1.2,1.72]};
let view=()=>FRAME[cue];
const frame=now=>{const f=view();go(f[0],f[1],f[2],f[3],now)};
function words(){
 const c=CUES[cue],[head,text]=wrong?c.bad:c.good;document.body.dataset.form=wrong?'wrong':'right';
 $('#chip').textContent=(wrong?'✕ ':'✓ ')+head;$('#text').textContent=text;$('#grade').textContent=c.grade;$('#why').textContent=c.why;
 $('#src').replaceChildren(...c.src.flatMap(([t,u],i)=>{const a=document.createElement('a');a.href=u;a.textContent=t;a.target='_blank';a.rel='noopener';return i?[' · ',a]:[a]}));
 for(const b of document.querySelectorAll('#form button'))b.setAttribute('aria-pressed',(b.dataset.v==='wrong')===wrong);
 for(const b of document.querySelectorAll('#cues button'))b.setAttribute('aria-pressed',b.dataset.v===cue)
}
function show(nextCue,nextWrong){
 const moved=nextCue!==cue;cue=nextCue;wrong=nextWrong;words();if(!skin)return;
 const to=wrong?cue:'good';
 if(calm){weights={[to]:1};fade=null}else fade={from:{...weights},to,time:0};
 if(moved){for(const b of document.querySelectorAll('#views button'))b.setAttribute('aria-pressed',false);view=()=>FRAME[cue];frame()}
 pose()
}
const setPlay=on=>{playing=on;$('#play').textContent=on?'Pause':'Play'};

function resize(first){const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;const old=camera.aspect;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);$('#guides').setAttribute('viewBox',`0 0 ${w} ${h}`);if(first===true||Math.abs(old-camera.aspect)>.02)frame(true);dirty=true}
let frames=0,since=0;
function tick(now){
 requestAnimationFrame(tick);const dt=Math.min(.08,last?(now-last)/1000:0);last=now;let stale=false;
 if(fade){fade.time+=dt;const t=ease(Math.min(1,fade.time/.55));weights={};for(const [k,v] of Object.entries(fade.from))weights[k]=v*(1-t);weights[fade.to]=(weights[fade.to]||0)+t;if(fade.time>=.55){weights={[fade.to]:1};fade=null}stale=true}
 if(playing){clock=(clock+dt*30*SPEED)%skin.frames;stale=true;$('#scrub').value=Math.round(clock/skin.frames*999);frames++;since+=dt;if(since>=2){$('#ran').textContent=`${Math.round(frames/since)} frames a second`;frames=since=0}}
 if(stale)pose();
 if(glide){glide.time+=dt;const {a,b}=glide,t=ease(Math.min(1,glide.time/.6)),d=a.d.clone().lerp(b.d,t).normalize();controls.target.lerpVectors(a.t,b.t,t);camera.position.copy(controls.target).addScaledVector(d,a.r+(b.r-a.r)*t);if(t===1)glide=null;dirty=true}
 controls.update();if(!dirty)return;dirty=false;renderer.render(scene,camera);guides()
}
async function start(){
 renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
 scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(FOV,1,.1,60);
 scene.add(new THREE.HemisphereLight(0xffffff,0xcfc3ba,1.5));for(const [c,i,...p] of [[0xfff4ea,2.3,-2.5,5,3],[0xffffff,.9,3,2,-3],[0xffffff,.6,2,1,3]]){const l=new THREE.DirectionalLight(c,i);l.position.set(...p);scene.add(l)}
 controls=new OrbitControls(camera,canvas);controls.enablePan=false;controls.minDistance=2;controls.maxDistance=14;controls.maxPolarAngle=1.62;controls.addEventListener('change',()=>dirty=true);controls.addEventListener('start',()=>glide=null);
 const lib=new Library('model'),clip=await lib.clip('press','male'),{rig,prop,propJoints,stationary}=clip.header;
 const [bones,bell,bench,map]=await Promise.all([lib.rig(rig),lib.equipment(prop),lib.equipment(stationary),new THREE.TextureLoader().loadAsync(lib.skin('male'))]);
 map.colorSpace=THREE.SRGBColorSpace;map.flipY=false;map.anisotropy=4;
 skin=new Skin(clip,bones);
 geometry=new THREE.BufferGeometry();const n=skin.weld.length;for(const [k,s] of [['position',3],['normal',3],['paint',2]])geometry.setAttribute(k,new THREE.BufferAttribute(new Float32Array(n*s),s));
 geometry.setAttribute('uv',new THREE.BufferAttribute(bones.array('uv',Uint16Array),2,true));geometry.setIndex(new THREE.BufferAttribute(skin.indices,1));
 const main=paintMuscles(skin,[.8,0,0]),help=paintMuscles(skin,[0,.8,.8]),paint=geometry.getAttribute('paint');skin.weld.forEach((id,i)=>paint.setXY(i,main[id],help[id]));
 const body=new THREE.Mesh(geometry,bodyMaterial(map));body.frustumCulled=false;scene.add(body,shadow());
 scene.add(mesh(bench));
 const one=mesh(bell);propJoints.forEach((name,i)=>{const o=i?one.clone():one;scene.add(o);props.push([skin.joints.findIndex(j=>j.name===name),o])});
 // Lowest point of the good form, for the depth line.
 let low=0;for(let f=0;f<skin.frames;f++){skin.pose(f,{good:1});const h=hand('R');if(!bottom||h.y<bottom.y){bottom=h;low=f}}
 if(calm)clock=low;
 new ResizeObserver(resize).observe(stage);resize(true);pose();setPlay(playing);$('#status').textContent='';document.body.classList.add('ready');requestAnimationFrame(tick)
}
$('#form').addEventListener('click',e=>{const b=e.target.closest('button');if(b)show(cue,b.dataset.v==='wrong')});
$('#cues').addEventListener('click',e=>{const b=e.target.closest('button');if(b)show(b.dataset.v,wrong)});
$('#views').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!skin)return;for(const o of e.currentTarget.children)o.setAttribute('aria-pressed',o===b);const f=VIEWS[b.dataset.v];view=()=>[f,[0,.68,-.12],1.6,b.dataset.v==='side'?1.85:1.35];frame()});
$('#play').addEventListener('click',()=>setPlay(!playing));
$('#scrub').addEventListener('input',e=>{if(!skin)return;setPlay(false);clock=e.target.value/1000*skin.frames;pose()});
canvas.addEventListener('keydown',e=>{const d={ArrowLeft:-.2,ArrowRight:.2}[e.key];if(!d||!skin)return;e.preventDefault();glide=null;camera.position.sub(controls.target).applyAxisAngle(new V(0,1,0),d).add(controls.target);dirty=true});
words();
start().catch(e=>{console.error(e);document.body.classList.add('failed');$('#status').textContent='The 3D view couldn’t load. Check your connection and reload the page.'});
window.BENCH={under,at(t,c=cue,w=wrong){setPlay(false);cue=c;wrong=w;words();fade=null;weights={[w?c:'good']:1};clock=t*skin.frames;view=()=>FRAME[cue];frame(true);pose()},get skin(){return skin},shoulder,elbow,hand,middle};
