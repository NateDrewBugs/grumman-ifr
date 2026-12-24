import zipfile,glob,os,json,re
import numpy as np
from PIL import Image
from shapely.geometry import shape,box
from shapely.strtree import STRtree
from shapely import make_valid
os.makedirs('../t',exist_ok=True)
ov=np.zeros((900,2160),np.uint8);R=[]
g={}
for z in glob.glob('srtm30/data/*.dem.zip'):
    n=os.path.basename(z)[:7].lower();lo=int(n[1:4])*(1 if n[0]=='e' else -1);la=int(n[5:7])*(1 if n[4]=='n' else -1)
    if la<=-60:continue
    Z=zipfile.ZipFile(z);m=[i for i in Z.namelist() if i.lower().endswith('.dem')][0]
    a=np.frombuffer(Z.read(m),'>i2');assert a.size==4800*6000,(n,a.size)
    a=a.reshape(6000,4800).astype(float);sea=(a==-9999)|(a==0)
    dz=z.replace('.dem.','.std.');D=zipfile.ZipFile(dz);d=np.frombuffer(D.read(D.namelist()[0]),'>i2').reshape(6000,4800).astype(float);d[d<0]=0
    f=np.maximum(a+1.7*d,0)*3.28084
    q=np.where(f<=9950,1+np.ceil(f/50),200+np.ceil((f-9950)/350));q=np.where(sea,0,np.clip(q,1,255)).astype(np.uint8)
    b=q.reshape(300,20,240,20).max((1,3));wet=sea.reshape(300,20,240,20).mean((1,3))>.5;b[wet]=0
    y0=(90-la)*6;x0=(lo+180)*6;ov[y0:y0+300,x0:x0+240]=b
    for i in range(5):
        for j in range(4):
            t=q[i*1200:(i+1)*1200,j*1200:(j+1)*1200]
            if (t>0).sum()>12:
                k=f'{lo+j*10}_{la-10-i*10}';Image.fromarray(t).save(f'../t/r{k}.png',optimize=True);R.append(k)
Image.fromarray(ov).save('../t/world.png',optimize=True)
L=lambda n:json.load(open(n+'.json'))['features']
def geoms(n,flt=lambda p:True,s=.0012):
    o=[]
    for f in L(n):
        if f['geometry'] and flt(f['properties']):
            h=shape(f['geometry']).simplify(s)
            if not h.is_valid:h=make_valid(h)
            for p in getattr(h,'geoms',[h]):
                if not p.is_empty:o.append((p,f['properties']))
    return o
pr=lambda p,*k:next((p[x] for x in k if p.get(x) is not None),None)
layers={'land':geoms('ne_10m_land'),'lake':geoms('ne_10m_lakes'),'urb':geoms('ne_10m_urban_areas',s=.004),
'riv':geoms('ne_10m_rivers_lake_centerlines',lambda p:(pr(p,'scalerank') or 0)<=8,.002),
'road':geoms('ne_10m_roads',lambda p:(pr(p,'type') or '') in('Major Highway','Beltway','Secondary Highway') and (pr(p,'scalerank') or 0)<=7,.002),
'bord':geoms('ne_10m_admin_1_states_provinces_lines',s=.002)+geoms('ne_10m_admin_0_boundary_lines_land',s=.002)}
tr={k:STRtree([g for g,_ in v]) for k,v in layers.items()}
pl=[(f['geometry']['coordinates'],f['properties']) for f in L('pl')]
V=[]
def flat(c):
    o=[];px=py=None
    for x,y in((round(a*1000),round(b*1000)) for a,b,*_ in c):
        if (x,y)!=(px,py):o+=[x,y] if px is None else [x-px,y-py];px,py=x,y
    return o
for lo in range(-180,180,20):
    for la in range(-60,90,20):
        B=box(lo,la,lo+20,la+20);d={}
        for k,v in layers.items():
            out=[]
            for i in tr[k].query(B):
                h=v[i][0].intersection(B);
                for p in getattr(h,'geoms',[h]):
                    if p.geom_type=='Polygon':
                        if p.area>2e-5:
                            for r in [p.exterior,*p.interiors]:
                                c=flat(r.coords)
                                if len(c)>6:out.append(c)
                    elif p.geom_type=='LineString':
                        c=flat(p.coords)
                        if len(c)>=4:out.append(c)
            if out:d[k]=out
        c=[[p['name'],round(x,3),round(y,3),p['scalerank']] for (x,y),p in pl if lo<=x<lo+20 and la<=y<la+20]
        if c:d['city']=c
        if d:
            k=f'{lo}_{la}';V.append(k);json.dump(d,open(f'../t/v{k}.json','w'),separators=(',',':'),ensure_ascii=False)
json.dump({'r':R,'v':V},open('../t/index.json','w'),separators=(',',':'))
S=lambda p:sorted((os.path.getsize(f)//1024,os.path.basename(f)) for f in glob.glob('../t/'+p))
for p in('r*.png','v*.json'):s=S(p);print(p,len(s),sum(x for x,_ in s)//1024,'MB',s[-4:])
print(S('world.png'))
