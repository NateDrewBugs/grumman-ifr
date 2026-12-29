import glob
# builds site/ for GitHub Pages from index.html, sim.js and ifr.js
import shutil,re,time,os
b=open('index.html').read();k=b.index('<header id="hd"');v=time.strftime('%y%m%d%H%M')
head,body=b[:k],b[k:]
head=head.replace('<meta name="claude:viewport-fit-sides" content="cover">\n','').replace('name="claude:search"','name="description"')
body=body.replace('src="sim.js"',f'src="sim.js?v={v}"').replace("s.src='ifr.js'",f"s.src='ifr.js?v={v}'")
old=open('site/index.html').read();pre=old[:old.index('<title>')]
open('site/index.html','w').write(pre+head+'</head><body>\n'+body+'\n</body></html>\n')
for f in('sim.js','ifr.js','sw.js','engine-audio-2.js','jet-audio-2.js','rattle-1.js','boom-1.js','gun-1.js','plane-ao-14.js'):shutil.copy(f,'site/')
os.makedirs('site/rend',exist_ok=True)
for f in('bezel','screw','knob','metal','pad','leather','suburb','scrub','asph','crack','rubber'):shutil.copy(f'rend/{f}.webp','site/rend/')
shutil.copy('render_art.py','site/src/');shutil.copy('rend/a7.json','site/rend/');shutil.copy('rend/a7.webp','site/rend/')
for f in('cvn.json','cvn.webp','pit4.webp','lv-hook.webp','lv-gear.webp',*[f'snap-{k}.webp' for k in('fl3','l','bl','fr3','r','br','flu2','fru2','blu','bru')]):shutil.copy('rend/'+f,'site/rend/')
for f in('pit1','pit2','pit3','snap-fl','snap-fr','snap-fl2','snap-fr2','snap-flu','snap-fru'):
    if os.path.exists(f'site/rend/{f}.webp'):os.remove(f'site/rend/{f}.webp')
for f in('ifr.src.js','plane.src.js','mig.src.js','msys.src.js','mkifr.py','deploy.py','mnart.py','joinpit.py','mview.json','mnart.js','gear.src.js','mggear.py'):shutil.copy(f,'site/src/')

for q in [*glob.glob('site/rend/mi-*'),'site/rend/mipit.webp','site/rend/lv-mgr2.webp','site/rend/mjpit.webp','site/rend/lv-mgr3.webp','site/rend/mn-kit.webp','site/rend/mn-kit2.webp','site/rend/mnpit.webp',*glob.glob('site/rend/mt-*'),*glob.glob('site/rend/mj-*'),*glob.glob('site/rend/ms-*'),'site/rend/mnpit2.webp','site/rend/mnpit3.webp','site/rend/mnpit4.webp','site/rend/mnpit5.webp',*glob.glob('site/rend/na-*'),*glob.glob('site/rend/nb-*'),*glob.glob('site/rend/my-*'),*glob.glob('site/rend/mz-*'),*glob.glob('site/rend/mw-*'),*glob.glob('site/rend/mx-*'),*glob.glob('site/rend/mu-*'),*glob.glob('site/rend/mv-*')]:
    if os.path.exists(q):os.remove(q)
for f in('mig.json','mig.webp','mnpit6.webp','mn-kit3.webp','mn-glass.webp','mn-scale.webp','mn-grid.webp','mig-gear.json',*[f'nc-{k}.webp' for k in('fl','l','bl','fr','r','br','flu','fru','blu','bru','pl','pr','pa')],*[__import__('os').path.basename(f) for f in glob.glob('rend/nd-*.webp')]):shutil.copy('rend/'+f,'site/rend/')

import glob
for f in glob.glob('site/rend/mg*'):os.remove(f)
