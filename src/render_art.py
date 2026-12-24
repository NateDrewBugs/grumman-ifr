# original cockpit and ground artwork, rendered from height maps with simple lighting (no photos)
import numpy as np,cv2
rng=np.random.default_rng(7)
def pn(n,b,seed,ax=1.,m=None):
    r=np.random.default_rng(seed);m=m or n;f=np.fft.fft2(r.normal(size=(m,n)));y=np.fft.fftfreq(m)[:,None]*m;x=np.fft.fftfreq(n)[None]*n;k=np.hypot(x*ax,y);k[0,0]=1
    z=np.real(np.fft.ifft2(f*k**(-b)*(k>.5)));return (z-z.mean())/z.std()
L=np.array([-.42,-.62,.66]);L/=np.linalg.norm(L);Hv=L+np.array([0,0,1]);Hv/=np.linalg.norm(Hv)
def shade(h,alb,spec,sh,refl=0,amb=.42):
    gy,gx=np.gradient(h);n=np.dstack([-gx,-gy,np.ones_like(h)]);n/=np.linalg.norm(n,axis=2,keepdims=True)
    d=np.clip(n@L,0,1);s=np.clip(n@Hv,0,1)**sh;ry=2*n[...,2]*n[...,1];env=np.clip(.5-ry*.9,0,1)**1.6
    return np.clip(np.asarray(alb)*(amb+.85*d)[...,None]+(spec*s+refl*env)[...,None],0,1)
def out(name,rgb,a=None,q=88,size=None):
    im=(np.clip(rgb,0,1)*255).astype(np.uint8)[...,::-1]
    if a is not None:im=np.dstack([im,(np.clip(a,0,1)*255).astype(np.uint8)])
    if size:im=cv2.resize(im,size,interpolation=cv2.INTER_AREA)
    cv2.imwrite(f'rend/{name}.webp',im,[cv2.IMWRITE_WEBP_QUALITY,q])
ss=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
# instrument bezel
N=1000;y,x=(np.mgrid[:N,:N]+.5)/N*2-1;r=np.hypot(x,y)*1.02
h=ss(1.0,.955,r)-.25*ss(.93,.9,r)-1.5*ss(.9,.845,r);h=cv2.GaussianBlur(h*30,(0,0),2)+pn(N,.4,3)*.05
c=shade(h,[.12,.12,.125],.5,26,.2);a=ss(1.0,.985,r)*ss(.838,.85,r)
ish=ss(.7,.86,np.hypot(x+.05,y+.075)*1.02)*(r<.846)*.75;rgb=np.where((r<.846)[...,None],0,c);out('bezel',rgb,np.maximum(a,ish*(r<.85)),90,(500,500))
# phillips screw in a countersunk washer
N=400;y,x=(np.mgrid[:N,:N]+.5)/N*2-1;r=np.hypot(x,y);t=.5;u,v=x*np.cos(t)+y*np.sin(t),-x*np.sin(t)+y*np.cos(t)
h=8*ss(.98,.9,r)-6*ss(.8,.74,r)+13*ss(.7,.5,r);cr=np.maximum(ss(.11,.07,abs(u))*ss(.44,.4,abs(v)),ss(.11,.07,abs(v))*ss(.44,.4,abs(u)));h=cv2.GaussianBlur(h-15*cr,(0,0),2.5)
c=shade(h,[.36,.365,.375],.75,18,.22,.3);c*=(1-.7*cr[...,None])*(1-.65*(ss(.68,.74,r)*ss(.84,.78,r))[...,None]);out('screw',c,ss(1,.94,r),92,(96,96))
# knurled knob
N=500;y,x=(np.mgrid[:N,:N]+.5)/N*2-1;r=np.hypot(x,y);th=np.arctan2(y,x);h=26*ss(1,.8,r)+np.cos(th*30)*2.4*ss(.72,.82,r)*ss(1,.95,r)-4*ss(.66,.6,r);h=cv2.GaussianBlur(h,(0,0),1.6)
out('knob',shade(h,[.13,.13,.135],.55,20,.16),ss(1,.96,r),92,(160,160))
# painted aluminium
N=512;f=pn(N,.25,5);g=pn(N,1.3,6);b=pn(N,.7,8,.12);h=f*.10+b*.12;c=shade(h,[.60,.61,.63],.10,12,.05,.40);c*=(1+.035*g+.03*f)[...,None];sp=rng.random((N,N));c[sp>.994]*=.72;c[sp<.004]*=1.2;out('metal',c,None,84)
# padded leather glareshield, as a strip: x along, y across the tube
W,Ht=2048,160;v=np.linspace(-1,1,Ht)[:,None]*np.ones((1,W));base=np.sqrt(np.clip(1-(v*.985)**2,0,1))*Ht*.5
cell=pn(W,1.15,11,1,1024)[:Ht*1];fine=pn(W,.6,12,1,1024)[:Ht];wv=pn(W,2.0,13,3,1024)[:Ht]
h=base+cell*1.0+fine*.28+wv*1.6;c=shade(h,[.105,.108,.115],.17,9,.10,.34);c*=(1-.55*ss(.45,1,v))[...,None];out('pad',c,None,88)
# ---- ground tiles ----
S=2048;px=.35  # metres per pixel before halving
def noise(b,s,sz=S):return pn(sz,b,s)
lawn=np.array([.365,.395,.285]);g1,g2,g3=noise(1.6,21),noise(1.0,22),noise(.4,23)
im=lawn*(1+.09*g1+.07*g2+.05*g3)[...,None];im+=(np.array([.10,.065,.045])*ss(.2,1.3,g1)[...,None])*.8
im=im.astype(np.float32)
def R(x0,y0,x1,y1,c,j=0):
    x0,y0,x1,y1=[int(round(q/px)) for q in(x0,y0,x1,y1)];x0,y0=max(x0,0),max(y0,0);p=im[y0:y1,x0:x1];p[:]=np.array(c)*(1+j*g3[y0:y1,x0:x1,None])
