# joins the approved front panel picture to the rendered master cockpit: front view, ten side views, and a sheet of switch positions and lit lamps for each
import sys,os,json;sys.path[:0]=['/home/claude/g430','/home/claude/base']
from warpv import *
SRC=sys.argv[1] if len(sys.argv)>1 else '/home/claude/mp/master/';G='/home/claude/g430/rend/';W1=json.load(open(SRC+'where.json'));ALL=['fw','fl','l','bl','fr','r','br','flu','blu','fru','bru','pl','pr','pa']
F0=Image.open('/tmp/rk/new-mnpit.webp').convert('RGBA') if os.path.exists('/tmp/rk/new-mnpit.webp') else Image.open(G+'mnpit.webp').convert('RGBA')
def corner(im): # behind the corner plates only plain painted wall may show, not the old placards
    a=np.array(im);w=np.zeros((1600,2840),np.uint8)
    for f in(lambda x:x,lambda x:2839-x):cv2.fillPoly(w,[np.array([(f(x),y) for x,y in((640,921),(672,909),(787,866),(850,866),(850,1000),(640,1000))],np.int32)],1)
    n=cv2.resize(np.random.RandomState(3).rand(80,142).astype(np.float32),(2840,1600),interpolation=cv2.INTER_CUBIC)[...,None];t=np.array([20,112,126],np.float32)*(.86+.22*n);k=(cv2.GaussianBlur(w.astype(np.float32),(0,0),.7)*(a[...,3]>0))[...,None];a[...,:3]=a[...,:3]*(1-k)+t*k;return Image.fromarray(a)
def clear(im): # the emergency gear handle is a moving part of the side wall now, so the painted one comes off the ledge
    a=np.array(im);w=np.zeros((1600,2840),np.uint8);cv2.fillPoly(w,[np.array([(2003,1098),(2100,1128),(2122,1165),(2106,1196),(2060,1182),(2002,1152)],np.int32)],255);y0,y1,x0,x1=1050,1240,1960,2160;w=cv2.dilate(w,np.ones((15,15)));q=w[y0:y1,x0:x1];c=a[y0:y1,x0:x1,:3].copy();b=cv2.inpaint(c,q,9,cv2.INPAINT_NS);b=cv2.GaussianBlur(b,(0,0),7).astype(np.float32);n=cv2.resize(np.random.RandomState(5).rand(12,13).astype(np.float32),(x1-x0,y1-y0),interpolation=cv2.INTER_CUBIC)[...,None];k=(cv2.GaussianBlur(cv2.erode(q,np.ones((5,5))).astype(np.float32),(0,0),3)/255)[...,None];a[y0:y1,x0:x1,:3]=(b*(.95+.10*n)*k+c*(1-k)).clip(0,255).astype(np.uint8);return Image.fromarray(a)
def withglass():
    b=Image.new('RGBA',(2840,1600));b.alpha_composite(Image.open(G+'mn-glass.webp').convert('RGBA').resize((280,280),3),(1280,290));b.alpha_composite(F0);b.alpha_composite(Image.open(G+'mn-scale.webp').convert('RGBA').resize((180,80),3),(1330,530));return b
