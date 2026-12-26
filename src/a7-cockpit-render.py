# A-7D cockpit, modelled and lit from scratch. Units: 100 art units = 1 blender unit; art x is right of centre, y is down.
import bpy,math,sys,random,json
from mathutils import Vector
random.seed(4);A=[a for a in sys.argv[1:] if '=' in a];O=dict(a.split('=') for a in A);RES=float(O.get('res','.5'));SMP=int(O.get('smp','24'))
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;C=bpy.context.collection
X0,X1,Y0,Y1=-1250,1250,-160,1010;D=11.5;CY=(Y0+Y1)/2;EY=200
def pj(x,y,z,*k):q=1-z/1150;return (x*q,EY+(y-EY)*q,z,*k)
def sc(x,y,z):q=1/(1-z/1150);return [x*q,EY+(y-EY)*q,q]
FB=bpy.data.fonts.load('/usr/share/fonts/truetype/liberation/LiberationSansNarrow-Bold.ttf')
# ---- materials
def mat(n,col,rough=.55,metal=0,wear=0,noise=.12,bump=.0,scale=9,emit=0,wc=(.42,.43,.42),coat=0):
    m=bpy.data.materials.new(n);m.use_nodes=True;N=m.node_tree.nodes;L=m.node_tree.links;b=N['Principled BSDF'];b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    if coat:b.inputs['Coat Weight'].default_value=coat
    if emit:b.inputs['Emission Color'].default_value=(*col,1);b.inputs['Emission Strength'].default_value=emit
    tc=N.new('ShaderNodeNewGeometry');mp=N.new('ShaderNodeTexNoise');mp.inputs['Scale'].default_value=scale;mp.inputs['Detail'].default_value=9;mp.inputs['Roughness'].default_value=.68;L.new(tc.outputs['Position'],mp.inputs['Vector'])
    r=N.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.3;r.color_ramp.elements[1].position=.72;r.color_ramp.elements[0].color=(*[c*(1-noise*3.2) for c in col],1);r.color_ramp.elements[1].color=(*[min(1,c*(1+noise*3)) for c in col],1);L.new(mp.outputs['Fac'],r.inputs['Fac']);out=r.outputs['Color']
    if wear:
        bv=N.new('ShaderNodeBevel');bv.samples=4;bv.inputs['Radius'].default_value=.035;dt=N.new('ShaderNodeVectorMath');dt.operation='DOT_PRODUCT';L.new(bv.outputs['Normal'],dt.inputs[0]);L.new(tc.outputs['Normal'],dt.inputs[1])
        n2=N.new('ShaderNodeTexNoise');n2.inputs['Scale'].default_value=16;n2.inputs['Detail'].default_value=8;n2.inputs['Roughness'].default_value=.75;L.new(tc.outputs['Position'],n2.inputs['Vector'])
        e=N.new('ShaderNodeMath');e.operation='SUBTRACT';e.inputs[0].default_value=1;L.new(dt.outputs['Value'],e.inputs[1]);k=N.new('ShaderNodeMath');k.operation='MULTIPLY_ADD';L.new(e.outputs[0],k.inputs[0]);k.inputs[1].default_value=5.5;L.new(n2.outputs['Fac'],k.inputs[2])
        rr=N.new('ShaderNodeValToRGB');rr.color_ramp.elements[0].position=.66;rr.color_ramp.elements[1].position=.92;L.new(k.outputs[0],rr.inputs['Fac']);w=N.new('ShaderNodeMath');w.operation='MULTIPLY';L.new(rr.outputs['Color'],w.inputs[0]);w.inputs[1].default_value=wear
        mx=N.new('ShaderNodeMix');mx.data_type='RGBA';L.new(w.outputs[0],mx.inputs['Factor']);L.new(out,mx.inputs[6]);mx.inputs[7].default_value=(*wc,1);out=mx.outputs[2]
    if bump:
        bp=N.new('ShaderNodeBump');bp.inputs['Strength'].default_value=bump;bp.inputs['Distance'].default_value=.02;n3=N.new('ShaderNodeTexNoise');n3.inputs['Scale'].default_value=60;n3.inputs['Detail'].default_value=4;L.new(tc.outputs['Position'],n3.inputs['Vector']);L.new(n3.outputs['Fac'],bp.inputs['Height']);L.new(bp.outputs['Normal'],b.inputs['Normal'])
    L.new(out,b.inputs['Base Color']);return m
