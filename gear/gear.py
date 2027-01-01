"""Studio renders of the gym gear for Kairos. Run: python gear.py <out dir> <size> <samples> [names...]  (needs the bpy package)"""
import bpy,sys,math,os
from math import pi,sin,cos,radians as rad
from mathutils import Vector
OUT,SIZE,SPP=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);NAMES=sys.argv[4:]
FONT=os.environ.get('FONT')
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    global MAT;MAT={}
def lin(h):
    h=h.lstrip('#');c=[int(h[i:i+2],16)/255 for i in(0,2,4)]
    return tuple(x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4 for x in c)+(1,)
def mat(name,col,rough=.5,metal=0,bump=0,scale=60,coat=0,kind='noise',col2=None,aniso=0,vec=(1,1,1)):
    if name in MAT:return MAT[name]
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF']
    b.inputs['Base Color'].default_value=lin(col);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal;b.inputs['Coat Weight'].default_value=coat;b.inputs['Anisotropic'].default_value=aniso
    if bump or col2:
        tc=n.new('ShaderNodeTexCoord');mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=vec;l.new(tc.outputs['Object'],mp.inputs['Vector'])
        t=n.new('ShaderNodeTexVoronoi' if kind=='leather' else 'ShaderNodeTexNoise');t.inputs['Scale'].default_value=scale;l.new(mp.outputs['Vector'],t.inputs['Vector'])
        if kind!='leather':t.inputs['Detail'].default_value=5
        o=t.outputs['Distance'] if kind=='leather' else t.outputs[0]
        if bump:
            bp=n.new('ShaderNodeBump');bp.inputs['Strength'].default_value=bump;bp.inputs['Distance'].default_value=.01;l.new(o,bp.inputs['Height']);l.new(bp.outputs['Normal'],b.inputs['Normal'])
        if col2:
            r=n.new('ShaderNodeValToRGB');r.color_ramp.elements[0].color=lin(col);r.color_ramp.elements[1].color=lin(col2);r.color_ramp.elements[0].position=.35;r.color_ramp.elements[1].position=.68;l.new(o,r.inputs['Fac']);l.new(r.outputs['Color'],b.inputs['Base Color'])
    MAT[name]=m;return m
iron=lambda:mat('iron','#1b181a',.52,.25,.35,140)
steel=lambda:mat('steel','#b9b4ad',.24,1)
brushed=lambda:mat('brushed','#a8a29a',.34,1,.05,40,vec=(1,1,30))
rubber=lambda:mat('rubber','#171416',.62,0,.25,220)
hot=lambda:mat('hot','#d9492a',.45)
bone=lambda:mat('bone','#e9dfcd',.5)
wine=lambda:mat('wine','#571f30',.55,0,.5,70,kind='leather')
leather=lambda:mat('leather','#1d181a',.5,0,.6,70,kind='leather')
ply=lambda:mat('ply','#c79f6c',.55,0,.08,3.2,col2='#dcbb8a',vec=(1,9,9))
plyend=lambda:mat('plyend','#8a6338',.65,0,.05,1.2,col2='#dcbb8a',vec=(.3,.3,16))
beech=lambda:mat('beech','#b98a54',.4,0,.06,4,col2='#d9b17c',coat=.35,vec=(1,1,5))
strap=lambda:mat('strap','#1c1719',.8,0,.6,90,vec=(1,1,2.5))
def add(o,m=None,smooth=True):
    if m:o.data.materials.clear();o.data.materials.append(m)
    if smooth and o.type=='MESH':
        for p in o.data.polygons:p.use_smooth=True
    return o
def cur():return bpy.context.object
def bev(o,w=.03,s=4):
    b=o.modifiers.new('b','BEVEL');b.width=w;b.segments=s;b.limit_method='ANGLE';b.angle_limit=rad(35);b.harden_normals=True;return o
def lathe(prof,m,seg=160):
    """profile [(r,z)] spun round Z"""
    v=[];f=[];n=len(prof)
    for i in range(seg):
        a=2*pi*i/seg
        for r,z in prof:v.append((r*cos(a),r*sin(a),z))
    for i in range(seg):
        for j in range(n-1):
            a=i*n+j;b=((i+1)%seg)*n+j;f.append((a,b,b+1,a+1))
    me=bpy.data.meshes.new('l');me.from_pydata(v,[],f);me.validate();o=bpy.data.objects.new('l',me);bpy.context.collection.objects.link(o);add(o,m)
    bpy.context.view_layer.objects.active=o
    b=o.modifiers.new('b','BEVEL');b.width=.012;b.segments=3;b.limit_method='ANGLE';b.angle_limit=rad(25);return o
