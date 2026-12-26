# packs the A-7E model by 42manako (CC BY-NC 4.0) into a small file for the KSBO entrance: body, canopy, landing gear
import struct,json,io,base64,sys,numpy as np
from PIL import Image
b=open(sys.argv[1],'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);B=b[28+n:]
T={5126:('f4',4),5125:('u4',4),5123:('u2',2)};C={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def acc(i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];t,s=T[a['componentType']];c=C[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride',s*c)
    r=np.ndarray((a['count'],c),dtype='<'+t,buffer=B,offset=o,strides=(st,s));return np.array(r)
out=[];tc=[m['pbrMetallicRoughness'].get('baseColorTexture',{}).get('texCoord',0) for m in j['materials']];print('texcoord',tc)
k=46.1/2991.5
for mat,only in((0,(1,)),(1,(2,)),(0,(0,))):
    P=[];N=[];U=[]
    for mi,m in enumerate(j['meshes']):
        if mi not in only:continue
        for p in m['primitives']:
            if p['material']!=mat:continue
            a=p['attributes'];q=acc(a['POSITION']);nn=acc(a['NORMAL']);u=acc(a['TEXCOORD_%d'%tc[mat]])
            ix=acc(p['indices'])[:,0].astype(int) if 'indices' in p else np.arange(len(q))
            P.append(q[ix]);N.append(nn[ix]);U.append(u[ix])
    P=np.concatenate(P);N=np.concatenate(N);U=np.concatenate(U)
    # nose along +x, up +y, feet, wheels on zero
    P=np.stack([P[:,0],P[:,2]+434.5,P[:,1]],1)*k;N=np.stack([N[:,0],N[:,2],N[:,1]],1);o=np.arange(len(P)).reshape(-1,3)[:,::-1].ravel();P=P[o];N=N[o];U=U[o]
    if only==(0,):
        [print('gear',a,float(P[(P[:,0]>=a)&(P[:,0]<a+1.5)][:,1].min()) if ((P[:,0]>=a)&(P[:,0]<a+1.5)).any() else None) for a in np.arange(-6,17,1.5)]
    pq=np.round(P*600).astype('<i2');nq=np.round(N*127).astype('i1');uq=np.round(np.clip(U,-3.9,3.9)*8000).astype('<i2')
    V=np.concatenate([pq.astype(int),nq.astype(int),uq.astype(int)],1);V,ix=np.unique(V,axis=0,return_inverse=True)
    e=lambda a:base64.b64encode(a.tobytes()).decode()
    out.append({'p':e(V[:,:3].astype('<i2')),'n':e(V[:,3:6].astype('i1')),'u':e(V[:,6:].astype('<i2')),'i':e(ix.ravel().astype('<u2'))});print(len(V),len(ix),P.min(0),P.max(0),U.min(0),U.max(0))
json.dump({'by':'A-7E Corsair II (USA) by 42manako, sketchfab.com/42manako, CC BY-NC 4.0, resized','m':out},open('rend/a7.json','w'),separators=(',',':'))
v=j['bufferViews'][j['images'][0]['bufferView']];im=Image.open(io.BytesIO(B[v['byteOffset']:v['byteOffset']+v['byteLength']]));print(im.size,im.mode);im.convert('RGB').resize((1024,1024),1).save('rend/a7.webp',quality=80)
