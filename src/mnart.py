# packs the panel app's art for the sim: one see-through cockpit picture, one sheet of faces, needles and lit lamps
import json,sys,numpy as np,cv2
from PIL import Image
P='/home/claude/mp/';A=P+'app/assets/';Z=(2840,1600)
h=open(P+'app/index.html').read();i=h.index('LAYOUT_CONFIG={');L=json.loads(h[i+14:h.index('\n};',i)+2]);j=h.index('const DIAL=');DL=json.loads(h[j+11:h.index(';',j)])
o=lambda n:Image.open(n).convert('RGBA')
def cockpit(eq):
    c=Image.new('RGBA',Z);t=o(A+'mig_tub_left.png');c.alpha_composite(t);c.alpha_composite(t.transpose(0),(1420,0));c.alpha_composite(o(eq))
    for s in reversed(L['switches']):
        q=o(A+s['assetPng']).resize((round(s['width']),round(s['height'])),3);c.alpha_composite(q,(round(1420+s['xOffsetFromCenter']-s['width']/2),round(s['y']-s['height']/2)))
    return c
up,dn=cockpit(P+'raw/eq_up.png'),cockpit(P+'raw/eq_dn.png')
a,b=(np.array(x).astype(int) for x in(up,dn));w=np.zeros((1600,2840),bool);w[1180:1320,700:845]=1
d=(np.abs(a-b).max(2)>14)&w;ys,xs=np.where(cv2.morphologyEx(d.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3)))>0);G=[int(xs.min())-3,int(ys.min())-3,int(xs.max())+4,int(ys.max())+4];print('lever box',G)
base=up;K=1.6;S=[] # name, picture, units box x,y,w,h
def add(n,im,x,y,w,h,k=K):
    bb=im.getchannel('A').point(lambda v:255*(v>3)).getbbox();q=im.width/w;im=im.crop(bb);x+=bb[0]/q;y+=bb[1]/q;w=bb[2]/q-bb[0]/q;h=bb[3]/q-bb[1]/q
    s=min(1,k/q);S.append((n,im.resize((max(1,round(im.width*s)),max(1,round(im.height*s))),3) if s<1 else im,x,y,w,h))
seen={};R={}
EX={'altimeter':['mig_needle_alt_m.png','mig_needle_alt_km.png'],'clock':['mig_needle_clock_hour.png'],'mach_tas':['mig_needle_tas.png'],'rpm':['mig_needle_rpm2.png'],'g_meter':['mig_needle_g_max.png','mig_needle_g_min.png'],'climb_turn':['mig_needle_turn.png','mig_ball_slip.png'],'attitude_bank':['mig_adi_bars.png'],'course':['mig_hsi_bars.png'],'fuel':['mig_fuel_hub.png']}
for d in L['instruments']:
    r=d['radius'];D={'x':d['xOffsetFromCenter'],'y':round(d['y']-230,1),'r':r}
    if d['id'] in DL and d.get('scale'):D['a']=DL[d['id']];D['s']=d['scale']
    f=d['facePng'];k=(f,d['xOffsetFromCenter'],d['y'])
    if k not in seen:seen[k]=1;D['f']=f[4:-4];add(f[4:-4],o(A+f),-r,-r,2*r,2*r)
    R[d['id']]=D
    if d['id']=='attitude_pitch':q=o(A+d['needlePng'][0] if isinstance(d['needlePng'],list) else A+d['needlePng']);u=2.9/14;add('drum',q,-q.width*u/2,-q.height*u/2,q.width*u,q.height*u);continue
    for n in dict.fromkeys(([d['needlePng']] if isinstance(d['needlePng'],str) else d['needlePng'])+EX.get(d['id'],[])):
        if n and n[4:-4] not in[s[0] for s in S]:add(n[4:-4],o(A+n),-r,-r,2*r,2*r)