def tube(pts,r,m,cyc=False,res=24,kind='NURBS'):
    c=bpy.data.curves.new('c','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=8;c.resolution_u=res;s=c.splines.new(kind);s.points.add(len(pts)-1)
    for p,q in zip(s.points,pts):p.co=(*q,1)
    s.use_cyclic_u=cyc
    if kind=='NURBS':s.order_u=4;s.use_endpoint_u=not cyc
    o=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(o);c.materials.append(m);return o
def cyl(r,h,loc,rot,m,v=96):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,location=loc,rotation=rot,vertices=v);return bev(add(cur(),m),min(.03,h/5))
def text(s,size,m,ext=.012):
    c=bpy.data.curves.new('t','FONT');c.body=s;c.size=size;c.extrude=ext;c.bevel_depth=min(.003,size*.006) if size>.25 else 0;c.align_x='CENTER';c.align_y='CENTER'
    if FONT:c.font=bpy.data.fonts.load(FONT,check_existing=True)
    o=bpy.data.objects.new('t',c);bpy.context.collection.objects.link(o);c.materials.append(m);return o
def group(fn,loc=(0,0,0),rot=(0,0,0),s=1):
    old=set(bpy.data.objects);fn();new=[o for o in bpy.data.objects if o not in old]
    e=bpy.data.objects.new('g',None);bpy.context.collection.objects.link(e)
    for o in new:
        if not o.parent:o.parent=e
    e.location=loc;e.rotation_euler=rot;e.scale=(s,)*3;return e
# ---------- the gear. Everything stands on z=0, about 2 tall, facing -Y ----------
def kettlebell():
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.82,segments=96,ring_count=64,location=(0,0,.74));o=cur()
    for v in o.data.vertices:
        if v.co.z<-.72:v.co.z=-.72
    pts=[(-.36,0,1.1),(-.5,0,1.35),(-.6,0,1.62),(-.56,0,1.88),(-.36,0,2.02),(0,0,2.05),(.36,0,2.02),(.56,0,1.88),(.6,0,1.62),(.5,0,1.35),(.36,0,1.1)]
    h=tube(pts,.135,iron());bpy.ops.object.select_all(action='DESELECT');h.select_set(True);bpy.context.view_layer.objects.active=h;bpy.ops.object.convert(target='MESH')
    o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.join()
    r=o.modifiers.new('r','REMESH');r.mode='VOXEL';r.voxel_size=.017;s=o.modifiers.new('s','CORRECTIVE_SMOOTH');s.iterations=14;s.use_only_smooth=True;r.use_smooth_shade=True;add(o,iron())
    for x in(-1,1):
        b=tube([(x*.545,0,1.45),(x*.575,0,1.53)],.142,hot(),kind='POLY')
    t=text('K',.5,brushed(),.012);t.location=(0,-.818,.78);t.rotation_euler=(rad(90),0,0)
def plate():
    o=lathe([(.14,-.17),(.3,-.17),(.34,-.11),(.72,-.11),(.78,-.19),(.97,-.19),(1,-.16),(1,.16),(.97,.19),(.78,.19),(.72,.11),(.34,.11),(.3,.17),(.14,.17),(.14,-.17)],rubber())
    h=lathe([(.12,-.185),(.27,-.185),(.27,-.16),(.27,.16),(.27,.185),(.12,.185),(.12,-.185)],steel())
    r=lathe([(.795,.187),(.82,.196),(.845,.187)],hot())
    L=[o,h,r]
    def arc(s,mid,rr,sz,flip=False):
        n=len(s);st=sz*.62/rr
        for i,ch in enumerate(s):
            a=mid+((n-1)/2-i)*st*(-1 if flip else 1);t=text(ch,sz,bone(),.006);t.location=(rr*cos(a),rr*sin(a),.112);t.rotation_euler=(0,0,a+(pi/2 if flip else -pi/2));L.append(t)
    arc('KAIROS',pi/2,.53,.24);arc('20 KG',-pi/2,.53,.2,True)
    e=bpy.data.objects.new('e',None);bpy.context.collection.objects.link(e)
    for q in L:q.parent=e
    e.rotation_euler=(rad(90),0,0);e.location=(0,0,1)
