// The women's body. Its look is the owner's own model sheet: the sheet's front, side and back drawings are laid on a 3D body (MakeHuman, CC0) that was shaped to the sheet's outline.
// Bone lengths follow the page's skeleton, so the lifts still reach their bars and pads. The build is a style choice, not measured data.
import {Vector3,Vector4,Quaternion,Matrix4,Euler,BufferGeometry,BufferAttribute,SkinnedMesh,Skeleton,MeshBasicMaterial,TextureLoader,SRGBColorSpace,NoColorSpace,NearestFilter,DoubleSide,Bone,Color} from 'three';
const V=(...a)=>new Vector3(...a),step=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const ARM=.010,HIP=.009,KNEE=.017; // shoulder and hip joints a little further out than the man's, as on the sheet
const part=n=>{const s=n[0]==='L'?'L':'R';return n==='Head'?'H':/^(Left|Right)(Hand|Finger|Thumb)/.test(n)?s+'H':/^(Left|Right)(Arm|ForeArm)/.test(n)?s+'A':/^(Left|Right)(UpLeg|Leg|Foot|Toe)/.test(n)?s+'L':'T'};

// Stand a figure on the page's joints. One move for each of its bones.
function mapper(J,sole,at){
 const M={};
 const ours=n=>n.replace(/Hand(Index|Middle|Ring|Pinky)(\d)/,'Fingers$2').replace(/HandThumb(\d)/,'Thumb$1');
 const S=(at('Head').y-at('LeftFoot').y)/(J.Head.h.y-J.LeftFoot.h.y);
 const marks=['LeftUpLeg','LeftArm','Head'].map(n=>[J[n].h.y,at(n).y,at(n).z-J[n].h.z*S]);
 const trunk=p=>{let i=p.y<marks[1][0]?0:1;const[a,b]=[marks[i],marks[i+1]],t=(p.y-a[0])/(b[0]-a[0]),u=Math.min(1,Math.max(0,t));
  const y=t<0?a[1]+(p.y-a[0])*S:t>1?b[1]+(p.y-b[0])*S:a[1]+(b[1]-a[1])*t;return V(p.x*S,y,p.z*S+a[2]+(b[2]-a[2])*u)};
 const limb=(a,b,A,Bb)=>{const d0=b.clone().sub(a),d1=Bb.clone().sub(A),k=d1.length()/d0.length(),q=new Quaternion().setFromUnitVectors(d0.normalize(),d1.normalize());return p=>{const r=p.clone().sub(a),t=r.dot(d0);return r.multiplyScalar(S).addScaledVector(d0,t*(k-S)).applyQuaternion(q).add(A)}};
 const frame=(x,y)=>{x=x.clone().normalize();const z=x.clone().cross(y).normalize();return new Matrix4().makeBasis(x,z.clone().cross(x),z)};
 for(const n in J)M[n]=trunk;
 M.Head=p=>p.clone().sub(J.Head.h).multiplyScalar(S).add(at('Head'));
 for(const s of['Left','Right']){const h=n=>J[s+n].h,a=n=>at(s+n);
  M[s+'Arm']=limb(h('Arm'),h('ForeArm'),a('Arm'),a('ForeArm'));M[s+'ForeArm']=limb(h('ForeArm'),h('Hand'),a('ForeArm'),a('Hand'));
  M[s+'UpLeg']=limb(h('UpLeg'),h('Leg'),a('UpLeg'),a('Leg'));M[s+'Leg']=limb(h('Leg'),h('Foot'),a('Leg'),a('Foot'));
  const fa=h('Foot'),ft=h('ToeBase'),A=a('Foot'),T=a('ToeBase'),yaw=new Quaternion().setFromUnitVectors(V(ft.x-fa.x,0,ft.z-fa.z).normalize(),V(T.x-A.x,0,T.z-A.z).normalize());
  M[s+'Foot']=M[s+'ToeBase']=p=>{const r=p.clone().sub(fa),y=r.y;r.y=0;r.multiplyScalar(S).applyQuaternion(yaw);return V(A.x+r.x,A.y+(y<0?y*(A.y-.002)/(fa.y-sole):y*S),A.z+r.z)};
  const Ha=a('Hand'),R=frame(a('Fingers1').sub(Ha),a('Thumb2').sub(Ha)).multiply(frame(h('HandMiddle1').clone().sub(h('Hand')),h('HandThumb2').clone().sub(h('Hand'))).transpose()),hand=p=>p.clone().sub(h('Hand')).multiplyScalar(S).applyMatrix4(R).add(Ha);M[s+'Hand']=hand;
  for(const f of['Index','Middle','Ring','Pinky','Thumb']){let o=hand(h('Hand'+f+'1'));for(const i of[1,2,3]){const n=s+'Hand'+f+i,w=ours(n),nx=i<3?at(ours(s+'Hand'+f+(i+1))).sub(at(w)):at(w).sub(at(ours(s+'Hand'+f+(i-1)))),j=J[n],end=i<3?h('Hand'+f+(i+1)):j.t,q=new Quaternion().setFromUnitVectors(end.clone().sub(j.h).normalize().applyMatrix4(R),nx.normalize()),o0=f==='Thumb'?at(w).clone():o.clone();M[n]=p=>p.clone().sub(j.h).multiplyScalar(S).applyMatrix4(R).applyQuaternion(q).add(o0);o=M[n](end)}}
 }
 return M;
}