n0,n1=cockpit(P+'raw/eq_nb0.png'),cockpit(P+'raw/eq_nb1.png');NG=[1122,822,1268,968];[S.append((k,im.crop(NG),NG[0]-1420,NG[1]-230,NG[2]-NG[0],NG[3]-NG[1])) for k,im in(('nb0',n0),('nb1',n1))]
for n,im in(('gear_up',up),('gear_dn',dn)):S.append((n,im.crop(G),G[0]-1420,G[1]-230,G[2]-G[0],G[3]-G[1]))
# lamps, lit from the same picture: the lettering glows and the window behind it takes a little of the color
src=np.array(base).astype(np.float32);C={'r':(255,74,40),'g':(70,255,96),'y':(255,190,50)}
qa=lambda x0,x1,l0,l1,r0,r1,n,i:[(1990+x/4,1180+y/4) for x,y in((x0,l0+(l1-l0)*i/n),(x1,r0+(r1-r0)*i/n),(x1,r0+(r1-r0)*(i+1)/n),(x0,l0+(l1-l0)*(i+1)/n))]
qb=lambda*p:[(630+(x-690)/3.882,1180+y/3.882) for x,y in p]
W={'genD':('r',qa(117,296,140,578,228,668,5,2)),'ab1':('g',qa(117,296,140,578,228,668,5,1)),'fire':('r',qa(117,296,140,578,228,668,5,3)),'hydB':('y',qa(117,296,140,578,228,668,5,4)),'tank':('r',qa(308,500,233,672,322,778,5,0)),'ab2':('g',qa(308,500,233,672,322,778,5,1)),'genA':('r',qa(308,500,233,672,322,778,5,2)),'hydM':('y',qa(308,500,233,672,322,778,5,4)),'f450':('r',qa(125,293,727,1040,812,1130,4,2)),
 'ign':('r',qa(117,296,140,578,228,668,5,0)),'noz':('g',qa(308,500,233,672,322,778,5,3)),'vent':('g',qa(125,293,727,1040,812,1130,4,0)),'g1':('g',qa(125,293,727,1040,812,1130,4,1)),'g3':('g',qa(125,293,727,1040,812,1130,4,3)),
 'gear':('r',qb((820,918),(1000,814),(1000,898),(820,1004))),'flap':('g',qb((1258,628),(1416,526),(1416,602),(1258,698))),'brk':('g',qb((1258,712),(1416,616),(1416,688),(1258,782)))}
for i,(x,y) in enumerate(((1047,780),(1133,692),(1217,658))):W[f'u{i}']=('r',qb((x-16,y-10),(x+16,y-24),(x+16,y+10),(x-16,y+24)))
for i,(x,y) in enumerate(((1045,848),(1133,757),(1217,725))):W[f'd{i}']=('g',qb((x-12,y-14),(x+12,y-24),(x+12,y+14),(x-12,y+24)))
def lit(n,c,m,x0,y0,tx):
    q=np.array(C[c],np.float32);p=src[y0:y0+m.shape[0],x0:x0+m.shape[1],:3];gl=cv2.GaussianBlur(m,(0,0),5)*.55
    v=np.clip((p.max(2)-50)/90,0,1)[...,None] if tx else np.ones(m.shape+(1,),np.float32)*.9
    f=(q*.34)*(1-v)+(q*.55+255*.45)*v;al=np.maximum(m,gl);col=f*m[...,None]+q*(1-m[...,None])
    im=Image.fromarray(np.dstack([col,al*255]).clip(0,255).astype(np.uint8));S.append((n,im,x0-1420,y0-230,m.shape[1],m.shape[0]))
for n,(c,q) in W.items():
    q=np.array(q);x0,y0=np.floor(q.min(0)).astype(int)-14;x1,y1=np.ceil(q.max(0)).astype(int)+14;m=np.zeros((y1-y0,x1-x0),np.uint8);cv2.fillPoly(m,[np.round((q-[x0,y0])*16).astype(np.int32)],255,cv2.LINE_AA,4);lit('L_'+n,c,(m/255.).astype(np.float32),x0,y0,n[0] not in'ud' or n=='ud')