def box():
    bpy.ops.mesh.primitive_cube_add(size=1,location=(0,0,.75));o=cur();o.scale=(1.5,1.5,1.5);bpy.ops.object.transform_apply(scale=True);add(o,ply(),False)
    def slot(loc,rot):
        bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=rot);c=cur();c.scale=(.46,.5,.15);bpy.ops.object.transform_apply(scale=True);b=c.modifiers.new('b','BEVEL');b.width=.073;b.segments=10;b.limit_method='NONE';b.affect='EDGES'
        c.hide_render=True;c.display_type='WIRE';m=o.modifiers.new('x','BOOLEAN');m.object=c;m.operation='DIFFERENCE';m.solver='EXACT'
    bpy.ops.mesh.primitive_cube_add(size=1.42,location=(0,0,.75));inn=cur();inn.hide_render=True;m=o.modifiers.new('in','BOOLEAN');m.object=inn;m.solver='EXACT'
    slot((0,-.75,1.08),(0,0,0));slot((.75,0,1.08),(0,0,rad(90)))
    b=o.modifiers.new('b','BEVEL');b.width=.016;b.segments=3;b.limit_method='ANGLE';b.angle_limit=rad(60)
    # finger joints on the front corner: end grain strips
    for k in range(5):
        z=.15+k*.3
        for x in(-1,1):
            bpy.ops.mesh.primitive_cube_add(size=1,location=(x*.713,-.751,z));q=cur();q.scale=(.075,.006,.15);add(q,plyend(),False)
        bpy.ops.mesh.primitive_cube_add(size=1,location=(.751,-.713,z+.15 if k<4 else 1.42));q=cur();q.scale=(.006,.075,.15 if k<4 else .1);add(q,plyend(),False)
    for x in(-.55,.55):
        for z in(.12,1.38):cyl(.028,.012,(x,-.755,z),(rad(90),0,0),steel(),24)
    t=text('KAIROS',.2,mat('ink','#2a1a16',.7),.001);t.location=(0,-.754,.5);t.rotation_euler=(rad(90),0,0)
def ball():
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.95,segments=192,ring_count=128,location=(0,0,.95));o=cur();add(o,leather());o.data.materials.append(wine())
    me=o.data
    for v in me.vertices:
        n=v.co.normalized();d=0
        for w in(.34,-.34):d=max(d,math.exp(-((n.z-w)/.014)**2))
        if abs(n.z)>.34:
            a=math.atan2(n.y,n.x);k=abs(((a/(pi/4))+.5)%1-.5)*(pi/4)*math.sqrt(max(0,1-n.z*n.z));d=max(d,math.exp(-(k/.014)**2))
        v.co=n*(.95-.022*d)
    for p in me.polygons:
        if abs(p.center.z)<.325:p.material_index=1
    st=mat('stitch','#cbb89a',.7)
    for w in(.385,-.385,.3,-.3):
        r=.952*math.sqrt(1-w*w);z=w*.952
        for i in range(84):
            a=2*pi*i/84;tube([(r*cos(a),r*sin(a),.95+z),(r*cos(a+.042),r*sin(a+.042),.95+z)],.0065,st,kind='POLY')
    t=text('K',.44,bone(),.004);t.location=(0,-.955,.95);t.rotation_euler=(rad(90),0,0)
    o.rotation_euler=(0,0,rad(22.5))
def rope():
    p=[]
    for i in range(0,150):
        a=i*.157+2.6;r=.74+.055*sin(i*.31)+.03*sin(i*.11);p.append((r*cos(a),r*sin(a)*.98,.05+.05*(1+sin(i*.17))+i*.0006))
    A=(-.34,-1.02,.09);B=(.36,-1.08,.09)
    p=[A,(-.5,-.86,.1)]+p+[(.72,-.62,.16),(.55,-.86,.12),B]
    tube(p,.026,mat('cable','#c8452a',.35,0,coat=.5))
    def h(e,d):
        d=Vector(d).normalized();e=Vector(e);q=d.to_track_quat('Z','Y').to_euler()
        def part(r,l,off,m):return cyl(r,l,e+d*(off+l/2),q,m,48)
        part(.055,.08,-.04,steel());part(.085,.62,.05,rubber());part(.088,.05,.14,brushed());part(.09,.06,.66,brushed())
    h(A,(-.1,-1,.0));h(B,(.42,-1,.0))