PNL=mat('panel',(.078,.085,.094),.5,.15,1.0,.15,.25,7);BOX=mat('box',(.036,.039,.043),.52,.1,.95,.14,.55,8);BLK=mat('blk',(.012,.0125,.014),.42,.05,.5,.1,.15);FAC=mat('face',(.008,.0085,.009),.6)
MET=mat('met',(.42,.43,.44),.32,1,0,.12);KNB=mat('knb',(.42,.43,.43),.45,.0,.0,.06);KBK=mat('kbk',(.03,.031,.033),.4,.0,.35,.1);BOW=mat('bow',(.030,.033,.040),.42,.2,.55,.14,.12,5);OBW=mat('obw',(.15,.155,.142),.5,.05,.8,.13,.15,4,wc=(.36,.36,.33));PAD=mat('pad',(.014,.0145,.016),.75,0,.15,.12,.8)
LEN=mat('len',(.105,.108,.108),.3,0,0,.1,0,6,coat=.4);DIM=mat('dim',(.02,.02,.02),.7,0,0,.03);WHT=mat('wht',(.82,.82,.77),.6,0,0,.03);YEL=mat('yel',(.86,.58,.03),.42,0,.7,.07,wc=(.2,.17,.1));ORG=mat('org',(.86,.20,.03),.42,0,.6,.07,wc=(.25,.15,.1));RED=mat('red',(.55,.02,.015),.35,0,.3,.07);NVY=mat('nvy',(.025,.03,.07),.4,0,.4);GRN=mat('grn',(.02,.3,.06),.3,0,0,.02,emit=.5);SCP=mat('scp',(.012,.20,.035),.18,0,0,.03,emit=.35,coat=.6);THR=mat('thr',(.55,.55,.5),.5,0,.4,.05,wc=(.2,.2,.18));DRK=mat('drk',(.02,.021,.023),.7,0,.2,.12,.4);MIR=mat('mir',(.62,.72,.80),.06,1,0,.02);PLT=mat('plt',(.30,.31,.30),.45,.6,.2,.1);FLS=mat('fls',(.035,.036,.038),.8,0,0,.1)
def P(x,y,z=0):return Vector((x/100,-y/100,z/100))
def obj(me,m,loc=(0,0,0),rz=0,bev=0,smooth=False,seg=2):
    o=bpy.data.objects.new('o',me) if not isinstance(me,bpy.types.Object) else me
    if o.name not in C.objects:C.objects.link(o)
    o.location=loc;o.rotation_euler[2]=-math.radians(rz);me.materials.append(m) if hasattr(me,'materials') else None
    if bev:b=o.modifiers.new('b','BEVEL');b.width=bev/100;b.segments=seg;b.limit_method='ANGLE';b.harden_normals=False
    if smooth:
        for p in me.polygons:p.use_smooth=True
    return o
def box(x,y,w,h,z0,z1,m,rz=0,bev=3):
    me=bpy.data.meshes.new('b');a,b=w/200,h/200;v=[(-a,-b,0),(a,-b,0),(a,b,0),(-a,b,0)];d=(z1-z0)/100
    me.from_pydata(v+[(p[0],p[1],d) for p in v],[],[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]);return obj(me,m,P(x,y,z0),rz,bev)
# solid of revolution about the viewing axis: profile of (radius, height)
def lathe(x,y,pr,m,n=64,flute=0,fd=0,sm=True):
    v=[];f=[]
    for r,z,*k in pr:
        for i in range(n):
            a=2*math.pi*i/n;q=r*(1+(fd*math.cos(a*flute) if flute and k else 0));v.append((q*math.cos(a)/100,q*math.sin(a)/100,z/100))
    K=len(pr)
    for j in range(K-1):
        for i in range(n):a=j*n+i;b=j*n+(i+1)%n;f.append((a,b,b+n,a+n))
    if pr[-1][0]<.5:pass
    else:f.append(tuple((K-1)*n+i for i in range(n)))
    me=bpy.data.meshes.new('l');me.from_pydata(v,[],f);o=obj(me,m,P(x,y,0));
    if sm:
        for p in me.polygons:p.use_smooth=len(p.vertices)==4
    return o
def poly(pts,z0,z1,m,bev=3):
    cu=bpy.data.curves.new('p','CURVE');cu.dimensions='2D';cu.fill_mode='BOTH';s=cu.splines.new('POLY');s.points.add(len(pts)-1)
    for q,(x,y) in zip(s.points,pts):q.co=(x/100,-y/100,0,1)
    s.use_cyclic_u=True;e=(z1-z0)/200;cu.extrude=max(.001,e-bev/100);cu.bevel_depth=bev/100;cu.bevel_resolution=2;cu.offset=-bev/100;o=bpy.data.objects.new('p',cu);C.objects.link(o);o.location=(0,0,(z0+z1)/200);cu.materials.append(m);return o
def tube(pts,r,m,flat=1,n=60):
    cu=bpy.data.curves.new('t','CURVE');cu.dimensions='3D';s=cu.splines.new('BEZIER');s.bezier_points.add(len(pts)-1)
    for q,p in zip(s.bezier_points,pts):q.co=P(*p);q.handle_left_type=q.handle_right_type='AUTO'
    cu.resolution_u=24;cu.bevel_depth=r/100;cu.bevel_resolution=6;cu.use_fill_caps=True;o=bpy.data.objects.new('t',cu);C.objects.link(o);cu.materials.append(m);return o