# the front panel itself: this is what stays in front of the sides
# with it go the canopy arch where it comes down in front of the rail, and the corner ahead of it with its placards, ledge and hose
# only the instrument panel and the gunsight stay from the old picture. the canopy arch, corners and rails are real parts of the rendered cockpit now
PG=[(766,744),(1095,583),(1180,580),(1180,528),(1262,520),(1262,398),(1312,398),(1312,520),(1530,520),(1530,398),(1580,398),(1580,560),(1615,570),(1615,613),(1740,613),(2074,744),(2064,770),(2036,800),(2036,985),(1990,990),(1981,1010),(1981,1200),(1998,1246),(1997,1482),(1972,1484),(1577,1498),(1577,1700),(1264,1700),(1264,1498),(862,1484),(838,1482),(834,1481),(834,905),(786,889),(780,766)]
BOW=[(1166,240),(1166,312),(1146,380),(1146,480),(1170,560),(1180,600),(1660,620),(1680,612),(1660,560),(1694,480),(1694,380),(1674,312),(1674,240)]
YO=lambda x:np.interp(abs(x-1420),[0,70,120,170,220,250,280],[257,259,267,277,293,304,314])
def bare(im): # drop the painted arch and carry the top of the windscreen frame up behind the new one
    a=np.array(im).astype(np.float32);k=np.zeros((1600,2840),np.uint8)
    for q in(PG,BOW):cv2.fillPoly(k,[np.round(np.array(q)*16).astype(np.int32)],255,cv2.LINE_AA,4)
    k=k.astype(np.float32)/255;X=np.arange(2840);r=np.random.RandomState(8);n=cv2.resize(r.rand(12,60).astype(np.float32),(560,100),interpolation=cv2.INTER_CUBIC)
    for x in range(1168,1673):
        y=int(round(float(YO(x))));a[205:y+5,x]=a[y+6:y+10,x].mean(0);a[205:y+5,x,:3]*=(.80+.16*n[(np.arange(205,y+5)-205)%100,x-1140])[:,None]*np.clip(.55+.45*(np.arange(205,y+5)-235)/40,.5,1)[:,None];k[205:y+6,x]=1 if a[y+6:y+10,x,3].min()>235 else 0
    for f in(0,1): # the brown seals carry on up and inwards until the canopy arch covers them
        A,B=(a[:,::-1],k[:,::-1]) if f else (a,k);y0=348;xo=int(np.argmax(A[y0,1130:1300,3]>200))+1130;pf=A[y0-2:y0+3,xo:xo+38].mean(0)
        for y in range(y0-1,218,-1):
            t=y0-y;c=xo+.26*t+.0020*t*t;i=int(c);w=c-i;q=pf.copy();q[1:]=pf[1:]*(1-w)+pf[:-1]*w;q[0,:3]=pf[0,:3];A[y,1120:i]=0;B[y,1120:i]=0;A[y,i:i+38]=q;A[y,i,3]=255*(1-w);B[y,i:i+38]=1
    a[...,3]*=k
    bk=np.zeros((1600,2840),np.uint8) # plain wall behind the corner bolts, so no sky shows between the fittings
    for f in(lambda x:x,lambda x:2839-x):cv2.fillPoly(bk,[np.array([(f(x),y) for x,y in((470,1120),(500,1050),(560,1000),(572,968),(640,944),(700,930),(700,1120))],np.int32)],1)
    w=(bk>0)&(a[...,3]<128);a[w]=(16,66,76,255);return Image.fromarray(a.clip(0,255).astype(np.uint8))
m=np.zeros((1600,2840),np.uint8);cv2.fillPoly(m,[np.round(np.array(PG)*16).astype(np.int32)],255,cv2.LINE_AA,4);m=cv2.GaussianBlur(m,(0,0),.6).astype(np.float32)/255
sh=cv2.GaussianBlur(np.roll(m,14,0),(0,0),13)*(1-m)*.55 # shadow the panel throws on the wall behind it
yy,xx=np.mgrid[0:1600,0:2840].astype(np.float32);sm=lambda t:np.clip(t,0,1)**2*(3-2*np.clip(t,0,1));fade=np.minimum(sm((xx-6)/110),sm((2834-xx)/110))*sm((1598-yy)/60)
MM=np.dstack([m*255,sh*255,fade*255,fade*0+255]).astype(np.float32)
def ld(n):
    a=Image.open(SRC+n+'.png');k=n[2:];z=(2840,1600) if k=='fw' else (2000,2600) if k[0]=='p' else (2400,1800);a=pre(a if a.size==z else a.resize(z,3));L=(a[...,:3]*np.array([.3,.59,.11],np.float32)).sum(2,keepdims=True);t=np.clip((a[...,:3]*.86+L*.14)*1.09+a[...,3:]/255*2,0,None);a[...,:3]=np.minimum(t,a[...,3:]);return a