def wheel():
    dark=mat('dark','#1a1719',.4,.4);cyl(1.0,.34,(0,.2,1.02),(rad(90),0,0),dark,160)
    def ring(r,t,y,m):
        bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=t,major_segments=160,minor_segments=16,location=(0,y,1.02),rotation=(rad(90),0,0));add(cur(),m)
    ring(1.0,.05,.02,rubber())
    for i in range(36):
        a=2*pi*i/36;bpy.ops.mesh.primitive_cube_add(size=1,location=(.6*cos(a),.03,1.02+.6*sin(a)));q=cur();q.rotation_euler=(0,-a,0);q.scale=(.6,.012,.085);q.rotation_euler=(0,-a,0);q.rotation_mode='XYZ';add(q,brushed(),False)
        from mathutils import Matrix
        q.matrix_world=Matrix.Translation((.6*cos(a),.04,1.02+.6*sin(a)))@Matrix.Rotation(-a,4,'Y')@Matrix.Rotation(rad(42),4,'X')@Matrix.Diagonal((.62,.014,.1,1))
    for i in range(13):ring(.34+i*.05,.0085,-.07-.02*sin(pi*i/12),steel())
    for i in range(10):
        a=2*pi*i/10+.1;tube([(.24*cos(a),-.08,1.02+.24*sin(a)),(.95*cos(a),-.06,1.02+.95*sin(a))],.014,steel(),kind='POLY')
    cyl(.27,.1,(0,-.1,1.02),(rad(90),0,0),dark);ring(.2,.014,-.155,hot());cyl(.085,.05,(0,-.16,1.02),(rad(90),0,0),steel())
def rings():
    def one(x,y,z,a):
        bpy.ops.mesh.primitive_torus_add(major_radius=.5,minor_radius=.072,major_segments=160,minor_segments=32,location=(x,y,z),rotation=(rad(90),0,rad(a)));add(cur(),beech())
        bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z+.5+1.2));q=cur();q.scale=(.17,.022,2.4);bpy.ops.object.transform_apply(scale=True);bev(add(q,strap(),False),.008);q.rotation_euler=(0,0,rad(a))
        bpy.ops.mesh.primitive_torus_add(major_radius=.098,minor_radius=.016,major_segments=48,minor_segments=12,location=(x,y,z+.5),rotation=(0,rad(90),rad(a)));t=cur();t.scale=(1,1,8);add(t,strap())
        for k in(0,.1):
            bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y-.02,z+.86+k));q=cur();q.scale=(.24,.05,.045);bpy.ops.object.transform_apply(scale=True);bev(add(q,steel(),False),.014);q.rotation_euler=(0,0,rad(a))
    one(-.5,-.1,.95,-14);one(.58,.35,1.2,20)
def dumbbell():
    from mathutils import Matrix
    for x in(-1,1):
        bpy.ops.mesh.primitive_cylinder_add(radius=.5,depth=.56,vertices=6,location=(x*.78,0,.433),rotation=(rad(90),0,rad(90)));o=cur();bpy.ops.object.transform_apply(rotation=True);bev(add(o,rubber()),.07,6)
        o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons))
        cyl(.3,.02,(x*1.062,0,.433),(0,rad(90),0),brushed());t=text('K',.34,rubber(),.006);t.location=(x*1.075,0,.433);t.rotation_euler=(rad(90),0,rad(90)*x);cyl(.16,.05,(x*.48,0,.433),(0,rad(90),0),steel())
    k=mat('knurl','#aaa49c',.3,1);n=k.node_tree
    if not any(z.type=='TEX_CHECKER' for z in n.nodes):
        tc=n.nodes.new('ShaderNodeTexCoord');mp=n.nodes.new('ShaderNodeMapping');mp.inputs['Rotation'].default_value=(rad(45),rad(45),rad(45));c=n.nodes.new('ShaderNodeTexChecker');c.inputs['Scale'].default_value=46;b=n.nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=.7;b.inputs['Distance'].default_value=.01
        n.links.new(tc.outputs['Object'],mp.inputs[0]);n.links.new(mp.outputs[0],c.inputs[0]);n.links.new(c.outputs['Fac'],b.inputs['Height']);n.links.new(b.outputs[0],n.nodes['Principled BSDF'].inputs['Normal'])
    cyl(.105,1,(0,0,.433),(0,rad(90),0),k)