// Each drawn muscle has a number in the picture her-id.png. These are its colours, one row for each number.
const FRAG=n=>`#include <map_fragment>
{
  int id=int(texture2D(uId,vMapUv).r*255.+.5)-1;vec3 c=diffuseColor.rgb;
  float l=dot(c,vec3(.2126,.7152,.0722)),red=smoothstep(.25,.7,(c.r-c.g)/max(c.r,1e-4)),dim=uCalm;vec4 t=vec4(0.);float g=0.;
  if(id>=0&&id<${n}&&!(vSide<0.&&uState[id].z>.5)){t=uTint[id];dim=uState[id].x;g=uState[id].y;}
  c=mix(c,min(vec3(pow(l,.55)*1.2),vec3(.85))*mix(vec3(1.,.93,.86),vec3(1.06,.7,.63),red),dim*.9);
  c=mix(c,t.rgb*min(.05+l*3.6,1.),t.a*mix(.25,1.,red))+t.rgb*g*red*l*2.;
  diffuseColor.rgb=c;
}`;

/** Puts her in place of the man's muscles. `rests(name)`: this muscle does nothing on her right side, in a one-arm lift. Returns one stand-in for each drawn muscle; the page colours those as it colours his. */
export async function makeWoman(root,B,rests=()=>false,pads=[]){
 const D=await(await fetch('model/fig/her.json')).json(),load=async(f,s)=>{const m=await new TextureLoader().loadAsync('model/fig/'+f);m.colorSpace=s;m.anisotropy=8;return m},[skin,ids,locks]=await Promise.all([load('her.webp',SRGBColorSpace),load('her-id.png',NoColorSpace),load('hair.webp',SRGBColorSpace)]);
 ids.magFilter=ids.minFilter=NearestFilter;ids.generateMipmaps=false;ids.anisotropy=1;ids.needsUpdate=true;
 root.updateMatrixWorld(true);const bones=Object.values(B),bind={},now={};
 // The pose the skin was attached in. The arms rest twisted away from it, so read it from the skin, not from the bones.
 root.traverse(n=>{if(!n.isSkinnedMesh)return;const S=n.skeleton,M=B.Hips.matrixWorld.clone().multiply(S.boneInverses[S.bones.indexOf(B.Hips)]);S.bones.forEach((b,i)=>bind[b.name]??=M.clone().multiply(S.boneInverses[i].clone().invert()))});
 for(const b of bones){const p=V().setFromMatrixPosition(bind[b.name]),r=part(b.name),g=Math.sign(p.x);if(r[1]==='A'||r[1]==='H')p.x+=g*ARM;if(r[1]==='L')p.x+=g*(/Leg$/.test(b.name)&&!/UpLeg/.test(b.name)?KNEE:HIP);
  now[b.name]=new Matrix4().makeRotationFromEuler(new Euler().setFromRotationMatrix(new Matrix4().extractRotation(bind[b.name]))).setPosition(p)}
 root.traverse(n=>{if(n.isMesh)n.visible=false});
 for(const b of bones)if(now[b.parent.name])b.position.setFromMatrixPosition(now[b.parent.name].clone().invert().multiply(now[b.name]));
 root.updateMatrixWorld(true);
 // ---- two readings of the same body: as it stands on the sheet, and with the arms as they were first posed, because the sheet turns the palms forward
 const at=n=>V().setFromMatrixPosition(now[n]),ours=n=>n.replace(/Hand(Index|Middle|Ring|Pinky)(\d)/,'Fingers$2').replace(/HandThumb(\d)/,'Thumb$1'),Js={},Jb={};
 for(const n in D.sheet){Js[n]={h:V(...D.sheet[n]),t:V(...D.sheet[n])};Jb[n]={h:V(...D.base[n].h),t:V(...D.base[n].t)}}
 const K=(at('Head').y-at('LeftFoot').y)/(Js.Head.h.y-Js.LeftFoot.h.y),Z=at('LeftUpLeg').z/K-2.4;for(const n in Js)if(B[n]&&!/Arm|Hand/.test(n)){const p=at(n);Js[n].h.x=p.x/K;Js[n].h.z=p.z/K-Z;if(/Toe/.test(n))Js[n].h.y=Js[n.replace('ToeBase','Foot')].h.y+(p.y-at(n.replace('ToeBase','Foot')).y)/K}
 const soleS=Math.min(...D.P.filter((_,i)=>i%3===1)),sheet=mapper(Js,soleS,at),arms=mapper(Jb,D.sole,at);
 // four more bones in each forearm, so the turn of the palm is shared along it instead of wringing the wrist
 const turn={},extra={};for(const s of['Left','Right']){const t=[1,2,3,4].map(i=>{const b=new Bone();b.name=s+'ForeTwist'+i;B[s+'ForeArm'].add(b);extra[b.name]=b;now[b.name]=now[s+'ForeArm'];return b});turn[s]={t,d:at(s+'Hand').sub(at(s+'ForeArm')).normalize(),f:new Quaternion().setFromRotationMatrix(now[s+'ForeArm']),h:new Quaternion().setFromRotationMatrix(now[s+'Hand'])}}
 const names=D.bones.map(ours),list=[...new Set(names)].filter(n=>B[n]).concat(Object.keys(extra)),miss=names.filter(n=>!B[n]);if(miss.length)console.warn('no bone for',miss.join());
 const n=D.P.length/3,pos=new Float32Array(n*3),sk=new Uint16Array(n*4),sw=new Float32Array(n*4),a=V(),b=V(),o=V(),a1=V(),v1=V();
 for(let i=0;i<n;i++){a.fromArray(D.P,i*3);const q=D.A[i];if(q)b.fromArray(q);o.set(0,0,0);let s=0;for(let k=0;k<4;k++){const w=D.W[i*4+k],r=D.bones[D.J[i*4+k]];if(!w)continue;sk[i*4+k]=Math.max(0,list.indexOf(ours(r)));sw[i*4+k]=w;o.addScaledVector(q&&/Arm|Hand/.test(r)?arms[r](b):sheet[r](a),w);s+=w;if(/ForeArm/.test(r)&&q&&!D.W[i*4+3]){const z=r.slice(0,-7),e=Jb[z+'ForeArm'].h,l=v1.copy(Jb[z+'Hand'].h).sub(e),x=Math.min(1,Math.max(0,a1.copy(b).sub(e).dot(l)/l.lengthSq()));const c=Math.min(3,Math.floor(x*4)),f=x*4-c;if(c)sk[i*4+k]=list.indexOf(z+'ForeTwist'+c);sw[i*4+k]=w*(1-f);sk[i*4+3]=list.indexOf(z+'ForeTwist'+(c+1));sw[i*4+3]=w*f}}o.divideScalar(s).toArray(pos,i*3)}
 const make=(name,pos,uv,I,sk,sw,mat,bones,inv)=>{const G=new BufferGeometry();G.setAttribute('position',new BufferAttribute(pos,3));G.setAttribute('uv',new BufferAttribute(new Float32Array(uv),2));G.setAttribute('skinIndex',new BufferAttribute(sk,4));G.setAttribute('skinWeight',new BufferAttribute(sw,4));G.setIndex(I);G.computeVertexNormals();
  const m=new SkinnedMesh(G,mat);m.name=name;m.frustumCulled=false;m.bind(new Skeleton(bones,inv),new Matrix4());root.add(m);return m};
 // ---- the body
 const N=D.keys.length,tint=D.keys.map(()=>new Vector4()),state=D.keys.map(k=>new Vector4(0,0,rests(k)?1:0)),u={uId:{value:ids},uTint:{value:tint},uState:{value:state},uCalm:calm},decl=`#include <common>\nuniform sampler2D uId;uniform vec4 uTint[${N}];uniform vec4 uState[${N}];uniform float uCalm;varying float vSide;`,sided=q=>{q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying float vSide;').replace('#include <begin_vertex>','#include <begin_vertex>\nvSide=position.x;')};
 const mat=new MeshBasicMaterial({map:skin,toneMapped:false});mat.onBeforeCompile=q=>{sided(q);Object.assign(q.uniforms,u);q.fragmentShader=q.fragmentShader.replace('#include <common>',decl).replace('#include <map_fragment>',FRAG(N))};
 const body=make('her',pos,D.U,D.I,sk,sw,mat,list.map(k=>B[k]||extra[k]),list.map(k=>now[k].clone().invert()));body.castShadow=true;
 const pick=new MeshBasicMaterial({map:skin,toneMapped:false});pick.onBeforeCompile=q=>{sided(q);Object.assign(q.uniforms,u);q.fragmentShader=q.fragmentShader.replace('#include <common>',decl).replace('#include <map_fragment>','diffuseColor=vec4(0.,0.,texture2D(uId,vMapUv).r,1.);')};body.userData.pick=pick;
 // ---- her hair: a shell on the head and a tail on two bones of its own
 const h=D.hair,hn=h.B.length,hp=new Float32Array(hn*3),hs=new Uint16Array(hn*4),hw=new Float32Array(hn*4);let lo=V(9,9,9),hi=V(-9,-9,-9);
 for(let i=0;i<hn;i++){sheet.Head(a.fromArray(h.P,i*3)).toArray(hp,i*3);if(i<h.shell&&h.P[i*3+1]>-206){o.fromArray(hp,i*3);lo.min(o);hi.max(o)}const x=Math.min(1,h.B[i]),y=Math.max(0,h.B[i]-1);hs[i*4+1]=1;hs[i*4+2]=2;hw[i*4]=1-x;hw[i*4+1]=x-y;hw[i*4+2]=y}
 const c=lo.clone().add(hi).multiplyScalar(.5),R=hi.clone().sub(lo).multiplyScalar(.5),tie=sheet.Head(V(0,-158,-12)),mid=sheet.Head(V(0,-188,-32)),end=sheet.Head(V(0,-245,-33)),tail=new Bone(),tip=new Bone(),Hi=now.Head.clone().invert();tail.name='Ponytail';tip.name='PonytailTip';
 tail.position.copy(tie).applyMatrix4(Hi);B.Head.add(tail);const rest=now.Head.clone().multiply(new Matrix4().makeTranslation(tail.position));tip.position.copy(mid).applyMatrix4(rest.clone().invert());tail.add(tip);const rest2=rest.clone().multiply(new Matrix4().makeTranslation(tip.position));
 const lies=new MeshBasicMaterial({map:locks,alphaTest:.5,side:DoubleSide,toneMapped:false});lies.onBeforeCompile=q=>{q.vertexShader=q.vertexShader.replace('#include <skinning_vertex>','#include <skinning_vertex>\nvec4 wp=modelMatrix*vec4(transformed,1.);if(wp.y<.03){wp.y=.03+(wp.y-.03)*.15;transformed=(inverse(modelMatrix)*wp).xyz;}')}; // hair on the floor spreads out on it
 const hair=make('hair',hp,h.U,h.I,hs,hw,lies,[B.Head,tail,tip],[Hi,rest.clone().invert(),rest2.clone().invert()]);hair.castShadow=true;
 hair.userData.pick=new MeshBasicMaterial({map:locks,color:new Color(0,0,0),alphaTest:.5,side:DoubleSide,toneMapped:false});
 // the tail hangs straight down, but never through her head
 const Wf=new Quaternion(),Wh=new Quaternion(),forearms=()=>{for(const s in turn){const{t,d,f,h}=turn[s];B[s+'ForeArm'].getWorldQuaternion(Wf).multiply(Q.copy(f).invert());B[s+'Hand'].getWorldQuaternion(Wh).multiply(Q.copy(h).invert());Wh.premultiply(Wf.invert());let x=2*Math.atan2(Wh.x*d.x+Wh.y*d.y+Wh.z*d.z,Wh.w);if(x>Math.PI)x-=2*Math.PI;if(x<-Math.PI)x+=2*Math.PI;t.forEach((b,i)=>{b.quaternion.copy(f).invert().multiply(Q.setFromAxisAngle(d,x*(i+1)/4)).multiply(f);b.updateMatrixWorld(true)})}};
 const low=V(0,-1,0),g=V(),ax=V(),Q=new Quaternion(),Rq=new Quaternion().setFromRotationMatrix(now.Head),Ri=Rq.clone().invert(),q1=new Quaternion(),q2=new Quaternion(),down=V(),aside=tie.clone().sub(c).setX(0).normalize(),beside=aside.clone().add(V(1.6,0,0)), // on her back it goes to one side, so she stays as large in the picture
  line=[.25,.5,.75,1].map(t=>mid.clone().lerp(end,t-.0).sub(tie)).concat(mid.clone().sub(tie));
 const inside=q=>line.some(p=>{a.copy(p).applyQuaternion(q).add(tie).sub(c);return (a.x/R.x)**2+(a.y/R.y)**2+(a.z/R.z)**2<1.12});
 // the same for the floor, and for the pads she leans on: [width, height, depth, y, z, tilt]
 const padded=(q,from)=>line.slice(from).some(p=>{a.copy(p).applyQuaternion(q).add(tie).applyMatrix4(Hm);return a.y<.03||pads.some(([w,h,t,y,z,r])=>{const c=Math.cos(r||0),s=Math.sin(r||0),v=a.y-y,u=a.z-z;return Math.abs(a.x)<w/2+.02&&Math.abs(v*c+u*s)<h/2+.035&&Math.abs(u*c-v*s)<t/2+.035})}),Hm=new Matrix4();
 const was=new Quaternion(),was2=new Quaternion(),soft=(q,o)=>q.copy(o.rotateTowards(q,.1));
 hang=(flat,playing)=>{was.copy(tail.quaternion);was2.copy(tip.quaternion);Hm.copy(B.Head.matrixWorld).multiply(Hi);B.Head.getWorldQuaternion(Q);down.set(0,-1,0).applyQuaternion(Q.invert()).applyQuaternion(Rq);if(flat)down.set(0,1,-.12).normalize(); // on a bench it lies on the pad, past the top of her head
  g.copy(down);q1.setFromUnitVectors(low,g);ax.crossVectors(g,!flat&&padded(q1,0)?beside:aside);if(ax.length()<.2)ax.set(1,0,0);ax.normalize();for(let k=0;k<90&&(inside(q1)||!flat&&padded(q1,0));k++){g.applyAxisAngle(ax,Math.PI/90);q1.setFromUnitVectors(low,g)}
  tail.quaternion.copy(Ri).multiply(q1).multiply(Rq);ax.copy(g);q2.setFromUnitVectors(low,g.lerp(down,.35).normalize());if(!flat&&padded(q2,1))q2.setFromUnitVectors(low,ax);tip.quaternion.copy(Ri).multiply(q1.invert()).multiply(q2).multiply(Rq);if(playing){soft(tail.quaternion,was);soft(tip.quaternion,was2)} // when her head tips over, the tail swings across instead of jumping
  tail.updateMatrixWorld(true);forearms()};
 // for the Body tab she stands exactly as drawn: every bone as it was bound, every point where the sheet has it
 stand=()=>{for(const k of bones)new Matrix4().copy(now[k.parent.name]||k.parent.matrixWorld).invert().multiply(now[k.name]).decompose(k.position,k.quaternion,a);root.updateMatrixWorld(true);
  const G=body.geometry,p=G.attributes.position,foot=at('LeftFoot').y;for(let i=0;i<n;i++)p.setXYZ(i,D.P[i*3]*K,foot+(D.P[i*3+1]-Js.LeftFoot.h.y)*K,(D.P[i*3+2]+Z)*K);p.needsUpdate=true;G.computeVertexNormals();hang()};
 // ---- stand-ins
 return D.keys.map((id,i)=>({id,base:id,mesh:{material:{userData:{u:{uTint:{value:tint[i]},uHatch:{value:new Vector4()},uTendon:{value:0},uRim:{value:new Vector4()},uDim:{get value(){return state[i].x},set value(x){state[i].x=x}},uGlow:{value:{set:x=>{state[i].y=x}}}}}}}}));
}
// How far everything that is not a marked muscle fades, so that only worked muscles stand out in a lift.
export const calm={value:0};
// Call after every pose.
export let hang=()=>{};
export let stand=()=>{};
