# cuts the main and nose gear doors out of the airframe skin, so they carry its paint. writes rend/mig-gear.json
import json,base64,numpy as np
from shapely.geometry import Polygon,Point
from shapely.ops import triangulate
import shapely
o=json.load(open('rend/mig.json'))['m'][0];d=lambda k,t,n:np.frombuffer(base64.b64decode(o[k]),t).reshape(-1,n)
P=d('p','<i2',3)/600.;N=d('n','i1',3)/127.;U=d('u','<i2',2)/8000.;I=d('i','<u4' if o.get('w') else '<u2',3)
# outlines in feet, nose is +x, right wing +z
LEG=[(-.74,4.60),(-.33,5.03),(.20,4.68),(.82,4.28),(1.26,3.90),(1.45,3.60),(1.62,3.22),(2.25,2.62),(2.56,2.53),(2.58,2.29),(1.62,2.29),(1.10,2.73),(-.13,4.0)]
def cut(poly,ax,keep,out):
    # poly in the plane given by the two axes ax; keep(tri) picks the skin that faces the right way; out is how far to lift it
    g=Polygon(poly);V=[];T=P[I];lo=np.array(g.bounds[:2]);hi=np.array(g.bounds[2:]);q=T[:,:,ax];m=(q.max(1)>=lo).all(1)&(q.min(1)<=hi).all(1)
    C=[i for i in np.nonzero(m)[0] if keep(T[i],N[I[i]].mean(0))];od=[a for a in(0,1,2) if a not in ax][0];sg=1 if od==2 else -1
    def top(x,y): # outermost skin at this spot
        A,B,D=(T[C][:,j][:,ax] for j in(0,1,2));dd=(B[:,1]-D[:,1])*(A[:,0]-D[:,0])+(D[:,0]-B[:,0])*(A[:,1]-D[:,1]);dd=np.where(abs(dd)<1e-9,1e-9,dd);u=((B[:,1]-D[:,1])*(x-D[:,0])+(D[:,0]-B[:,0])*(y-D[:,1]))/dd;v=((D[:,1]-A[:,1])*(x-D[:,0])+(A[:,0]-D[:,0])*(y-D[:,1]))/dd;h=(u>=-.001)&(v>=-.001)&(u+v<=1.001);z=u*T[C][:,0,od]+v*T[C][:,1,od]+(1-u-v)*T[C][:,2,od];return (z[h]*sg).max() if h.any() else None
    for i in C:
        t=T[i];c0=Polygon(t[:,ax])
        if c0.area<1e-7:continue
        ci=c0.intersection(g).representative_point() if c0.intersects(g) else None
        if ci is None or ci.is_empty:continue
        L_=np.linalg.solve(np.vstack([t[:,ax].T,np.ones(3)]),[ci.x,ci.y,1]);z=(L_@t[:,od])*sg;zt=top(ci.x,ci.y)
        if zt is not None and z<zt-.035:continue
        a=t[:,ax];tr=Polygon(a)
        if tr.area<1e-7:continue
        try:c=tr.intersection(g)
        except shapely.errors.GEOSException:continue
        for h in getattr(c,'geoms',[c]):
            if h.geom_type!='Polygon' or h.area<1e-6:continue
            r=list(h.exterior.coords)[:-1];M=np.linalg.inv(np.vstack([a.T,np.ones(3)]))
            w=[M@np.array([x,y,1]) for x,y in r];vs=[(k@t+(k@N[I[i]])*out,k@N[I[i]],k@U[I[i]]) for k in w]
            for j in range(1,len(vs)-1):
                e=[vs[0],vs[j],vs[j+1]];nn=np.cross(e[1][0]-e[0][0],e[2][0]-e[0][0])
                if nn@e[0][1]<0:e=[e[0],e[2],e[1]]
                V+=e
    return V
def pack(V):
    p=np.array([v[0] for v in V]);n=np.array([v[1] for v in V]);n/=np.linalg.norm(n,axis=1)[:,None]+1e-9;u=np.array([v[2] for v in V]);b=lambda a:base64.b64encode(a.tobytes()).decode()
    return {'p':b(np.round(p*1000).astype('<i2')),'n':b(np.round(n*127).astype('i1')),'u':b(np.round(u*8000).astype('<i2'))}
O={}
O['leg']=cut(LEG,[0,2],lambda t,n:n[1]<-.5 and 5.3<t[:,1].min() and t[:,1].max()<5.75,.012)
O['bay']=cut([(.92,4.06),(3.66,4.06),(3.66,5.33),(.92,5.33)],[0,1],lambda t,n:t[:,2].min()>.9 and t[:,2].max()<2.15 and n[2]>.3,.012)
NO=[(14.98,0),(15.44,.5),(18.6,.5),(18.86,.36),(18.98,0)]
O['nose']=cut(NO,[0,2],lambda t,n:n[1]<-.5 and t[:,1].max()<4.1,.012)
for k,v in O.items():q=np.array([a[0] for a in v]);print(k,len(v)//3,q.min(0).round(2),q.max(0).round(2))
json.dump({k:pack(v) for k,v in O.items()},open('rend/mig-gear.json','w'),separators=(',',':'));import os;print(os.path.getsize('rend/mig-gear.json'))