def text(t,x,y,s,z,m=WHT,rz=0,al='CENTER'):
    cu=bpy.data.curves.new('x','FONT');cu.body=t;cu.font=FB;cu.size=s/100*1.35;cu.align_x=al;cu.align_y='CENTER';cu.extrude=.0005;o=bpy.data.objects.new('x',cu);C.objects.link(o);o.location=P(x,y,z+.3);o.rotation_euler[2]=-math.radians(rz);cu.materials.append(m);return o
def screw(x,y,z=0,r=4.2,m=MET):
    lathe(x,y,[(r*1.25,z),(r*1.25,z+.6),(r,z+1.6),(r*.6,z+2.4),(.1,z+2.5)],m,20);box(x,y,r*1.5,r*.32,z+2.2,z+2.7,BLK,random.uniform(0,180),0)
def knob(x,y,r,z=0,m=KNB,a=0,h=None):
    h=h or r*1.0;lathe(x,y,[(r*1.12,z),(r*1.12,z+h*.18),(r*1.0,z+h*.24,1),(r*.93,z+h*.85,1),(r*.82,z+h),(r*.3,z+h*1.0)],m,96,14,.045);q=math.radians(a);box(x+math.sin(q)*r*.5,y-math.cos(q)*r*.5,r*.13,r*.8,z+h*.95,z+h*1.05,BLK if m!=KBK else WHT,a,0)
def bar(x,y,r,z=0,m=KNB,a=0): # pointer knob
    lathe(x,y,[(r*1.15,z),(r*1.1,z+r*.25),(r*.9,z+r*.35),(.1,z+r*.36)],KBK,48);box(x,y,r*.55,r*2.1,z+r*.3,z+r*1.05,m,a,r*.16);q=math.radians(a);box(x+math.sin(q)*r*.6,y-math.cos(q)*r*.6,r*.1,r*.7,z+r*1.03,z+r*1.08,BLK,a,0)
def tog(x,y,z=0,up=1,s=1,m=MET):
    lathe(x,y,[(8*s,z),(8*s,z+3),(6*s,z+4),(5*s,z+6),(.1,z+6.2)],MET,6,sm=False);o=box(x,y-up*8*s,5.5*s,20*s,z+5,z+12,m,0,2.4*s)
def ring(x,y,r,z=0,m=BLK,w=.17): # instrument bezel, with a deep well and flat face
    lathe(x,y,[(r*(1+w),z),(r*(1+w),z+5),(r*(1+w*.72),z+8.5),(r*(1+w*.35),z+8.5),(r*1.02,z+5),(r*.985,z-6),(.1,z-6.01)],m,96);lathe(x,y,[(r*.985,z-5.8),(.1,z-5.79)],FAC,64)
def inst(x,y,r,bx=1.22,z=0,sc=True): # gauge in a square flange with four screws
    s=r*bx
    box(x,y,2*s,2*s,z-3,z+3,BOX,0,r*.16);ring(x,y,r,z+3)
    if sc:
        for a in(-1,1):
            for b in(-1,1):screw(x+a*s*.86,y+b*s*.86,z+3,max(2.6,r*.07))
def frame(x,y,w,h,z=4,m=BOX,sc=1):
    box(x,y,w,h,-2,z,m,0,4)
    if sc:
        for a in(-1,1):
            for b in(-1,1):screw(x+a*(w/2-8),y+b*(h/2-8),z,3.4)
def bz(p,t):u=1-t;return tuple(u**3*a+3*u*u*t*b+3*u*t*t*c+t**3*d for a,b,c,d in zip(*p))
ARC=((165,350),(372,384),(566,610),(722,800))
def arcn(t,o=0):
    x,y=bz(ARC,t);a,b=bz(ARC,min(1,t+.002)),bz(ARC,max(0,t-.002));dx,dy=a[0]-b[0],a[1]-b[1];l=math.hypot(dx,dy);return x+dy/l*o,y-dx/l*o,math.degrees(math.atan2(dy,dx))