def watch():
    e=[]
    a=lathe([(0,-.14),(.86,-.14),(.95,-.09),(.97,0),(.95,.1),(.88,.15),(.83,.15),(.82,.09),(0,.09)],steel());f=lathe([(0,.095),(.82,.095),(.82,.09)],bone());e+=[a,f]
    ik=mat('ink2','#231318',.5)
    for i in range(60):
        q=i%5==0;an=2*pi*i/60;bpy.ops.mesh.primitive_cube_add(size=1,location=(.735*sin(an),.735*cos(an),.1));o=cur();o.scale=(.022 if q else .009,.1 if q else .05,.008);o.rotation_euler=(0,0,-an);add(o,ik,False);e.append(o)
    for i,s in enumerate(['60','10','20','30','40','50']):
        an=2*pi*i/6;t=text(s,.17,ik,.002);t.location=(.56*sin(an),.56*cos(an),.1);e.append(t)
    an=2*pi*20/60
    bpy.ops.mesh.primitive_cube_add(size=1,location=(.27*sin(an),.27*cos(an),.122));o=cur();o.scale=(.022,.8,.012);o.rotation_euler=(0,0,-an);add(o,hot(),False);e.append(o);e.append(cyl(.06,.05,(0,0,.12),(0,0,0),hot()))
    e.append(cyl(.1,.2,(0,1.05,0),(rad(90),0,0),steel()));e.append(cyl(.17,.2,(0,1.22,0),(rad(90),0,0),rubber()));e.append(cyl(.09,.14,(.74,.78,0),(rad(90),0,rad(-43)),steel()))
    g=bpy.data.objects.new('e',None);bpy.context.collection.objects.link(g)
    for o in e:o.parent=g
    g.rotation_euler=(rad(80),0,0);g.location=(0,0,.96)
def mat_roll():
    p=[];n=420;T=2*pi*6.2
    for i in range(n):
        a=T*i/n;r=.1+.118*a/(2*pi);p.append((r*cos(a),r*sin(a)))
    th=.088;v=[];f=[]
    for i,(x,y) in enumerate(p):
        l=math.hypot(x,y);nx,ny=x/l,y/l
        for (px,py) in((x,y),(x+nx*th,y+ny*th)):
            for z in(-.62,.62):v.append((px,z,py))
    for i in range(n-1):
        a=i*4;b=a+4;f+=[(a,a+1,b+1,b),(a+2,b+2,b+3,a+3),(a,b,b+2,a+2),(a+1,a+3,b+3,b+1)]
    f+=[(0,2,3,1),((n-1)*4,(n-1)*4+1,(n-1)*4+3,(n-1)*4+2)]
    me=bpy.data.meshes.new('m');me.from_pydata(v,[],f);o=bpy.data.objects.new('m',me);bpy.context.collection.objects.link(o);o.location=(0,0,.9);add(o,mat('mat','#5e2235',.75,0,.5,120),True)
    b=o.modifiers.new('b','BEVEL');b.width=.016;b.segments=3;b.limit_method='ANGLE';b.angle_limit=rad(50)
    bpy.context.view_layer.objects.active=o
    last=[q for q in range(n) if q>=n-1-n/6.2];P=[(p[q][0]*(1+(th+.006)/math.hypot(*p[q])),p[q][1]*(1+(th+.006)/math.hypot(*p[q]))) for q in last]
    for y in(-.3,.3):
        v=[(x*(1+k),y+d,.9+z*(1+k)) for x,z in P for k,d in((0,-.05),(0,.05),(.018,-.05),(.018,.05))];m2=len(P);f=[]
        for q in range(m2):
            a=q*4;b=((q+1)%m2)*4;f+=[(a+2,a+3,b+3,b+2),(a,a+2,b+2,b),(a+1,b+1,b+3,a+3)]
        me=bpy.data.meshes.new('s');me.from_pydata(v,[],f);q=bpy.data.objects.new('s',me);bpy.context.collection.objects.link(q);add(q,strap(),False)