for n,x,y,r in(('oil',1740+(1788-1554)/3.886,1020+238/3.882,12),('low',862.5,971,10)):
    x0,y0=int(x-34),int(y-34);yy,xx=np.mgrid[0:68,0:68];rr=np.hypot(xx+x0+.5-x,yy+y0+.5-y);m=np.clip(r-rr+.5,0,1).astype(np.float32);q=np.array(C['r'],np.float32);v=np.exp(-(rr/r)**2*1.6)[...,None];gl=np.exp(-(rr/16.)**2)*.6
    S.append(('L_'+n,Image.fromarray(np.dstack([(q*(1-v*.6)+255*v*.6),np.maximum(m,gl)*255]).clip(0,255).astype(np.uint8)),x0-1420,y0-230,68,68))
# the four windows beside the scope, lettered here because the picture is too small to carry them
from PIL import ImageDraw,ImageFont
for i,(n,c,T) in enumerate((('mark','r',('МАРКЕР',)),('cone','g',('КОНУС','ВЫПУЩЕН')),('stab','g',('СТАБИЛ.','НА ПОСАД.')),('trim','g',('ТРИММ.','НЕЙТР.')))):
    x0,y0,w,h,Z=1787.6,1221.2+i*22.35,38.6,19.4,8;im=Image.new('L',(int((w+28)*Z),int((h+28)*Z)));d=ImageDraw.Draw(im);f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansCondensed-Bold.ttf',int(6.9*Z))
    for j,t in enumerate(T):
        b=d.textbbox((0,0),t,font=f);q=min(1,(w-3)*Z/(b[2]-b[0]));fo=ImageFont.truetype(f.path,int(6.9*Z*q));d.text(((w/2+14)*Z,(14+h/2+(j-(len(T)-1)/2)*8.2)*Z),t,255,font=fo,anchor='mm')
    m=np.zeros((int(h+28),int(w+28)),np.float32);m[14:14+int(h),14:14+int(w)]=1;v=np.array(im.resize((m.shape[1],m.shape[0]),Image.LANCZOS)).astype(np.float32)[...,None]/255;q=np.array(C[c],np.float32);gl=cv2.GaussianBlur(m,(0,0),4.5)*.5
    col=((q*.20)*(1-v)+(q*.6+255*.4)*v)*m[...,None]+q*(1-m[...,None]);S.append(('L_'+n,Image.fromarray(np.dstack([col,np.maximum(m,gl)*255]).clip(0,255).astype(np.uint8)),x0-14-1420,y0-14-230,m.shape[1],m.shape[0]))
# shelf packing
S.sort(key=lambda s:-s[1].height);WW=1600;x=y=H=0;M={};pos=[]
for n,im,*u in S:
    if x+im.width+2>WW:x=0;y+=H+2;H=0
    pos.append((im,x,y));M[n]=[x,y,im.width,im.height]+[round(float(v),2) for v in u];x+=im.width+2;H=max(H,im.height)
sh=Image.new('RGBA',(WW,y+H));[sh.paste(im,(a,b)) for im,a,b in pos]
sh.save('rend/mn-kit3.webp',quality=88,alpha_quality=92,method=6);base.save('/tmp/rk/new-mnpit.webp',quality=80,alpha_quality=90,method=6)
g=o(A+'mig_glass.png').resize((560,560),3);g.save('/tmp/rk/x-glass.webp',quality=86,method=6);q=np.array(g).astype(np.float32);y=np.clip((q[...,:2].min(2)-q[...,2]-50)/60,0,1);q[...,3]*=y;q[...,:3]=[255,196,70];Image.fromarray(q.astype(np.uint8)).save('/tmp/rk/x-grid.webp',quality=88,method=6);o(A+'mig_sight_scale.png').resize((360,160),3).save('/tmp/rk/x-scale.webp',quality=88,method=6)
R['_nb']={'x':-232,'y':655,'w':60};R['_eb']={'x':-419,'y':676,'w':64};R['_so']={'x':-193,'y':741,'w':44};R['_rd']={'x':-591,'y':541,'w':20};R['_zx']={'x':-80,'y':388,'w':10}
js='const MD='+json.dumps(R,separators=(',',':'),ensure_ascii=False)+',MA='+json.dumps(M,separators=(',',':'))+';'
open('mnart.js','w').write(js);print(sh.size,len(js),__import__('os').path.getsize('rend/mn-kit3.webp')//1024)