OUT={'seg':[]}
# ---- main panel
R=[arcn(i/40,-10)[:2] for i in range(41)];pan=R+[(730,1040)]+[(-730,1040)]+[(-x,y) for x,y in R[::-1]];poly(pan,-14,0,PNL,3)
# seams between separate plates, and scattered fasteners
for x in(-122,122):box(x,740,2.2,600,-.5,.6,BLK,0,0)
for x0,x1,y in((-690,-124,868),(124,690,878)):box((x0+x1)/2,y,x1-x0,2.2,-.5,.6,BLK,0,0)
for s in(-1,1):
    for t in(.22,.38,.54,.70,.86):x,y,_=arcn(t,-36);screw(s*x,y,0,3.6)
    # caution lights round the arch, sitting on a padded cowl
    c=[arcn(i/30,26) for i in range(31)];tube([(s*x,y,2) for x,y,_ in c[::3]]+[(s*752,860,2),(s*758,1040,2)],24,PAD)
    b=[arcn(i/40,27)[:2] for i in range(41)]+[arcn(i/40,-23)[:2] for i in range(40,-1,-1)];poly([(s*x,y) for x,y in b],0,20,BOX,3)
    n=15
    for i in range(n):
        t=.075+.90*i/(n-1);x,y,a=arcn(t,2);w=45;x*=s;a=a if s>0 else -a;box(x,y,w-3,42,18,30,BLK,a,4);box(x,y,w-10,34,29,33.5,LEN,a,3.5);OUT['seg'].append([x,y,a,w-10,34]);LB=(['ANTI ICE','GEN','DUCT','ENG HOT','CANOPY','GEAR','FLAPS','SPD BRK','HOOK','MAN FUEL','PC 1','PC 2','PC 3','OIL','TRIM'] if s<0 else ['STALL','ENG OUT','FUEL LOW','WIRE','CATAPULT','BRAKES','NAV','IFF','AFCS','OXY LOW','PUMP','LADDER','WING','PROBE','SKID'])[i].split(' ')
        for k,q in enumerate(LB):text(q,x-math.sin(math.radians(a))*(k-(len(LB)-1)/2)*11,y+math.cos(math.radians(a))*(k-(len(LB)-1)/2)*11,8.2 if len(q)<6 else 6.6,33.5,DIM,a)
# ---- HUD glass, posts and control box
for s in(-1,1):
    poly([(s*186,60),(s*203,52),(s*232,344),(s*196,344)],20,60,BLK,2.5);poly([(s*200,150),(s*236,165),(s*262,350),(s*214,350)],0,34,BOX,3)
    for y in(90,150,210,270,322):screw(s*(196+(y-60)*.055+4),y,60,4)
    for y in(200,250,300):screw(s*(222+(y-200)*.16),y,34,5)
box(0,56,384,6,30,46,BLK,0,2);box(0,338,440,26,-5,46,BLK,0,5)
lathe(0,338,[(1,60)],BLK) if 0 else None
o=lathe(0,0,[(118,0),(118,6),(104,9),(98,5),(.1,6)],LEN,96);o.scale=(1,.13,1);o.location=P(0,334,50)
box(0,402,324,112,-4,62,BOX,0,8);box(0,402,308,98,60,65,BLK,0,4)
for a in(-1,1):
    for b in(-1,1):screw(a*146,402+b*42,65,4.5)
text('HUD SET',0,360,10,65)
for x,l in((-105,'SCALES'),(-35,'SYM'),(35,'RTCL'),(105,'STBY')):text(l,x,370,6.6,65)
bar(-105,390,13,65,KNB,-40);tog(-35,392,65,1,.95);bar(35,390,13,65,KNB,25);knob(105,390,14,65,KNB,30)
for x,l in((-105,'SYM BRT'),(-35,'DAY  NIGHT'),(35,'FILTER'),(105,'DEPR')):text(l,x,411,6.4,65)
knob(-105,432,14,65,KNB,-50);tog(-35,434,65,0,.95);knob(35,432,14,65,KNB,20);knob(105,432,14,65,KNB,70)
# ---- instruments
G=dict(adi=(0,562,78),hsi=(0,770,92),asi=(-212,522,56),alt=(-212,656,56),vvi=(-212,786,52),ral=(-342,592,47),aoa=(-342,704,45),clk=(-342,812,44),flp=(-450,696,41),sby=(-450,802,41),lox=(-556,804,41),rwr=(204,522,52),rpm=(326,540,46),tot=(442,640,44),ff=(442,750,41),oil=(548,742,39),hyd=(442,846,36),fuel=(552,842,44),rdr=(262,756,98),trm=(646,836,34))
OUT['G']=G
box(0,562,204,190,-3,5,BOX,0,8);ring(0,562,78,5,BLK,.2);box(0,770,232,208,-3,5,BOX,0,8);ring(0,770,92,5,BLK,.13)
for a in(-1,1):
    for b in(-1,1):
        screw(a*90,562+b*83,5,4.5)
    screw(a*104,678,5,4.5)
knob(-99,856,14,5,KBK,20);knob(99,856,14,5,KBK,-30);knob(85,634,10,5,KNB,0);text('HDG',-99,836,6.5,5);text('CRS',99,836,6.5,5)
for k in('asi','alt','vvi','ral','aoa','clk','flp','sby','rpm','tot','ff','oil','hyd','fuel','lox','trm'):inst(*G[k])
for k,(a,b) in dict(alt=(-.9,.9),clk=(-.9,.9),sby=(.9,.9),ral=(-.9,.9)).items():x,y,r=G[k];knob(x+a*r*1.1,y+b*r*1.1,7,3,KBK,0,9)
# scopes
def scope(x,y,r,w,h):
    frame(x,y,w,h,6);lathe(x,y,[(r*1.2,6),(r*1.2,14),(r*1.1,18),(r*1.03,14),(r*.99,1),(r*.9,.9)],PLT if r>60 else BLK,96);lathe(x,y,[(r*.985,1.2),(r*.6,2.6),(.1,3.2)],SCP,96)