M=S*px;road=(.47,.47,.475)
def shadow(x0,y0,x1,y1,k=.55):
    x0,y0,x1,y1=[int(q/px) for q in(x0,y0,x1,y1)];im[max(y0,0):y1,max(x0,0):x1]*=k
def tree(cx,cy,rad):
    n=int(rad/px)+4;X,Y=int(cx/px),int(cy/px)
    if X-n-6<0 or Y-n-6<0 or X+n+8>=S or Y+n+8>=S:return
    yy,xx=np.mgrid[-n:n+1,-n:n+1];d=np.hypot(xx,yy)*px/rad+rng.normal(0,.07,xx.shape);s=im[Y-n+5:Y+n+6,X-n+5:X+n+6];s*=np.where(d<1,.55,1)[...,None]
    p=im[Y-n:Y+n+1,X-n:X+n+1];cc=np.array([.21,.29,.15])*rng.uniform(.8,1.25)*(1.05-.35*(xx+yy)/(2*n+1)*1.6)[...,None];p[d<1]=cc[d<1]
nx,ny=5,9;bw,bh=M/nx,M/ny
roofs=[(.55,.50,.45),(.62,.60,.58),(.45,.43,.42),(.60,.45,.36),(.72,.70,.66),(.50,.41,.35)]
for i in range(nx):
    for k in range(ny):
        x0,y0=i*bw,k*bh
        if (i,k) in((1,2),(3,6),(3,2)):
            R(x0+6,y0+5,x0+bw-6,y0+bh-5,(.50,.50,.50),.02);a0=x0+16;b0=y0+12;w0=bw*.55;h0=bh*.52;shadow(a0+5,b0+5,a0+w0+6,b0+h0+6);R(a0,b0,a0+w0,b0+h0,(.63,.625,.60),.04)
            for q in range(5):R(a0+8+q*14,b0+8,a0+12+q*14,b0+12,(.6,.6,.6))
            for q in range(16):
                if rng.random()<.75:R(x0+bw*.70+0,y0+9+q*3.4,x0+bw*.70+4.4,y0+10.9+q*3.4,rng.choice([.25,.8,.55])*np.array([1,1,1.02]))
                if rng.random()<.7:R(x0+bw*.82,y0+9+q*3.4,x0+bw*.82+4.4,y0+10.9+q*3.4,rng.choice([.2,.75,.5])*np.array([1.05,.95,.95]))
            continue
        lots=8;lw=(bw-10)/lots
        for q in range(lots):
            for s in(0,1):
                hx=x0+6+q*lw+rng.uniform(1.5,3);w0=rng.uniform(10,13);h0=rng.uniform(8.5,12);hy=y0+(13 if s==0 else bh-13-h0)+rng.uniform(-1,1.5);cc=np.array(roofs[rng.integers(6)])*rng.uniform(.88,1.1)
                R(hx+w0-3.4,(y0+4 if s==0 else hy+h0),hx+w0-.4,(hy if s==0 else y0+bh-4),(.62,.61,.59),.02);shadow(hx+2,hy+2,hx+w0+3,hy+h0+3);R(hx,hy,hx+w0,hy+h0/2,cc*1.12,.03);R(hx,hy+h0/2,hx+w0,hy+h0,cc*.82,.03)