def foot(im): # the old side boxes under the panel go; what is left is the dark of the footwell
    a=np.array(im).astype(np.float32);w=np.zeros((1600,2840),np.float32);w[1484:,834:926]=1;w[1484:,1908:2000]=1;w=cv2.GaussianBlur(w,(0,0),1.2)[...,None];w[:1482]=0
    t=np.repeat(a[:,940:941,:3],2840,1);t=cv2.GaussianBlur(t,(0,0),6);a[...,:3]=a[...,:3]*(1-w)+t*w;return Image.fromarray(a.clip(0,255).astype(np.uint8))
F0=bare(foot(F0));GL=pre(withglass());F1=pre(F0);GU=pre(withglass());FU=pre(F0)
def comp(n,k):
    s=ld(n)
    if k=='fw':f,fu,mm=F1,FU,MM/255;fd=np.ones_like(m)
    else:f,_=warp(GL,k);fu,_=warp(GU,k);mm,_=warp(MM,k);mm=np.clip(mm/255,0,1);fd=mm[...,2]
    M,S1=mm[...,:1]*(1 if k=='fw' else fd[...,None]),mm[...,1:2]
    gm=SRC+'G'+n+'.png'
    if os.path.exists(gm):
        q=Image.open(gm).convert('RGBA');q=q if q.size==(M.shape[1],M.shape[0]) else q.resize((M.shape[1],M.shape[0]),3);q=np.array(q)[...,3:].astype(np.float32)/255;M=M*(1-q);S1=S1*(1-q)
    s=s.copy();s[...,:3]*=1-S1
    u=fu*fd[...,None];o=s+u*(1-s[...,3:]/255) # arch and glass behind the walls
    return f*M+o*(1-M)
C={'r':(255,74,40),'g':(70,255,96),'y':(255,190,50)};LC=dict(ign='r',tank='r',ab1='g',ab2='g',genD='r',genA='r',fire='r',noz='g',hydB='y',hydM='y',vent='g',g1='g',f450='r',g3='g',u0='r',u1='r',u2='r',d0='g',d1='g',d2='g',gear='r',flap='g',brk='g')
def lamp(img,q,c,plain):
    q=np.array(q,np.float32);x0,y0=np.floor(q.min(0)).astype(int)-14;x1,y1=np.ceil(q.max(0)).astype(int)+14;H,W=img.shape[:2]
    if x0<0 or y0<0 or x1>W or y1>H:return None
    m=np.zeros((y1-y0,x1-x0),np.uint8);cv2.fillPoly(m,[np.round((cv2.convexHull(q)[:,0]-[x0,y0])*16).astype(np.int32)],255,cv2.LINE_AA,4);m=m.astype(np.float32)/255;p=img[y0:y1,x0:x1,:3].max(2);c=np.array(C[c],np.float32);gl=cv2.GaussianBlur(m,(0,0),5)*.55
    if plain:v=np.ones_like(m)*.9
    else:i=cv2.erode(m,np.ones((3,3)))>.9;lo,hi=np.percentile(p[i],45),np.percentile(p[i],99.3);v=np.clip((p-lo-(hi-lo)*.12)/max(6,(hi-lo)*.55),0,1)
    v=v[...,None];f=(c*.34)*(1-v)+(c*.5+255*.5)*v;return x0,y0,np.dstack([f*m[...,None]+c*(1-m[...,None]),np.maximum(m,gl)*255]).clip(0,255).astype(np.uint8)
