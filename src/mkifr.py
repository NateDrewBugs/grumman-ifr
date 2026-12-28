import re
L=open('sim.js').read();s=open('ifr.src.js').read().replace('/*PLANE*/',open('plane.src.js').read()).replace('/*MIG*/',open('mig.src.js').read().replace('/*MNART*/',open('mnart.js').read()).replace('/*GEAR*/',open('gear.src.js').read())+open('msys.src.js').read().replace('/*MVIEW*/','const MV='+open('mview.json').read()+';'))
core=L[L.index('const $=i=>'):L.index('// flight\n')]
def r(a,b):
    global core
    assert core.count(a)==1,(core.count(a),a);core=core.replace(a,b)
r("const cv=$('cv'),X=cv.getContext('2d');let sc=2;","let cv,X,sc=2;const check=()=>{},draw=()=>{};")
r("const bc=document.createElement('canvas');let bk","let bc=document.createElement('canvas'),bk")
r("tc=document.createElement('canvas');tc.width=178;tc.height=115;let tk='';","_=0;let tc,tk='';")
seq='const seq=dt=>{'+L[L.index('if(S.tr)S.tm+=dt;const n=S.nav'):L.index('const tick=()=>')]
d=L[L.index('const draw=()=>{const w=cv'):L.index("const set=(i,t)=>")].replace('const draw=','const draw430=').replace('\ninst(v)}','}')
g=lambda a,b:L[L.index(a):L.index(b)]
h=g('const hold=(e','$(\'kn\').innerHTML')+g("document.querySelectorAll('.dial')","document.querySelectorAll('[data-c]')").replace("document.querySelectorAll","I.querySelectorAll").replace("act(e.dataset","ua(e.dataset")
open('ifr.js','w').write('{\n'+core+seq+d+s.replace('//HELPERS',h)+'}\n')
