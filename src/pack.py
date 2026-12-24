import json,os,glob
from PIL import Image
ix=json.load(open('t/index.json'));o={}
for k in ix['r']:
    lo,la=map(int,k.rsplit('_',1));a,b=lo//20*20,la//20*20
    im=o.setdefault((a,b),Image.new('L',(2400,2400)));im.paste(Image.open(f't/r{k}.png'),((lo-a)*120,(b+10-la)*120))
for f in glob.glob('t/r*.png'):os.remove(f)
R=[]
for (a,b),im in sorted(o.items()):im.save(f't/r{a}_{b}.png',optimize=True);R.append(f'{a}_{b}')
ix['r']=R;json.dump(ix,open('t/index.json','w'),separators=(',',':'))
print(len(R),len(ix['v']))