scope(204,522,52,130,130);scope(262,756,98,258,246)
for a in(-1,1):
    for b in(-1,1):knob(262+a*108,756+b*101,11,6,KNB,random.randint(-90,90))
for x,y,l in((154,632,'GAIN'),(370,632,'MODE'),(154,876,'BRT'),(370,876,'RANGE')):text(l,x,y,5.8,6)
# plates, lamps and a placard on the free metal
box(-262,446,60,24,0,3,BLK,0,2);text('CORSAIR II',-262,446,9.5,3);lathe(-190,448,[(10,0),(10,6),(7,9),(.1,10)],RED,40);lathe(190,446,[(9,0),(9,6),(6,9),(.1,10)],YEL,40)
box(548,680,54,24,0,8,BLK,0,2.5);box(548,680,46,16,7,9.5,RED,0,2);text('FIRE',548,680,9,9.5);text('FLAPS',-450,644,6,0)
# ---- lower left: weapons panel
box(-344,934,420,128,-2,5,BOX,0,5);text('ARMAMENT',-344,880,9,5)
for i,(l,k) in enumerate((('MASTER','r'),('STA 1','t'),('STA 2','t'),('STA 3','t'),('STA 6','t'),('STA 7','t'),('STA 8','t'),('GUN','r'))):
    x=-520+i*50;text(l,x,892,6.2,5)
    if k=='r':
        box(x,911,24,28,5,9,BLK,0,2);o=box(x,908,19,26,9,20,RED,0,4)
    else:tog(x,914,5,i%2,1)
for i in range(4):box(-516+i*34,962,28,22,4,10,YEL if i==0 else LEN,0,2.5);text(('AIR','GND','NAV','DIV')[i],-516+i*34,962,7,10,BLK if i==0 else WHT)
for x in(-352,-296):box(x,960,44,26,5,8,BLK,0,2);box(x,960,36,19,7.5,8.4,FAC,0,0);text('0 0',x,960,13,8.4)
text('QTY',-352,981,6,5);text('INTERVAL',-296,981,6,5);lathe(-226,958,[(21,5),(21,9),(17,11),(17,18),(13,21),(.1,22)],RED,48);text('SALVO',-226,985,6.4,5);bar(-172,958,12,5,KNB,30);text('FUZE',-172,981,6,5)
for a in(-544,-142):
    for b in(880,990):screw(a,b,5,3.8)
# ---- under the heading indicator
box(0,936,230,130,-2,5,BOX,0,5)
for i,l in enumerate(('PITOT','ANTI ICE','TANK','WING','PROBE')):x=-88+i*44;text(l,x,888,6,5);tog(x,910,5,(i+1)%2,1)
for x,l in((-62,'MILES'),(62,'CHAN')):box(x,958,78,26,5,8,BLK,0,2);box(x,958,68,19,7.5,8.4,FAC,0,0);text(l,x,981,6.5,5)
text('0 9 2 X',62,958,13,8.4);knob(0,958,15,5,KNB,20)
# ---- lower right
box(362,944,466,118,-2,5,BOX,0,5)
for j,(t,l) in enumerate((('TAKEOFF',['FLAPS  HALF','TRIM  SET','HOOK  UP','CANOPY  LOCKED','HARNESS  LOCKED']),('LANDING',['GEAR  DOWN','FLAPS  FULL','HOOK  AS REQD','ANTI SKID  ON','ARMT  SAFE']))):
    x=188+j*104;box(x,944,96,100,4,7,BLK,0,2);text(t,x,904,9,7)
    for i,q in enumerate(l):text(q,x,921+i*13.5,7,7)
for i,l in enumerate(('INST','CNSL','FLOOD')):x=378+i*52;knob(x,920,14,5,KBK,-60+i*40);text(l,x,944,6.4,5)
for i,l in enumerate(('GEN','EMER','PUMP','DUCT')):x=372+i*38;tog(x,968,5,i%2,.95);text(l,x,991,5.6,5)
lathe(560,936,[(24,5),(24,10),(19,14),(17,12),(.1,12.5)],YEL,48);text('BRAKE',560,972,6.4,5)
for a in(140,586):
    for b in(894,995):screw(a,b,5,3.8)
box(660,936,96,130,-2,8,BOX,0,4);text('UHF',660,884,8,8);box(660,908,74,24,8,11,BLK,0,2);text('2 4 3 . 0',660,908,13,11);bar(636,948,11,8,KNB,-20);bar(684,948,11,8,KNB,40);tog(636,982,8,1,.9);tog(684,982,8,0,.9)
for a in(-1,1):
    for b in(-1,1):screw(660+a*40,936+b*57,8,3.4)
