import csv,json,math,sys
R=sys.argv[1]
rd=lambda n:csv.DictReader(open(f'{R}/{n}.csv',encoding='utf8'))
def f(x):
    try:return float(x)
    except:return None
rw={}
for r in rd('runways'):
    a=[f(r[k]) for k in('le_latitude_deg','le_longitude_deg','he_latitude_deg','he_longitude_deg')]
    L=f(r['length_ft'])
    if r['closed']=='1' or not L or r['le_ident'].startswith('H'):continue
    if None in a or a[:2]==a[2:]:a=[]
    rw.setdefault(r['airport_ident'],[]).append([r['le_ident'],r['he_ident'],int(L)]+[round(v,4) for v in a])
fq={}
for r in rd('airport-frequencies'):
    m=f(r['frequency_mhz'])
    if m and 118<=m<137: fq.setdefault(r['airport_ident'],[]).append([r['type'][:5].upper(),round(m,3)])
nav=[]
for r in rd('navaids'):
    k='N' if r['type'].startswith('NDB') else 'V' if r['type'].startswith('VOR') else None
    m=f(r['frequency_khz']);la=f(r['latitude_deg']);lo=f(r['longitude_deg'])
    i=r['ident'].strip().upper()
    if not k or not m or la is None or not i.isalnum() or len(i)>5:continue
    v=f(r['magnetic_variation_deg'])
    nav.append([i,k,round(la,4),round(lo,4),r['name'][:22],r['iso_country'],round(m/1000,2) if k=='V' else m,v])
V=[(n[2],n[3],n[7]) for n in nav if n[1]=='V' and n[7] is not None]
g={}
for v in V:g.setdefault((int(v[0]//5),int(v[1]//5)),[]).append(v)
def var(la,lo):
    c=[]
    for s in(1,3,8):
        c=[v for i in range(-s,s+1) for j in range(-s,s+1) for v in g.get((int(la//5)+i,int(lo//5)+j),[])]
        if c:break
    return round(min(c,key=lambda v:(v[0]-la)**2+((v[1]-lo)*math.cos(math.radians(la)))**2)[2],1) if c else 0
out=[]
for r in rd('airports'):
    i=r['ident']
    if len(i)!=4 or not i.isalnum() or r['type'] not in('small_airport','medium_airport','large_airport') or i not in rw:continue
    if r['type']=='small_airport' and not(r['iso_country']=='US' and i[0] in 'KP'):continue
    la,lo=f(r['latitude_deg']),f(r['longitude_deg'])
    q=sorted(rw[i],key=lambda x:-x[2])[:5]
    out.append([i,'A',round(la,4),round(lo,4),r['name'][:30],(r['municipality'] or '')[:20]+' '+r['iso_region'][-2:],int(f(r['elevation_ft']) or 0),var(la,lo),q,fq.get(i,[])[:9]])
for n in nav:
    if n[7] is None:n[7]=var(n[2],n[3])
    out.append(n)
out.sort(key=lambda x:x[0])
s='[\n'+',\n'.join(json.dumps(o,separators=(',',':'),ensure_ascii=False) for o in out)+'\n]'
open('../db.json','w').write(s);print(len(out),len(s))
for o in out:
    if o[0] in('KLVK','KSQL','OAK','KTCY','SJC'):print(o)