def patch(D,E,bs,oth):
    H,W=D.shape[:2];x0=max(0,min(b[0] for b in bs)-16);y0=max(0,min(b[1] for b in bs)-16);x1=min(W,max(b[2] for b in bs)+16);y1=min(H,max(b[3] for b in bs)+22)
    if x1-x0<6 or y1-y0<6:return None
    d=np.abs(D[y0:y1,x0:x1]-E[y0:y1,x0:x1]).max(2);Y,X=np.mgrid[y0:y1,x0:x1].astype(np.float32)
    def ds(B):
        r=None
        for b in B:q=np.hypot(np.maximum(0,np.maximum(b[0]-X,X-b[2])),np.maximum(0,np.maximum(b[1]-Y,Y-b[3])))+.02*np.hypot(X-(b[0]+b[2])/2,Y-(b[1]+b[3])/2);r=q if r is None else np.minimum(r,q)
        return r
    me=ds(bs);ok=np.ones_like(me,bool)
    for o in oth:
        if o[0][0]>x1+20 or o[0][2]<x0-20 or o[0][1]>y1+20 or o[0][3]<y0-20:continue
        ok&=me<=ds(o)
    a=(d>9)&ok;a=cv2.morphologyEx(a.astype(np.uint8),cv2.MORPH_OPEN,np.ones((2,2)));a=cv2.dilate(a,np.ones((5,5)))*ok
    if a.sum()<20:return None
    a=cv2.GaussianBlur(a.astype(np.float32),(0,0),.8);ys,xs=np.where(a>.02);u0,v0,u1,v1=xs.min(),ys.min(),xs.max()+1,ys.max()+1;e=E[y0:y1,x0:x1][v0:v1,u0:u1].copy();al=np.clip(e[...,3:],1,255);e[...,:3]=e[...,:3]*255/al;e[...,3]*=a[v0:v1,u0:u1];return x0+u0,y0+v0,e.clip(0,255).astype(np.uint8)
def go(k,out=G):
    D=comp('D_'+k,k);S=[];w=W1[k];n='mnpit6' if k=='fw' else 'nc-'+k
    for tag in('F','C'):
        if not os.path.exists(SRC+f'{tag}_{k}.png'):continue
        E=comp(f'{tag}_{k}',k)
        for c,b in w['c'].items():
            if len(b)<2 or tag=='C' and len(b)<3:continue
            q=patch(D,E,b[:2] if tag=='F' else [b[0],b[2]],[v[:2] for z,v in w['c'].items() if z!=c and len(v)>1])
            if q:S.append((c+('2' if tag=='C' else ''),*q))
    for c,q in w['q'].items():
        r=lamp(D,q,LC[c],c[0] in'ud' and c[1:].isdigit())
        if r:S.append(('L_'+c,*r))
    un(D).save(out+n+'.webp',quality=82,alpha_quality=90,method=6)
    S.sort(key=lambda s:-s[3].shape[0]);WW=1400;x=y=H=0;P=[];M={}
    for c,X,Y,im in S:
        h,wd=im.shape[:2]
        if x+wd+2>WW:x=0;y+=H+2;H=0
        P.append((im,x,y));M[c]=[int(v) for v in(x,y,wd,h,X,Y)];x+=wd+2;H=max(H,h)
    if P:
        sh=Image.new('RGBA',(WW,y+H));[sh.paste(Image.fromarray(i),(a,b)) for i,a,b in P];sh.save(out+f'nd-{k}.webp',quality=86,alpha_quality=92,method=6)
    T={c:[round((min(q[0] for q in b[:2])+max(q[2] for q in b[:2]))/2),round((min(q[1] for q in b[:2])+max(q[3] for q in b[:2]))/2)] for c,b in w['c'].items()}
    print(k,len(S),os.path.getsize(out+n+'.webp')//1024,P and os.path.getsize(out+f'nd-{k}.webp')//1024);return{'m':M,'t':T}
if __name__=='__main__':
    ks=sys.argv[2].split(',') if len(sys.argv)>2 else ALL;fn='/home/claude/g430/mview.json';J=json.load(open(fn)) if os.path.exists(fn) else {}
    for k in ks:J[k]=go(k)
    json.dump(J,open(fn,'w'),separators=(',',':'))