box(-600,934,50,128,-2,5,BOX,0,3);text('LIGHTS',-600,882,6.4,5)
for i in range(3):knob(-600,908+i*34,10,5,KBK,-40+i*50)
# ---- landing gear handle, far left
box(-660,930,62,140,-2,14,BOX,0,4);box(-660,944,9,96,13,16,FAC,0,0);tube([(-660,925,18),(-660,922,40),(-660,918,60)],6,MET);lathe(-660,917,[(21,58),(23,62),(23,70),(20,75),(8,76),(.1,76)],THR,48);text('GEAR',-660,873,7,14)
OUT['gear']=[[-678,888],[-660,888],[-642,888]]
for x,y in OUT['gear']:lathe(x,y,[(7,14),(7,18),(5,20),(.1,20.5)],LEN,28)
# ---- coloured handles on the coaming
def handle(t,s,a,l,m,tx,w=26):
    x,y,ta=arcn(t,30);x*=s;q=math.radians(a);dx,dy=math.cos(q)*s,-math.sin(q);ang=math.degrees(math.atan2(dy,dx))
    if ang>90:ang-=180
    if ang<-90:ang+=180
    box(x-dx*8,y-dy*8,46,34,-8,34,BOX,ta*s,5);screw(x-dx*8-13*s,y-dy*8-5*0,34,4.4);screw(x-dx*8+13*s,y-dy*8,34,4.4)
    lathe(x+dx*10,y+dy*10,[(13,10),(13,42),(9,46),(.1,47)],MET,32);tube([(x-dx*4,y-dy*4,30),(x+dx*24,y+dy*24,34),(x+dx*(48),y+dy*(48),36)],8,MET)
    box(x+dx*(40+l/2),y+dy*(40+l/2),l,w,24,48,m,ang,8);box(x+dx*46,y+dy*46,10,w+4,22,50,BLK,ang,3);text(tx,x+dx*(44+l/2),y+dy*(44+l/2),12.5,48,BLK if m in(YEL,ORG) else WHT,ang)
handle(.50,-1,14,112,YEL,'EMER GEAR');handle(.24,-1,16,92,NVY,'JETTISON',22);handle(.24,1,58,96,ORG,'HOOK')
box(*pj(-300,272,150)[:2],27,50,138,150,BLK,0,3)
# ---- accelerometer and compass on the windshield frame
def onf(x,y,z):return pj(x,y,z)[:2]
ax,ay=onf(-300,196,170);cx,cy=onf(300,196,170);box(ax,ay,64,64,130,165,BLK,0,6);ring(ax,ay,26,165,BLK,.14);box(cx,cy,66,54,130,168,BLK,0,8);box(cx,cy,52,26,167,169,FAC,0,2);OUT['acc']=[*sc(ax,ay,165)[:2],26*sc(0,0,165)[2]];OUT['cmp']=[*sc(cx,cy,169)[:2],50*sc(0,0,169)[2],25*sc(0,0,169)[2]]
# ---- windshield frame and canopy bow with its three mirrors
def both(q):return [(-x,y,z) for x,y,z in q]+[(x,y,z) for x,y,z in q[:-1][::-1]] if q[-1][0]==0 else q
H=lambda q:[(-x,y,z) for x,y,z in q]+[(x,y,z) for x,y,z in q[-2::-1]]
P1=[pj(262,372,-30),pj(272,260,40),pj(286,130,120),pj(300,10,200),pj(306,-40,250)]
for sg in(-1,1):
    q=[(sg*x,y,z) for x,y,z in P1];tube(q,30,BOW);tube([(x+sg*20,y,z+14) for x,y,z in q],6,BLK);tube([(x-sg*20,y,z+14) for x,y,z in q],6,BLK)
    for t in range(7):
        x,y,z=pj(sg*(264+t*5.2),330-t*46,0+t*28+28);lathe(x,y,[(5,z),(4.4,z+3),(.1,z+4)],MET,14)
BZ=300
P2=[pj(x,y,BZ) for x,y in((1024,1010),(1014,860),(980,660),(908,430),(780,218),(600,72),(400,-14),(200,-54),(0,-66))]
tube(H(P2),46,OBW);tube(H([(x+5,y+3,z+44) for x,y,z in P2]),4.5,BLK);tube(H([(x+34,y-18,z+26) for x,y,z in P2]),8,PAD);tube(H([(x-36,y+18,z+24) for x,y,z in P2]),7,PAD)
def riv(Q,off,dz,step,rr,m):
    pts=[];
    for a,b in zip(Q,Q[1:]):
        n=max(1,int(math.dist(a[:2],b[:2])/6))
        for i in range(n):pts.append(tuple(u+(v-u)*i/n for u,v in zip(a,b)))
    # smooth the straight pieces toward the drawn curve
    for _ in range(60):pts=[pts[0]]+[tuple((a+2*b+c)/4 for a,b,c in zip(pts[i-1],pts[i],pts[i+1])) for i in range(1,len(pts)-1)]+[pts[-1]]
    d=0
    for i in range(1,len(pts)-1):
        d+=math.dist(pts[i][:2],pts[i-1][:2])
        if d>step:
            d=0;x,y,z=pts[i];tx,ty=pts[i+1][0]-pts[i-1][0],pts[i+1][1]-pts[i-1][1];l=math.hypot(tx,ty)
            for w in off:
                for sg in(-1,1):lathe(sg*(x-ty/l*w),y+tx/l*w,[(rr,z+dz),(rr*.8,z+dz+rr*.5),(.1,z+dz+rr*.7)],m,12)