def swingbox():group(box,(.55,.75,0),(0,0,rad(-32)),1.05);group(kettlebell,(-.55,-.55,0),(0,0,rad(14)),.82)
def run():group(rings,(.42,.9,.35),(0,0,0),.95);group(kettlebell,(-.35,-.4,0),(0,0,rad(12)),.9)
def rowsnatch():group(wheel,(.3,.7,0),(0,0,rad(-20)),1.05);group(dumbbell,(-.35,-.75,0),(0,0,rad(28)),.72)
def ropeball():group(ball,(.3,.6,0),(0,0,rad(12)),.95);group(rope,(-.45,-.65,0),(0,0,rad(20)),.72)
def boxball():group(box,(.35,.6,0),(0,0,rad(-30)),1);group(ball,(-.7,-.55,0),(0,0,rad(12)),.62)
def minute():group(watch,(.45,.5,0),(0,0,rad(-16)),1.05);group(kettlebell,(-.55,-.45,0),(0,0,rad(14)),.7)
# name: (builder, turn, camera height, aim height, frame width)
S={'plate':(plate,-24,1.5,.98,2.5),'kettlebell':(kettlebell,16,1.6,1.02,2.65),'box':(box,-32,2.9,.72,2.75),'ball':(ball,12,1.9,.93,2.45),'rope':(rope,18,4.6,-.02,3.15),'wheel':(wheel,-24,1.6,1.02,2.6),'rings':(rings,0,1.3,1.55,2.95),'dumbbell':(dumbbell,32,2.6,.42,2.65),'watch':(watch,-20,1.8,1.06,2.75),'mat':(mat_roll,-32,2.2,.86,2.5),
 'swingbox':(swingbox,0,2.4,.85,3.5),'run':(run,0,1.7,1.32,3.15),'rowsnatch':(rowsnatch,0,2.2,.9,3.3),'ropeball':(ropeball,0,3.1,.68,3.35),'boxball':(boxball,0,2.5,.78,3.15),'minute':(minute,0,1.9,1.0,3.25)}
def light(loc,aim,size,power,col=(1,1,1),sy=None):
    d=bpy.data.lights.new('a','AREA');d.energy=power;d.size=size;d.color=col
    if sy:d.shape='RECTANGLE';d.size_y=sy
    o=bpy.data.objects.new('a',d);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(aim)-Vector(loc)).to_track_quat('-Z','Y').to_euler();o.visible_camera=False
def scene(name):
    reset();fn,turn,ch,ah,w=S[name];group(fn,rot=(0,0,rad(turn)))
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=SPP;s.cycles.use_denoising=True;s.render.film_transparent=True;s.render.resolution_x=s.render.resolution_y=SIZE;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
    s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast';s.view_settings.exposure=.25
    wd=bpy.data.worlds.new('w');s.world=wd;wd.use_nodes=True;wd.node_tree.nodes['Background'].inputs[0].default_value=(.5,.42,.42,1);wd.node_tree.nodes['Background'].inputs[1].default_value=.22
    bpy.ops.mesh.primitive_plane_add(size=40);cur().is_shadow_catcher=True
    light((-4.2,-3.2,5),(0,0,.8),2.6,430,(1,.95,.88));light((4.2,2.6,3.4),(0,0,1),1,520,(1,.62,.46),3.4);light((-3.6,3.4,2.6),(0,0,1),.7,300,(.95,.9,1),3.2);light((1.5,-6,1.6),(0,0,.8),3,45)
    c=bpy.data.cameras.new('c');c.lens=90;o=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(o);s.camera=o
    dist=w*90/36;dz=ch-ah;o.location=(0,-math.sqrt(dist*dist-dz*dz),ch);o.rotation_euler=(Vector((0,0,ah))-o.location).to_track_quat('-Z','Y').to_euler()
    s.render.filepath=os.path.join(OUT,name+'.png');bpy.ops.render.render(write_still=True)
os.makedirs(OUT,exist_ok=True)
for n in NAMES or S:scene(n)