for i in range(nx+1):R(i*bw-4.6,0,i*bw+4.6,M,road,.02)
for k in range(ny+1):R(0,k*bh-4,M,k*bh+4,road,.02)
R(0,0,M,8,road,.02);R(0,M-8,M,M,road,.02)
for _ in range(620):
    cx,cy=rng.uniform(4,M-4,2)
    if min(cx%bw,bw-cx%bw)>6.5 and min(cy%bh,bh-cy%bh)>5.5 and (int(cx//bw),int(cy//bh)) not in((1,2),(3,6),(3,2)):tree(cx,cy,rng.uniform(2,4.6))
out('suburb',im,None,80,(1024,1024))
# open country: dry grass, scrub, soil, clumps of trees
c0=np.array([.47,.465,.315]);g1,g2,g3,g4=noise(1.9,31),noise(1.25,32),noise(.55,33),noise(1.6,34)
im=(c0*(1+.10*g1+.08*g2+.05*g3)[...,None]).astype(np.float32);k=ss(.3,1.5,g4)[...,None];im=im*(1-k*.75)+np.array([.60,.54,.41])*(1+.06*g3)[...,None]*k*.75;k=ss(.1,1.4,-g4+.3*g2)[...,None];im=im*(1-k*.6)+np.array([.36,.41,.24])*(1+.09*g3)[...,None]*k*.6
px=.45;M=S*px
for _ in range(900):
    cx,cy=rng.uniform(5,M-5,2)
    if g4[int(cy/px),int(cx/px)]<-.15 or rng.random()<.10:tree(cx,cy,rng.uniform(2,5.5))
im=cv2.GaussianBlur(im,(0,0),.8);out('scrub',im,None,80,(1024,1024))
# contact sheet
S2=np.full((1100,1560,3),150,np.uint8)
def put(n,x,y,w,h,bg=165):
    i=cv2.imread(f'rend/{n}.webp',cv2.IMREAD_UNCHANGED);i=cv2.resize(i,(w,h),interpolation=cv2.INTER_AREA)
    if i.shape[2]==4:a=i[...,3:]/255.;i=(i[...,:3]*a+bg*(1-a)).astype(np.uint8)
    S2[y:y+h,x:x+w]=i
put('metal',0,0,512,300) if 0 else None
m=cv2.imread('rend/metal.webp');S2[0:512,0:512]=m
put('bezel',520,0,400,400);put('screw',930,0,96,96);put('knob',930,110,160,160);put('pad',0,520,1540,60);put('suburb',0,590,500,500);put('scrub',510,590,500,500)
s=cv2.imread('rend/suburb.webp')[200:680,200:680];S2[590:1070,1030:1510]=s;cv2.imwrite('rend/sheet.png',S2)