riv(P2,(22,-22),40,26,3.6,MET)
def mirror(x,y,a,w,h,z):box(x,y,w,h,z,z+16,BOW,a,12);box(x,y,w-16,h-14,z+15,z+18,MIR,a,9)
def mir(x,y,a,w,h):X,Y,Z=pj(x,y,350);mirror(X,Y,a,w*.7,h*.7,340)
mir(0,-56,0,300,74);mir(-660,112,-34,270,70);mir(660,112,34,270,70)
# ---- the rest of the cockpit, all the way round the pilot
SY=770
def zbox(x0,x1,y0,y1,z0,z1,m,bev=5):return box((x0+x1)/2,(y0+y1)/2,abs(x1-x0),abs(y1-y0),z0,z1,m,0,bev)
for s in(-1,1):
    a=(s*790,s*850);zbox(*a,SY+10,1500,-120,2500,DRK,6);tube([(s*800,SY,-60),(s*800,SY,600),(s*800,SY,1500),(s*800,SY,2500)],30,PAD);tube([(s*758,SY+34,-20),(s*758,SY+34,700),(s*758,SY+34,2500)],11,OBW)
    zbox(s*770,s*790,SY+30,1100,-60,2400,PNL,3)
    for z in range(60,2400,130):o=lathe(0,0,[(6,0),(5,4),(.1,6)],MET,12);o.rotation_euler=(0,-s*math.pi/2,0);o.location=P(s*769,SY+70,z)
    # map case, hoses and a grab rail along the wall
    zbox(s*736,s*770,SY+90,SY+220,900,1350,BOX,8);tube([(s*750,SY+110,300),(s*735,SY+80,520),(s*750,SY+110,740)],9,MET)
    tube([(s*742,SY+250,150),(s*730,SY+190,500),(s*738,SY+240,800),(s*732,SY+200,1300)],13,BLK)
zbox(-850,850,1500,1520,-200,2600,BLK,0);zbox(-850,850,SY+120,1500,2300,2320,DRK,0);zbox(-850,850,SY+30,SY+130,1800,2500,DRK,8)
# windshield bow at the back of the canopy
RB=[(790,SY,2050),(770,480,2050),(690,220,2050),(520,40,2050),(280,-60,2050),(0,-90,2050)];tube(H(RB),44,OBW);tube(H([(x-30,y+10,z-30) for x,y,z in RB]),7,BLK);riv(RB,(0,),42,30,4,MET)
# the fairing that closes the canopy behind the seat, with its ribs
F0=[(-x,y,z) for x,y,z in RB]+[(x,y,z) for x,y,z in RB[-2::-1]];poly([(x*.985,y+4) for x,y,z in F0]+[(780,1100),(-780,1100)],2050,2070,OBW,2)
for x in(-560,-330,330,560):zbox(x-12,x+12,60 if abs(x)<400 else 210,SY+30,2030,2052,BOX,3)
for y in(330,560):zbox(-700,700,y-10,y+10,2034,2052,BOX,3)
for x in range(-640,641,80):
    for y in(306,354,536,584):o=lathe(x,y,[(5,2030),(4,2034),(.1,2036)],MET,10)
# seat: back, padded headrest, striped handles
zbox(-250,250,560,1400,1560,1700,BOX,20);zbox(-125,125,150,420,1600,1700,PAD,40);zbox(-160,160,110,600,1690,1780,BOX,16);zbox(-850,850,1041,1510,-260,-160,DRK,0);zbox(-850,850,900,1060,-160,-61,DRK,0)
for s in(-1,1):
    zbox(s*270,s*330,760,1400,1050,1640,BOX,14);tube([(s*18,118,1720),(s*22,60,1700),(s*60,40,1690),(s*98,60,1700),(s*102,118,1720)],8,YEL);tube([(s*105,420,1600),(s*150,600,1560),(s*150,900,1520)],17,NVY)
# side consoles: control plates lying flat, lettered to be read from the seat
import mathutils
def lay(f,x,y,z,tilt):
    n0=set(bpy.data.objects);f();M=mathutils.Matrix.Translation(P(x,y,z))@mathutils.Matrix.Rotation(math.radians(tilt),4,'Z')@mathutils.Matrix.Rotation(-math.pi/2,4,'X');bpy.context.view_layer.update()
    for o in set(bpy.data.objects)-n0:o.matrix_world=M@o.matrix_local
