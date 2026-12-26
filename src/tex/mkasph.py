# original, computer-made asphalt: grain (tiles about 9 ft) and sealed cracks (tiles about 90 ft)
import numpy as np,cv2
rng=np.random.default_rng(7)
def spec(n,lo,hi,b):
    f=np.fft.fftfreq(n)*n;r=np.hypot(f[:,None],f[None,:]);r[0,0]=1
    a=np.where((r>=lo)&(r<=hi),r**-b,0);z=np.fft.ifft2(np.fft.fft2(rng.standard_normal((n,n)))*a).real
    return z/z.std()
n=512
g=128+spec(n,2,20,1.0)*7+spec(n,20,120,.4)*8
st=np.zeros((n,n),np.float32)
for _ in range(9000):
    x,y=rng.integers(0,n,2);r=rng.choice([1,1,1,2,2,3]);v=float(rng.normal(0,30))
    for dx in(-n,0,n):
        for dy in(-n,0,n):
            if -4<x+dx<n+4 and -4<y+dy<n+4:cv2.ellipse(st,(int(x+dx),int(y+dy)),(int(r),max(1,int(r*.7))),float(rng.uniform(0,180)),0,360,v,-1,cv2.LINE_AA)
g+=cv2.GaussianBlur(np.pad(st,4,mode='wrap'),(0,0),.6)[4:-4,4:-4]*.9
cv2.imwrite('../rend/asph.webp',np.clip(g,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,72])
n=1024
c=np.full((n,n),150,np.float32)+spec(n,1,12,1.1)*9+spec(n,12,90,.8)*5
m=np.zeros((n,n),np.uint8);hair=np.zeros((n,n),np.uint8)
def walk(img,x,y,a,l,w,j,br=0):
    pts=[(x,y)]
    b=a
    for _ in range(int(l/6)):
        b+=rng.normal(0,j);b+=(a-b)*.12;x+=np.cos(b)*6;y+=np.sin(b)*6;pts.append((x,y))
        if br and rng.random()<br:walk(img,x,y,b+rng.choice([-1,1])*rng.uniform(.5,1.2),l*rng.uniform(.1,.3),max(1,w-1),j)
    P=np.array(pts)
    for dx in(-n,0,n):
        for dy in(-n,0,n):cv2.polylines(img,[np.round((P+[dx,dy])*8).astype(np.int32)],False,255,w,cv2.LINE_AA,3)
# transverse cracks run right across, longitudinal ones wander along the seams
for y in(130,410,655,900):walk(m,-20,y+rng.integers(-40,40),0,n+60,int(rng.choice([2,3])),.16,.012)
for x in(230,700):walk(m,x,rng.integers(0,n),np.pi/2,rng.uniform(400,700),2,.14,.012)
for _ in range(26):walk(hair,*rng.integers(0,n,2),rng.uniform(0,6.28),rng.uniform(60,260),1,.35,.05)
# patches of newer asphalt
pt=np.zeros((n,n),np.float32)
for x,y,w,h,v in((60,470,190,110,-14),(560,60,120,250,-10),(760,740,210,120,14)):cv2.rectangle(pt,(x,y),(x+w,y+h),v,-1);cv2.rectangle(pt,(x,y),(x+w,y+h),v-26,2)
c+=cv2.GaussianBlur(pt,(0,0),1.2)
s=cv2.GaussianBlur(m,(0,0),.8).astype(np.float32)/255;h=hair.astype(np.float32)/255
hal=cv2.GaussianBlur(m,(0,0),7).astype(np.float32)/255
c=c*(1-s*.6)*(1-h*.3)-hal*8
cv2.imwrite('../rend/crack.webp',np.clip(c,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,74])
print(cv2.imread('../rend/crack.webp').mean(),cv2.imread('../rend/asph.webp').mean())
# tire rubber: long soft streaks
n=512;r=np.zeros((n,256),np.float32)
for _ in range(420):
    x=int(np.clip(rng.normal(128,46),2,253));y=rng.integers(0,n);l=rng.integers(60,330);w=int(rng.choice([1,2,2,3]));v=rng.uniform(20,75)
    t=np.zeros_like(r);e=x+rng.normal(0,3)
    for dy in(-n,0,n):cv2.line(t,(x,int(y+dy)),(int(e),int(y+dy+l)),1.,w,cv2.LINE_AA)
    r=255-(255-r)*(1-t*v/255)
r=cv2.GaussianBlur(np.vstack([r,r,r]),(0,0),sigmaX=.7,sigmaY=5)[n:2*n]
cv2.imwrite('../rend/rubber.webp',np.clip(r,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,70])
a=[cv2.resize(cv2.imread('../rend/%s.webp'%k),(512,512)) for k in('asph','crack','rubber')];cv2.imwrite('/tmp/tx.png',np.hstack(a))