CT={-1:[('ENGINE',['FUEL','START','PUMP','IGN','XFER','CONT']),('AFCS',['STAB','YAW','ATT','ALT','HDG','TEST']),('UHF RADIO',['VOL','SQL','MODE','CHAN','TONE','PRE']),('OXYGEN',['ON','100%','EMER','','','']),('ANTI G',['PRESS','','LOW','','',''])],1:[('NAV COMPUTER',['MODE','DATA','ENTER','MARK','TCN','DOP']),('TACAN',['CHAN','VOL','T R','REC','X Y','BIT']),('IFF',['M1','M2','M3','MC','RAD','OUT']),('LIGHTS',['INST','CNSL','WING','FUS','ACL','TAXI']),('BREAKERS',['']*6)]}
def plate(t,L,cb):
    box(0,0,216,250,-4,6,BOX,0,5);text(t,0,-108,12,6)
    for a in(-1,1):
        for b in(-1,1):screw(a*98,b*114,6,4.5)
    if cb:
        for i in range(24):lathe(-80+i%6*32,-74+i//6*46,[(11,6),(11,10),(7,11),(6,20),(.1,21)],KBK,20);text(('5','10','3')[i%3],-80+i%6*32,-56+i//6*46,7,6)
        return
    for i,l in enumerate(L):
        x=-66+i%3*66;y=-46+i//3*92
        if not l:continue
        text(l,x,y-34,9.5,6);k=(i*7+len(t))%4;knob(x,y+6,19,6,KNB,i*50-60) if k==0 else bar(x,y+6,17,6,KNB,i*40-50) if k==1 else tog(x,y+8,6,i%2,1.7)
    box(0,2,120,3,6,7,WHT,0,0) if len(t)<6 else None
for s in(-1,1):
    zbox(s*520,s*770,1046,1500,40,2200,DRK,8)
    for i,(t,L) in enumerate(CT[s]):lay(lambda:plate(t,L,t=='BREAKERS'),s*648,1040,430+i*262,-s*7)
# throttle quadrant with its white grip
zbox(-700,-560,960,1046,60,330,BOX,10);zbox(-650,-640,955,962,80,310,FAC,0)
tube([(-645,1000,200),(-640,880,230),(-632,770,240)],11,MET);box(-622,742,96,44,216,270,THR,-8,18);box(-585,734,14,18,262,276,RED,-8,4)
# back plate so nothing shows through under the arch
poly([(x*.985,y+6) for x,y in pan],-60,-30,BLK,0.5)
# ---- light: soft sky, a big window overhead and a low sun from the left
W=bpy.data.worlds.new('w');S.world=W;W.use_nodes=True;W.node_tree.nodes['Background'].inputs[0].default_value=(.42,.52,.66,1);W.node_tree.nodes['Background'].inputs[1].default_value=.55
def area(loc,to,size,e,col=(1,1,1)):
    l=bpy.data.lights.new('a','AREA');l.energy=e;l.size=size;l.color=col;o=bpy.data.objects.new('a',l);C.objects.link(o);o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler();o.visible_camera=False;return o
area((-6,9,13),(0,-5,2),7,2100,(1,.97,.92));area((10,5,14),(0,-6,2),8,800,(.82,.9,1));area((-3,12,24),(0,-6,16),9,1500,(1,.97,.94))
su=bpy.data.lights.new('s','SUN');su.energy=1.6;su.angle=.05;su.color=(1,.95,.86);o=bpy.data.objects.new('s',su);C.objects.link(o);o.rotation_euler=(Vector((3.2,-5.5,-6))).to_track_quat('-Z','Y').to_euler()
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);C.objects.link(co);S.camera=co;co.location=(0,-EY/100,D);cam.sensor_fit='HORIZONTAL';cam.clip_start=.05;cam.clip_end=200;VW=O.get('v','')
SV=dict(fl=(-52,-13),l=(-92,-19),bl=(-132,-14),fr=(52,-13),r=(92,-19),br=(132,-14))
if VW:
    yw,pt=SV[VW];co.rotation_euler=mathutils.Euler((math.radians(pt),-math.radians(yw),0),'YXZ');cam.angle=math.radians(100);RX,RY=3000*RES,2250*RES
else:cam.angle=2*math.atan((X1-X0)/200/D);cam.shift_y=-(CY-EY)/(X1-X0);RX,RY=(X1-X0)*RES,(Y1-Y0)*RES
r=S.render;r.engine='CYCLES';S.cycles.samples=SMP;S.cycles.use_denoising=True;S.cycles.use_adaptive_sampling=True;S.cycles.adaptive_threshold=.03;S.cycles.max_bounces=4;S.cycles.device='CPU';r.film_transparent=True;r.resolution_x=int(RX);r.resolution_y=int(RY);r.resolution_percentage=100;r.image_settings.file_format='PNG';r.image_settings.color_mode='RGBA';S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=float(O.get('ev','.35'));r.filepath=O.get('out','/home/claude/pit/pit.png');r.use_persistent_data=False
json.dump(OUT,open('/home/claude/pit/pit2.json','w')) if not VW else None
import time;t=time.time();bpy.ops.render.render(write_still=True);print('SECONDS',time.time()-t,len(bpy.data.objects))
