{
const $=i=>document.getElementById(i),R=Math.PI/180,N3=x=>((x%360)+360)%360,D8=x=>N3(x+180)-180,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),pad=(n,l=3)=>String(n).padStart(l,'0');
// geometry, nautical miles
const dist=(a,b)=>{const s=Math.sin((b.la-a.la)*R/2)**2+Math.cos(a.la*R)*Math.cos(b.la*R)*Math.sin((b.lo-a.lo)*R/2)**2;return 6880.13*Math.asin(Math.sqrt(Math.min(1,s)))};
const brg=(a,b)=>N3(Math.atan2(Math.sin((b.lo-a.lo)*R)*Math.cos(b.la*R),Math.cos(a.la*R)*Math.sin(b.la*R)-Math.sin(a.la*R)*Math.cos(b.la*R)*Math.cos((b.lo-a.lo)*R))/R);
const dest=(a,t,d)=>{const x=d/3440.065,p=a.la*R,q=Math.asin(Math.sin(p)*Math.cos(x)+Math.cos(p)*Math.sin(x)*Math.cos(t*R));return{la:q/R,lo:D8(a.lo+Math.atan2(Math.sin(t*R)*Math.sin(x)*Math.cos(p),Math.cos(x)-Math.sin(p)*Math.sin(q))/R)}};
let DB=[],BY={};
const load=rows=>{DB=rows.map(r=>r[1]=='A'?{id:r[0],t:'A',la:r[2],lo:r[3],nm:r[4],ct:r[5],el:r[6],v:r[7],rw:r[8],fq:r[9]}:{id:r[0],t:r[1],la:r[2],lo:r[3],nm:r[4],ct:r[5],f:r[6],v:r[7]});DB.sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);BY={'':DB};for(const t of 'AVN')BY[t]=DB.filter(x=>x.t==t)};
const lower=(l,s)=>{let a=0,b=l.length;while(a<b){const m=a+b>>1;l[m].id<s?a=m+1:b=m}return a};
const match=(p,t='')=>{const l=BY[t],x=l[lower(l,p)];return x&&x.id.startsWith(p)?x.id:null};
const exact=(id,t='')=>{const l=BY[t];let i=lower(l,id),b=null,d=1e9;for(;l[i]&&l[i].id==id;i++){const q=dist(S,l[i]);if(q<d){d=q;b=l[i]}}return b};
let nc={};
const near=(t,n=9)=>{const k=t+n;if(nc[k]&&Date.now()-nc[k].at<900)return nc[k].l;const c=Math.cos(S.la*R),l=[];for(const x of BY[t]){const y=Math.abs(x.la-S.la);if(y>3.4||(t=='A'&&x.rw[0][2]<2000))continue;const z=D8(x.lo-S.lo)*c;if(Math.abs(z)<3.4)l.push([y*y+z*z,x])}l.sort((a,b)=>a[0]-b[0]);const o=l.slice(0,n).map(x=>x[1]);nc[k]={at:Date.now(),l:o};return o};
// practice approaches
const apps=a=>{const o=[];a.rw.filter(r=>r.length>3&&r[2]>=2400).slice(0,3).forEach((r,i)=>{const A={la:r[3],lo:r[4]},B={la:r[5],lo:r[6]};for(const[n,th,c]of[[r[1],B,brg(B,A)],[r[0],A,brg(A,B)]]){if(!i&&r[2]>=3500){let h=0;for(const q of a.id+n)h=(h*31+q.charCodeAt(0))%40;o.push({nm:'ILS '+n,n,th,c,ap:a,f:+(108.1+Math.floor(h/2)*.2+(h%2)*.05).toFixed(2)})}o.push({nm:'GPS '+n,n,th,c,ap:a})}});return o.sort((x,y)=>x.nm<y.nm?1:-1)};
const fixes=(p,tr)=>{const f=(id,ro,q)=>({id,t:'I',ro,pr:p,...q}),b=N3(p.c+180),o=[];if(tr!='VECTORS')o.push(f('IA'+p.n,'IAF',dest(dest(p.th,b,10),b+(tr=='IA'+p.n+' LEFT'?-60:60),5)),f('IF'+p.n,'IF',dest(p.th,b,10)));o.push(f('FF'+p.n,'FAF',dest(p.th,b,5)),f('RW'+p.n,'MAP',p.th),f('MH'+p.n,'MAHP',dest(p.th,p.c,8)));return o};
const TR=p=>['VECTORS','IA'+p.n+' LEFT','IA'+p.n+' RIGHT'];

let S,E={},lesson=null;
const RNG=[.5,1,2,5,10,20,35,50,100,200,500],GR={NAV:['nav','map','terr','com','pos','sat'],WPT:['apt','rwy','frq','app','ndb','vor'],AUX:['plan','util','set1','set2'],NRST:['napt','nndb','nvor']},GN=Object.keys(GR);
const reset=(w,o={})=>{const a=exact2(w)||DB[0];S={la:a.la,lo:a.lo,hdg:60,trk:60,alt:a.el+3000,sel:Math.round((a.el+3000)/100)*100,gs:120,sp:1,pz:false,nav_ap:false,g:0,pg:[0,0,0,0],ov:[],st:{},com:[122.8,119],vl:[113.9,114.6],tc:0,src:'GPS',crs:60,obs:false,susp:false,fp:[],nav:null,cat:[[exact2('KSQL'),exact2('OAK'),exact2('KLVK')].filter(Boolean)],w:{A:a,V:null,N:null},rw:0,ai:0,rg:4,trg:3,tv:0,ti:false,ta:0,dcl:0,pan:null,fl:['DTK','DIS','GS','TRK','BRG','ETE'],msgs:[],mu:0,tm:0,tr:false,scl:0,sp8:false,comap:0,trip:0,t0:Date.now(),arm:null,idt:false,sq:false,toast:'',tt:0,plan:[a,null],...o};nc={};S.w.V=near('V')[0]||BY.V[0];S.w.N=near('N')[0]||BY.N[0];S.mv=a.v||0};
const exact2=id=>BY[''][lower(DB,id)]?.id==id?BY[''][lower(DB,id)]:null;
const ev=k=>{E[k]=(E[k]||0)+1};
const toast=s=>{S.toast=s;S.tt=Date.now()+2500},msg=s=>{if(!S.msgs.some(m=>m.s==s)){S.msgs.unshift({s,r:false});S.msgs.length=Math.min(9,S.msgs.length)}};
const top=()=>S.ov[S.ov.length-1],open=(n,q={})=>{const o={n,c:-1,...q};S.ov.push(o);return o},back=()=>S.ov.pop();
const page=()=>GR[GN[S.g]][S.pg[S.g]],cur=()=>{const t=top();if(t)return t;const n=page();return S.st[n]||(S.st[n]={n,c:-1})},vn=()=>cur().n;
const mag=t=>{const m=Math.round(N3(t-S.mv))%360;return pad(m||360)+'°'},fd=d=>(d<100?d.toFixed(1):Math.round(d))+'nm',ft=h=>{if(!isFinite(h)||h>99)return'__:__';const s=Math.round(h*3600);return s<3600?pad(Math.floor(s/60),2)+':'+pad(s%60,2):Math.floor(s/3600)+'h'+pad(Math.floor(s%3600/60),2)};
const f3=(f,c)=>c?f.toFixed(3):f.toFixed(2);
const lastApt=()=>{for(let i=S.fp.length;i--;)if(S.fp[i].t=='A')return S.fp[i];return S.nav?.to.t=='A'?S.nav.to:near('A')[0]||S.w.A};
const appr=()=>S.fp.find(w=>w.pr)?.pr;
// navigation solution
const sol=()=>{const n=S.nav;if(!n)return null;const d=dist(S,n.to),b=brg(S,n.to);let c;if(S.obs)c=N3(S.crs+S.mv);else if(n.vtf)c=n.to.pr.c;else{const l=dist(n.from,n.to);if(l<.05)c=b;else{const x=dist(n.from,S)*Math.cos(D8(brg(n.from,S)-brg(n.from,n.to))*R);c=x<l-.5?brg(dest(n.from,brg(n.from,n.to),Math.max(0,x)),n.to):N3(brg(n.to,n.from)+180)}}const a=D8(b-c)*R;return{d,b,c,x:d*Math.sin(a),to:Math.cos(a)>=0}}; // x>0: course is to the right
const phase=()=>{const a=appr(),n=S.nav;if(n&&a&&S.act&&(['FAF','MAP'].includes(n.to.ro))&&!S.susp){const f=S.fp.find(w=>w.ro=='FAF');if(n.to.ro=='MAP'||dist(S,f)<2)return['APR',.3]}const L=S.fp.length>1?S.fp.filter(w=>w.t=='A'):[];if(n&&(n.to.t=='A'&&dist(S,n.to)<30||L.some(w=>dist(S,w)<30)))return['TERM',1];return['ENR',5]};
const scale=()=>{const p=phase()[1];return S.scl?Math.min(p,[0,5,1,.3][S.scl]):p};
let lc={};
const vsig=()=>{const f=S.vl[0],a=appr();let L=a&&a.f==f?a:null;const k=f+'|'+(S.fp.length)+Math.floor(Date.now()/4000);if(!L){if(lc.k!=k){lc={k,v:null};if(f<112)for(const x of near('A',40)){const m=apps(x).find(p=>p.f==f);if(m&&dist(S,x)<25){lc.v=m;break}}}L=lc.v}if(L){const d=dist(S,L.th);if(d<30){const an=dest(L.th,L.c,1.2),x=D8(brg(S,an)-L.c);const h=S.alt-L.ap.el;return{id:'I-'+L.ap.id.slice(-3),loc:1,c:L.c,x:cl(x/2.5,-1,1),to:Math.abs(x)<90,gs:d>.2&&d<20&&Math.abs(x)<30?cl((3-Math.atan(h/(d*6076+1000))/R)/.7,-1,1):null}}}
const v=near('V',30).find(q=>q.f==f&&dist(S,q)<120);if(!v)return null;const b=brg(S,v),c=N3(S.crs+(v.v||S.mv)),a2=D8(b-c),to=Math.abs(a2)<90,e=to?a2:D8(180-a2);return{id:v.id,c,x:cl(e/10,-1,1),to,gs:null,v}};
const cdi=()=>{if(S.src=='GPS'){const s=sol();return s?{x:cl(s.x/scale(),-1,1),to:s.to,c:s.c,gs:null,id:S.nav.to.id}:null}return vsig()};
// plan operations
const go=(to,from,q={})=>{S.nav={to,from:from||{la:S.la,lo:S.lo},i:S.fp.indexOf(to),...q};S.susp=false;S.obs=false;S.al=null;if(!q.vtf&&S.nav_ap===false&&!S.manual)S.nav_ap=true};
const fix=()=>{if(S.nav){S.nav.i=S.fp.indexOf(S.nav.to);if(S.nav.i<0&&!S.nav.dt)S.nav=null}if(!S.nav&&S.fp.length>1)go(S.fp[1],S.fp[0]);if(!appr())S.act=false};
const direct=w=>{const f=S.fp.find(x=>x.id==w.id&&Math.abs(x.la-w.la)<.01);go(f||w,null,{dt:1});if(w.ro)S.act=true;S.ov=[];S.g=0;S.pg[0]=0;ev('direct')};
const leg=i=>{if(i>0){go(S.fp[i],S.fp[i-1]);if(S.fp[i].ro)S.act=true;ev('leg')}else if(i==0)direct(S.fp[0])};
const cancel=()=>{if(S.fp.length>1){let b=1,m=1e9;for(let i=1;i<S.fp.length;i++){const a=S.fp[i-1],c=S.fp[i],q=dist(S,a)+dist(S,c)-dist(a,c);if(q<m){m=q;b=i}}go(S.fp[b],S.fp[b-1])}else S.nav=null;S.ov=[];ev('cancel')};
const rmApp=()=>{S.fp=S.fp.filter(w=>!w.ro);fix()};
const vtf=()=>{const f=S.fp.find(w=>w.ro=='FAF');if(!f)return toast('No approach loaded');S.act=true;go(f,dest(f,N3(f.pr.c+180),30),{vtf:1});S.nav_ap=false;S.hsel=S.hdg;S.ov=[];ev('vtf')};
const actApp=()=>{const f=S.fp.find(w=>w.ro);if(!f)return toast('No approach loaded');if(f.ro=='FAF')return vtf();S.act=true;go(f,null,{dt:1});S.ov=[];ev('actapp')};
const loadApp=(p,tr,act)=>{const f=fixes(p,tr);S.fp=S.fp.filter(w=>!w.ro);if(!S.fp.includes(p.ap))S.fp.push(p.ap);let i=S.fp.lastIndexOf(p.ap);S.fp.splice(i+1,0,...f);if(p.f&&S.vl[0]!=p.f)S.vl[1]=p.f;if(S.fp.length>1&&!S.nav)go(S.fp[1],S.fp[0]);fix();S.act=false;ev('loadapp');S.ov=[{n:'fpl',c:-1,l:'fp'}];if(act)actApp()};
const next=()=>{const n=S.nav,i=S.fp.indexOf(n.to);if(i<0||i>=S.fp.length-1)return;let j=i+1;const w=S.fp[j];S.nav={to:w,from:n.to,i:j};S.al=null;ev('seq')};
const swapCdi=()=>{S.src=S.src=='GPS'?'VLOC':'GPS';ev('cdi')};
// identifier entry
const CH='KLMNOPQRSTUVWXYZ0123456789ABCDEFGHIJ';
const idT=(o,d,t)=>{const e=o.e||(o.e={x:'',p:0,t});const c=e.x[e.p],i=c?CH.indexOf(c):-1;const q=c?CH[(i+d+36)%36]:d>0?'K':'J',p=e.x.slice(0,e.p)+q;e.x=match(p,e.t)||p};
const idM=(o,d)=>{const e=o.e;e.p=cl(e.p+d,0,Math.min(4,e.x.length))};
const idE=o=>{const w=exact(o.e.x,o.e.t);if(!w){toast('No match found');return null}o.e=null;return w};
const li=(o,n,d)=>{o.c=cl(o.c+d,0,n-1)};
const standby=f=>{if(f>=118)S.com[1]=f;else S.vl[1]=f;toast(f3(f,f>=118)+' in standby');ev('stby')};
const listOf=o=>o.l=='fp'?S.fp:S.cat[o.k];
// drawing, 240 x 128 grid
const cv=$('cv'),X=cv.getContext('2d');let sc=2;
const W='#f4f4ee',G='#5dea6b',C='#66d9f5',M='#ff70dc',Y='#ffe95a',K='#000',GY='#9fb0b8';
const T=(x,y,s,c=W,z=8,al='left')=>{X.fillStyle=c;X.font=`${z}px "Share Tech Mono",ui-monospace,Menlo,monospace`;X.textAlign=al;X.fillText(s,x,y)};
const B=(x,y,w,h,c)=>{X.fillStyle=c;X.fillRect(x,y,w,h)},O=(x,y,w,h,c=GY)=>{X.strokeStyle=c;X.lineWidth=.6;X.strokeRect(x,y,w,h)};
const H1=(x,y,s,on,c=W,z=8,al='left')=>{if(on){X.font=`${z}px "Share Tech Mono",ui-monospace,Menlo,monospace`;const w=X.measureText(s||' ').width+2,l=al=='right'?x-w+1:al=='center'?x-w/2:x-1;B(l,y-z+.8,Math.max(w,5),z+1,'#e8f6ff');T(x,y,s,'#041018',z,al)}else T(x,y,s,c,z,al)};
const ident=(o,x,y,id,on,z=8)=>{if(on&&o.e){X.font=`${z}px "Share Tech Mono",ui-monospace,Menlo,monospace`;const w=X.measureText('0').width;T(x,y,o.e.x.padEnd(5,'_'),C,z);B(x+w*o.e.p,y-z+.8,w,z+1,'#e8f6ff');T(x+w*o.e.p,y,o.e.x[o.e.p]||'_','#041018',z)}else H1(x,y,id||'_____',on,C,z)};
const title=s=>{T(150,15,s,C,8,'center')};
const rows=(o,l,y,n,f)=>{const c=Math.max(0,o.c),s=cl(c-n+2,0,Math.max(0,l.length-n));l.slice(s,s+n).forEach((r,i)=>f(r,y+i*11,i+s==o.c,i+s))};
const popup=(l,c)=>{const n=Math.min(7,l.length),h=n*10+8,y=62-h/2;B(66,y,168,h,'#06222e');O(66,y,168,h,W);const s=cl(c-n+2,0,Math.max(0,l.length-n));l.slice(s,s+n).forEach((t,i)=>H1(72,y+11+i*10,t,i+s==c))};
const fld={DTK:()=>{const s=sol();return s?mag(s.c):'___°'},TRK:()=>mag(S.trk),GS:()=>Math.round(S.gs)+'kt',DIS:()=>{const s=sol();return s?fd(s.d):'__._'},BRG:()=>{const s=sol();return s?mag(s.b):'___°'},ETE:()=>{const s=sol();return s?ft(s.d/S.gs):'__:__'},XTK:()=>{const s=sol();return s?Math.abs(s.x).toFixed(2)+'nm':'__._'},ALT:()=>Math.round(S.alt/10)*10+'ft'},FK=Object.keys(fld);
const legT=()=>{const n=S.nav;return n?S.obs?'OBS '+pad(S.crs)+'° '+n.to.id:n.dt?'D→ '+n.to.id:n.vtf?'vtf → '+n.to.id:(n.from.id||'')+' → '+n.to.id:'_____ → _____'};
// terrain and base map tiles
const Q={r:new Set,v:new Set,d:{},n:0,w:null};
const px=async u=>{const f=await fetch(u);if(!f.ok)throw 0;const b=await f.blob();let i;try{i=await createImageBitmap(b,{colorSpaceConversion:'none'})}catch{i=await createImageBitmap(b)}const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0);const d=x.getImageData(0,0,c.width,c.height).data,o=new Uint8Array(c.width*c.height);for(let j=0;j<o.length;j++)o[j]=d[j*4];return o};
const tile=(k,f)=>{const e=Q.d[k];if(e){e.at=Date.now();if(e.v||e.busy||Date.now()-e.t<8000)return e.v}const n=Q.d[k]={busy:1,t:Date.now(),at:Date.now()};f().then(v=>{n.v=v;n.busy=0;Q.n++;const l=Object.keys(Q.d);if(l.length>24){l.sort((a,b)=>Q.d[a].at-Q.d[b].at);for(const q of l.slice(0,l.length-24))if(q!='w')delete Q.d[q]}}).catch(()=>{n.busy=0});return undefined};
const elev=(la,lo)=>{const a=Math.floor(la/20)*20,o=Math.floor(lo/20)*20,k=o+'_'+a;if(!Q.r.has(k))return Q.r.size?0:-1;const t=tile('r'+k,()=>px('t/r'+k+'.png'));if(!t)return-1;const v=t[Math.min(2399,Math.floor((a+20-la)*120))*2400+Math.min(2399,Math.floor((lo-o)*120))];return v<=200?Math.max(0,v-1)*50:9950+(v-200)*350};
const bc=document.createElement('canvas');let bk='',bo=null;
const base=(x,y,w,h,ctr,rg,k,cs)=>{const cx=x+w/2,cy=y+h/2,off=bo?[D8(bo.lo-ctr.lo)*60*cs*k,-(bo.la-ctr.la)*60*k]:[1e9,0],key=[rg,S.dcl,w,h,sc,Q.n].join();if(key!=bk||Math.abs(off[0])>w*.22||Math.abs(off[1])>h*.22){bk=key;bo={la:ctr.la,lo:ctr.lo};off[0]=off[1]=0;const Wd=w*1.5,Hd=h*1.5;bc.width=Math.ceil(Wd*sc);bc.height=Math.ceil(Hd*sc);const c=bc.getContext('2d'),LAND='#0b0e0a',SEA='#0c3f73';c.setTransform(sc,0,0,sc,0,0);c.fillStyle=LAND;c.fillRect(0,0,Wd,Hd);const hy=Hd/2/k/60,hx=Wd/2/k/60/cs;
if(rg>=200){const t=tile('w',()=>px('t/world.png'));if(t){const s=1.5;c.fillStyle=SEA;for(let j=0;j<Hd;j+=s){const la=ctr.la+(Hd/2-j)/k/60,r=Math.floor((90-la)*6);if(r<0||r>899)continue;let st=-1;for(let i=0;i<=Wd+s;i+=s){const q=Math.floor((D8(ctr.lo+(i-Wd/2)/k/60/cs)+180)*6)%2160,sea=i<=Wd&&!t[r*2160+q];if(sea&&st<0)st=i;if(!sea&&st>=0){c.fillRect(st,j,i-st,s+.3);st=-1}}}}}
else{const L=[],n=Math.ceil(hx/10)+1;for(let i=-n;i<=n;i++)for(let j=-1;j<=1;j++){const o=Math.floor(D8(ctr.lo+i*20)/20)*20,a=Math.floor((ctr.la+20*j)/20)*20,kk=o+'_'+a,dl=D8(o+10-ctr.lo);if(Math.abs(dl)-10>hx||Math.abs(a+10-ctr.la)-10>hy||L.some(q=>q.k==kk))continue;L.push({k:kk,dl,o,a,d:Q.v.has(kk)?tile('v'+kk,()=>fetch('t/v'+kk+'.json').then(f=>{if(!f.ok)throw 0;return f.json()})):Q.v.size?{}:undefined})}
const each=(f)=>L.forEach(q=>q.d&&f(q)),path=(q,n)=>{c.beginPath();for(const l of q.d[n]||[]){let X0=0,Y0=0,u=0,v=0,m=0;for(let i=0;i<l.length;i+=2){X0+=l[i];Y0+=l[i+1];const a=Wd/2+(q.dl+X0/1000-q.o-10)*60*cs*k,b=Hd/2-(Y0/1000-ctr.la)*60*k;if(!m++)c.moveTo(a,b);else if(Math.abs(a-u)+Math.abs(b-v)<.5&&i<l.length-2)continue;else c.lineTo(a,b);u=a;v=b}}};
each(q=>{const l=Wd/2+(q.dl-10)*60*cs*k,t=Hd/2-(q.a+20-ctr.la)*60*k;c.fillStyle=SEA;c.fillRect(l,t,1200*cs*k+.3,1200*k+.3)});
each(q=>{path(q,'land');c.fillStyle=c.strokeStyle=LAND;c.lineWidth=.4;c.fill('evenodd');c.stroke()});
if(S.dcl<1)each(q=>{path(q,'urb');c.fillStyle='#4b4722';c.fill('evenodd')});
each(q=>{path(q,'lake');c.fillStyle=SEA;c.fill('evenodd')});
const ln=(n,s,w)=>each(q=>{path(q,n);c.strokeStyle=s;c.lineWidth=w;c.stroke()});if(S.dcl<1){ln('riv','#2b6fae',.6);if(rg<=50)ln('road','#8f8b84',.7)}c.setLineDash([3,2]);ln('bord','#8b9aa1',.6);c.setLineDash([]);
if(S.dcl<1){c.font='6.5px "Share Tech Mono",ui-monospace,Menlo,monospace';const mr=rg<=10?11:rg<=20?8:rg<=50?6:3,got=[];each(q=>[...(q.d.city||[])].sort((a,b)=>a[3]-b[3]).forEach(t=>{if(t[3]>mr)return;const a=Wd/2+(q.dl+t[1]-q.o-10)*60*cs*k,b=Hd/2-(t[2]-ctr.la)*60*k;if(a<0||b<0||a>Wd||b>Hd||got.some(g=>Math.abs(g[0]-a)<38&&Math.abs(g[1]-b)<9))return;got.push([a,b]);c.fillStyle='#d2bf86';c.fillRect(a-1,b-1,2,2);c.fillText(t[0],a+3,b+7)}))}}}
X.imageSmoothingEnabled=true;X.drawImage(bc,cx+off[0]-w*.75,cy+off[1]-h*.75,w*1.5,h*1.5)};
// terrain page
const TRG=[1,2,5,10,25,50,100],tc=document.createElement('canvas');tc.width=178;tc.height=115;let tk='';
const terr=()=>{const v=S.tv,rg=TRG[S.trg],ox=89,oy=v?104:60,rad=v?92:48,key=[v,rg,Math.round(S.trk),Math.round(S.alt/20),S.la.toFixed(3),S.lo.toFixed(3),Q.n,S.ti].join();if(key!=tk){tk=key;const c=tc.getContext('2d'),im=c.createImageData(178,115),d=im.data,cs=Math.cos(S.la*R),st=Math.sin(S.trk*R),ct=Math.cos(S.trk*R);for(let j=0;j<115;j++)for(let i=0;i<178;i++){const f=(oy-j-.5)/rad*rg,s=(i+.5-ox)/rad*rg,p=(j*178+i)*4;let q=[0,0,0];if(S.ti);else if(v&&(f<0||Math.abs(s)>f*1.732||f*f+s*s>rg*rg));else{const e=elev(S.la+(f*ct-s*st)/60,D8(S.lo+(f*st+s*ct)/60/cs)),a=S.alt-e;q=e<0?[70,70,78]:e==0?q:a<=100?[215,30,38]:a<=1000?[232,204,40]:q}d[p]=q[0];d[p+1]=q[1];d[p+2]=q[2];d[p+3]=255}c.putImageData(im,0,0)}
X.imageSmoothingEnabled=false;X.drawImage(tc,61,1,178,115);X.imageSmoothingEnabled=true;const cx=61+ox,cy=1+oy;X.strokeStyle='#cfd8dc';X.lineWidth=.6;const a0=v?-Math.PI*5/6:0,a1=v?-Math.PI/6:7;for(const f of[1,.5]){X.beginPath();X.arc(cx,cy,rad*f,a0,a1);X.stroke()}if(v){X.beginPath();for(const a of[a0,a1]){X.moveTo(cx,cy);X.lineTo(cx+rad*Math.cos(a),cy+rad*Math.sin(a))}X.stroke()}
X.fillStyle=W;X.strokeStyle='#000';X.beginPath();X.moveTo(cx,cy-5);X.lineTo(cx+4,cy+4);X.lineTo(cx,cy+2);X.lineTo(cx-4,cy+4);X.closePath();X.fill();X.stroke();
const bx=(x,y,w,t,c=W,al)=>{B(x,y,w,10,'#000c');T(al?x+w-2:x+2,y+8,t,c,8,al)};bx(61,1,42,'TERRAIN',C);bx(cx-24,1,48,'TRK '+mag(S.trk));bx(190,1,49,Math.round(S.alt/20)*20+'ft G',W,'right');bx(61,106,30,rg+'nm');bx(209,95,30,"-100'",'#ff6a70','right');bx(204,106,35,"-1000'",Y,'right');if(S.ti)bx(cx-28,60,56,'TER INHB',Y)};
const ahead=()=>{S.ta=0;if(S.ti)return;const a=near('A')[0];if(a&&dist(S,a)<5&&S.alt-a.el<2000)return;let m=1e9;for(let i=0;i<=10;i++){const p=dest(S,S.trk,S.gs/60*i/10),e=elev(p.la,p.lo);if(e>0)m=Math.min(m,S.alt+cl(S.sel-S.alt,-72*i,72*i)-e)}S.ta=m<=100?2:m<=500?1:0;if(S.ta==2&&!S.tw){S.tw=1;toast('TERRAIN AHEAD. PULL UP');ev('terr')}if(!S.ta)S.tw=0};
const drawMap=(x,y,w,h,ctr,rg,big)=>{X.save();X.beginPath();X.rect(x,y,w,h);X.clip();const cx=x+w/2,cy=y+h/2,k=h/2/rg*.9,cs=Math.cos(ctr.la*R),P=p=>[cx+D8(p.lo-ctr.lo)*60*cs*k,cy-(p.la-ctr.la)*60*k];const dy=rg/60*1.3,dx=dy*w/h/cs;base(x,y,w,h,ctr,rg,k,cs);
if(rg<=100&&S.dcl<3){let c=0;for(const q of DB){if(Math.abs(q.la-ctr.la)>dy||Math.abs(D8(q.lo-ctr.lo))>dx)continue;const[a,b]=P(q),A=q.t=='A';if(A?(rg>10&&q.rw[0][2]<(rg>35?8000:rg>20?5000:3000))||S.dcl>1:rg>50||S.dcl>0||(q.t=='N'&&rg>20))continue;if(++c>70)break;X.strokeStyle=A?C:q.t=='V'?G:M;X.lineWidth=.9;X.beginPath();if(A){X.arc(a,b,2,0,7);X.moveTo(a-3.2,b);X.lineTo(a+3.2,b)}else if(q.t=='V'){X.rect(a-2,b-2,4,4)}else X.arc(a,b,1.4,0,7);X.stroke();if(rg<=20)T(a+4,b+3,q.id,GY,6.5);if(A&&rg<=5)for(const r of q.rw)if(r.length>3){const[u,v]=P({la:r[3],lo:r[4]}),[e,f]=P({la:r[5],lo:r[6]});X.strokeStyle=W;X.beginPath();X.moveTo(u,v);X.lineTo(e,f);X.stroke()}}}
const line=(a,b,c,l)=>{X.strokeStyle=c;X.lineWidth=l;X.beginPath();X.moveTo(...P(a));X.lineTo(...P(b));X.stroke()};
S.fp.forEach((f,i)=>{if(i)line(S.fp[i-1],f,W,.8)});if(S.nav&&!S.obs)line(S.nav.from,S.nav.to,M,1.6);if(S.nav&&S.obs)line(dest(S.nav.to,S.crs+S.mv,60),dest(S.nav.to,S.crs+S.mv+180,60),M,1.6);
[...S.fp,...(S.nav?[S.nav.to]:[])].forEach(f=>{const[a,b]=P(f);B(a-1.5,b-1.5,3,3,W);T(a+4,b-2,f.id,W,7)});
const[a,b]=P(S);X.save();X.translate(a,b);X.rotate(S.trk*R);X.fillStyle=W;X.beginPath();X.moveTo(0,-5);X.lineTo(4,4);X.lineTo(0,2);X.lineTo(-4,4);X.fill();X.restore();
if(S.pan&&big){X.strokeStyle=Y;X.lineWidth=1;X.beginPath();X.moveTo(cx-5,cy);X.lineTo(cx+5,cy);X.moveTo(cx,cy-5);X.lineTo(cx,cy+5);X.stroke()}T(x+2,y+h-3,rg+'nm',W,7);T(x+3,y+8,'N↑',GY,7);X.restore()};
const aHead=(o,t)=>{title(t);const a=S.w.A;ident(o,66,28,a.id,o.c==0,10);T(234,28,a.ct,GY,7,'right');T(66,38,a.nm,W,7)};
const nrst=t=>({cnt:()=>near(t).length*2,draw:o=>{title(t=='A'?'NEAREST AIRPORT':t=='V'?'NEAREST VOR':'NEAREST NDB');T(66,25,'WPT   BRG    DIS',GY,7);T(234,25,t=='A'?'COM':'FREQ',GY,7,'right');const l=near(t),h=Math.max(0,Math.floor(o.c/2)),s=cl(h-3,0,Math.max(0,l.length-5));l.slice(s,s+5).forEach((w,i)=>{const y=37+i*16.5,q=(i+s)*2;H1(66,y,w.id,o.c==q,C);T(98,y,mag(brg(S,w)));T(130,y,fd(dist(S,w)));const f=nf(w);H1(234,y,f?t=='N'?f+'':f3(f,t=='A'):'---',o.c==q+1,G,8,'right');if(t=='A')T(66,y+7,(w.rw[0][2])+'ft '+w.nm.slice(0,24),GY,6.5)});if(!l.length)T(150,60,'None within 200nm',W,8,'center')},ent:o=>{if(o.c<0)return;const w=near(t)[o.c>>1];if(!w)return;if(o.c%2){const f=nf(w);if(f&&t!='N')standby(f)}else{S.w[t]=w;S.g=1;S.pg[1]=t=='A'?0:t=='N'?4:5;o.c=-1;ev('info')}},sel:o=>near(t)[o.c>>1]?.id});
const nf=w=>w.t=='A'?(w.fq.find(f=>/TWR|CTAF/.test(f[0]))||w.fq.find(f=>/UNIC|A\/D|AFIS|RDO/.test(f[0]))||w.fq[0]||[])[1]:w.f;
const nvp=(t,nm)=>({idt:t,cnt:()=>t=='V'?2:1,draw:o=>{const w=S.w[t];title(nm);ident(o,66,32,w.id,o.c==0,10);T(234,32,w.ct,GY,8,'right');T(66,46,w.nm);T(66,62,'LAT/LON',GY,7);T(110,62,ll(w));T(66,76,'BRG '+mag(brg(S,w))+'   DIS '+fd(dist(S,w)));T(66,92,'FREQ',GY,7);H1(110,92,t=='V'?f3(w.f):w.f+' kHz',o.c==1,G,10)},ent:o=>{if(o.c==1)standby(S.w[t].f)}});
const ll=p=>(p.la>=0?'N':'S')+Math.floor(Math.abs(p.la))+'°'+pad((Math.abs(p.la)%1*60).toFixed(2),5)+"' "+(p.lo>=0?'E':'W')+pad(Math.floor(Math.abs(p.lo)))+'°'+pad((Math.abs(p.lo)%1*60).toFixed(2),5)+"'";
const comA=()=>{const l=S.fp.filter(w=>w.t=='A');if(!l.length)l.push(lastApt());return l};
const setw=(k,v)=>k?v:v;
const H={
nav:{cnt:()=>6,draw:o=>{const s=sol(),d=s?cl(s.x/scale(),-1,1):0;for(let i=-5;i<=5;i++)if(i){X.fillStyle=W;X.beginPath();X.arc(150+i*14,22,1.2,0,7);X.fill()}B(149.5,14,1,16,GY);if(s){B(150+d*70-1.5,12,3,20,M);X.fillStyle=M;X.beginPath();s.to?(X.moveTo(150,15),X.lineTo(154,21),X.lineTo(146,21)):(X.moveTo(150,29),X.lineTo(154,23),X.lineTo(146,23));X.fill()}T(80,39,scale()+'nm',GY,6.5,'center');T(220,39,scale()+'nm',GY,6.5,'center');T(150,51,legT(),M,11,'center');S.fl.forEach((f,i)=>{const x=66+i%3*58,y=60+Math.floor(i/3)*28;O(x-2,y,55,25,'#3c5866');H1(x+1,y+8,f,o.c==i,GY,7);T(x+50,y+21,fld[f](),W,11,'right')})},edit:(o,d)=>{S.fl[o.c]=FK[(FK.indexOf(S.fl[o.c])+d+FK.length)%FK.length];ev('field')}},
map:{cnt:()=>1,draw:()=>{drawMap(61,1,178,115,S.pan||S,RNG[S.rg],1);const s=sol();B(178,2,60,31,'#000b');T(181,10,'WPT '+(S.nav?S.nav.to.id:'____'),M,7);T(181,20,'DTK '+(s?mag(s.c):'___'),W,7);T(181,30,'DIS '+(s?fd(s.d):'__._'),W,7);if(S.pan){B(62,2,100,11,'#000b');T(64,10,mag(brg(S,S.pan))+' '+fd(dist(S,S.pan))+' '+(pick()?.id||''),Y,7);const e=elev(S.pan.la,S.pan.lo);B(62,13,50,10,'#000b');T(64,21,'ELEV '+(e<0?'---':e+'ft'),Y,7)}},push:o=>{S.pan=S.pan?null:{la:S.la,lo:S.lo};o.c=-1},big:(o,d)=>{if(!S.pan)return true;S.pan=dest(S.pan,d>0?90:270,RNG[S.rg]*.07)},small:(o,d)=>{if(!S.pan)return true;S.pan=dest(S.pan,d>0?0:180,RNG[S.rg]*.07)},clr:()=>{if(S.pan)S.pan=null;else{S.dcl=(S.dcl+1)%4;toast('Declutter '+(S.dcl?'-'+S.dcl:'off'))}},ent:()=>{const w=S.pan&&pick();if(w&&w.t!='I'){S.w[w.t]=w;S.g=1;S.pg[1]=w.t=='A'?0:w.t=='N'?4:5;S.pan=null}}},
terr:{draw:()=>terr(),menu:()=>open('menu',{c:0,it:[[S.tv?'View 360°?':'View 120°?',()=>{S.tv^=1;ev('tv')}],[S.ti?'Enable Terrain?':'Inhibit Terrain?',()=>{S.ti=!S.ti}]]})},
com:{cnt:()=>1+comA()[S.comap%comA().length].fq.length,draw:o=>{title('NAV/COM');const a=comA()[S.comap%comA().length];H1(66,28,a.id+' '+a.nm.slice(0,22),o.c==0,C);if(!a.fq.length)T(66,50,'No frequencies in data');rows({c:o.c-1},a.fq,42,7,(f,y,on)=>{T(66,y,f[0],W);H1(234,y,f3(f[1],1),on,G,8,'right')})},edit:(o,d)=>{if(o.c==0)S.comap=(S.comap+d+comA().length)%comA().length;else li(o,H.com.cnt(),d)},ent:o=>{if(o.c>0)standby(comA()[S.comap%comA().length].fq[o.c-1][1])}},
pos:{draw:()=>{title('POSITION');[['TRK',mag(S.trk)],['GS',Math.round(S.gs)+' kt'],['ALT',Math.round(S.alt)+' ft'],['POSN',ll(S)],['UTC',new Date().toISOString().slice(11,19)]].forEach((r,i)=>{T(66,32+i*13,r[0],GY);T(104,32+i*13,r[1])});const a=near('A')[0];if(a)T(66,104,'FROM '+a.id+'  '+mag(brg(a,S))+'  '+fd(dist(a,S)),C)}},
sat:{draw:()=>{title('SATELLITE STATUS');T(66,28,'3D NAV',G);T(130,28,'EPE 23ft  DOP 1.1',W,7);[7,9,8,5,9,6,8,4,7].forEach((h,i)=>{B(68+i*18,100-h*7,11,h*7,G);T(73+i*18,110,pad([2,5,7,13,15,18,24,29,30][i],2),W,7,'center')})}},
apt:{idt:'A',cnt:()=>1,draw:o=>{aHead(o,'AIRPORT LOCATION');const a=S.w.A;[['POSN',ll(a)],['ELEV',a.el+' ft'],['BRG',mag(brg(S,a))],['DIS',fd(dist(S,a))],['APR',apps(a)[0]?.nm.slice(0,3)||'VFR']].forEach((r,i)=>{T(66,52+i*13,r[0],GY);T(98,52+i*13,r[1])})}},
rwy:{idt:'A',cnt:()=>2,draw:o=>{const a=S.w.A,r=a.rw[S.rw%a.rw.length];drawMap(150,42,88,74,a,1.4);aHead(o,'AIRPORT RUNWAY');T(66,54,'RUNWAY',GY,7);H1(66,65,r[0]+'-'+r[1],o.c==1,W,10);T(66,80,r[2]+' ft')},edit:(o,d)=>{if(o.c==1)S.rw=(S.rw+d+S.w.A.rw.length)%S.w.A.rw.length}},
frq:{idt:'A',cnt:()=>1+S.w.A.fq.length,draw:o=>{aHead(o,'AIRPORT FREQUENCY');if(!S.w.A.fq.length)T(66,56,'No frequencies in data');rows({c:o.c-1},S.w.A.fq,50,6,(f,y,on)=>{T(66,y,f[0]);H1(234,y,f3(f[1],1),on,G,8,'right')})},edit:(o,d)=>li(o,H.frq.cnt(),d),ent:o=>{if(o.c>0)standby(S.w.A.fq[o.c-1][1])}},
app:{idt:'A',cnt:()=>2,draw:o=>{aHead(o,'AIRPORT APPROACH');const l=apps(S.w.A);if(!l.length)return T(66,60,'No practice approaches');const p=l[S.ai%l.length];T(66,54,'APR',GY,7);H1(66,65,p.nm,o.c==1,W,10);TR(p).forEach((t,i)=>T(66,79+i*10,t,GY,7));T(150,54,'FINAL',GY,7);T(150,65,mag(p.c),W,10);if(p.f){T(150,79,'LOC',GY,7);T(150,90,f3(p.f),G,10)}},edit:(o,d)=>{const n=apps(S.w.A).length;if(o.c==1&&n)S.ai=(S.ai+d+n)%n}},
ndb:nvp('N','NDB'),vor:nvp('V','VOR'),
plan:{cnt:()=>2,draw:o=>{title('TRIP PLANNING');const[a,b]=S.plan;T(66,32,'FROM',GY);ident(o,100,32,a?.id,o.c==0);T(66,46,'TO',GY);ident(o,100,46,b?.id,o.c==1);if(a&&b){const d=dist(a,b);T(66,66,'DTK '+mag(brg(a,b)));T(150,66,'DIS '+fd(d));T(66,80,'GS  '+S.gs+'kt');T(150,80,'ETE '+ft(d/S.gs));T(66,94,'ESA not in database',GY,7)}},edit:(o,d)=>idT(o,d,''),ent:o=>{if(o.e){const w=idE(o);if(w){S.plan[o.c]=w;o.c=1}}}},
util:{cnt:()=>2,draw:o=>{title('UTILITY');T(66,34,'TIMER',GY);const t=Math.floor(S.tm);T(110,34,pad(Math.floor(t/60),2)+':'+pad(t%60,2),W,11);H1(66,50,S.tr?'Stop?':'Start?',o.c==0);H1(110,50,'Reset?',o.c==1);T(66,72,'TRIP',GY);T(110,72,fd(S.trip));T(66,86,'AVG GS',GY);T(110,86,S.gs+'kt')},ent:o=>{if(o.c==0)S.tr=!S.tr;if(o.c==1)S.tm=0}},
set1:{cnt:()=>1,draw:o=>{title('SETUP 1');T(66,34,'CDI SCALE',GY);H1(150,34,['Auto','5.0nm','1.0nm','0.3nm'][S.scl],o.c==0);T(66,50,'CURRENT',GY);T(150,50,scale()+'nm');T(66,66,'MAG VAR',GY);T(150,66,Math.abs(S.mv).toFixed(0)+'°'+(S.mv>=0?'E':'W'))},edit:(o,d)=>{S.scl=(S.scl+d+4)%4}},
set2:{cnt:()=>1,draw:o=>{title('SETUP 2');T(66,34,'COM SPACING',GY);H1(150,34,S.sp8?'8.33 kHz':'25.0 kHz',o.c==0)},edit:()=>{S.sp8=!S.sp8}},
napt:nrst('A'),nndb:nrst('N'),nvor:nrst('V'),
dto:{cnt:()=>4,draw:o=>{title('SELECT DIRECT-TO WAYPOINT');const w=o.e?exact(o.e.x):o.w;ident(o,66,30,o.w?.id,o.c==0,11);if(w){T(234,30,w.ct||'',GY,7,'right');T(66,41,w.nm||'Fix',W,7);T(66,55,'BRG '+mag(brg(S,w))+'  DIS '+fd(dist(S,w)))}T(66,71,'FPL',GY,7);H1(92,71,o.f==null?'_____':S.fp[o.f]?.id,o.c==1);T(66,83,'NRST',GY,7);H1(92,83,o.r==null?'_____':near('A')[o.r]?.id,o.c==2);H1(150,103,'Activate?',o.c==3,W,10,'center')},edit:(o,d)=>{if(o.c==0)idT(o,d,'');if(o.c==1&&S.fp.length){o.f=o.f==null?0:cl(o.f+d,0,S.fp.length-1);o.w=S.fp[o.f]}if(o.c==2&&near('A').length){o.r=o.r==null?0:cl(o.r+d,0,near('A').length-1);o.w=near('A')[o.r]}},ent:o=>{if(o.c<3){if(o.e){const w=idE(o);if(!w)return;o.w=w;ev('ident')}if(o.w)o.c=3}else if(o.w)direct(o.w)},menu:()=>open('menu',{c:0,it:[['Cancel Direct-To NAV?',cancel]]}),clr:o=>back(),push:()=>back(),sel:o=>o.w?.id},
fpl:{cnt:o=>listOf(o).length+1,draw:o=>{const l=listOf(o);title(o.l=='fp'?'ACTIVE FLIGHT PLAN':'FLIGHT PLAN '+pad(o.k+1,2));T(66,26,'WAYPOINT',GY,7);T(176,26,'DTK',GY,7);T(234,26,'DIS',GY,7,'right');rows(o,[...l,null],38,7,(w,y,on,i)=>{const act=o.l=='fp'&&S.nav&&l.indexOf(S.nav.to)==i;if(act)T(60,y,'▸',M,8);if(on&&o.e)ident(o,68,y,'',1);else{H1(68,y,w?w.id:'_____',on,act?M:C);if(w?.ro)T(102,y,{IAF:'iaf',IF:'if',FAF:'faf',MAP:'map',MAHP:'mahp'}[w.ro],GY,7);if(w&&i){T(176,y,mag(brg(l[i-1],w)));T(234,y,dist(l[i-1],w).toFixed(1),W,8,'right')}}})},small:(o,d)=>{if(o.c<0){S.ov.pop();o.l=='fp'?open('cat'):open('fpl',{l:'fp'});return}idT(o,d,'')},ent:o=>{if(o.e){const w=idE(o);if(w){listOf(o).splice(o.c,0,w);o.c++;if(o.l=='fp')fix();ev('add')}}},clr:o=>{const l=listOf(o);if(o.c<0)return back();const w=l[o.c];if(!w)return o.c=-1;open('ask',{c:0,tx:w.ro?'Remove approach?':'Remove '+w.id+'?',yes:()=>{if(w.ro)rmApp();else{const i=o.c;l.splice(i,1);if(o.l=='fp'){if(S.nav&&S.nav.to==w&&l.length>1)go(l[Math.max(1,Math.min(i,l.length-1))],l[Math.max(1,Math.min(i,l.length-1))-1]);else if(S.nav&&S.nav.to==w)S.nav=null;fix()}}o.c=Math.min(o.c,l.length);ev('del')}})},menu:o=>{if(o.l!='fp')return;open('menu',{c:0,it:[['Activate Leg?',()=>{const c=o.c;if(c<0||!S.fp[c])return toast('Highlight a waypoint first');open('ask',{c:0,tx:'Activate leg to '+S.fp[c].id+'?',yes:()=>leg(c)})}],['Invert Flight Plan?',()=>{S.fp=S.fp.filter(w=>!w.ro).reverse();S.nav=null;fix();ev('inv')}],['Copy Flight Plan?',()=>{S.cat.push(S.fp.filter(w=>!w.ro));toast('Copied to '+pad(S.cat.length,2))}],['Remove Approach?',rmApp],['Delete Flight Plan?',()=>open('ask',{c:0,tx:'Delete all waypoints?',yes:()=>{S.fp=[];S.nav=null;S.act=false;ev('delfp')}})]]})}},
cat:{cnt:()=>S.cat.length,draw:o=>{title('FLIGHT PLAN CATALOG');if(!S.cat.length)T(66,40,'No stored flight plans');rows(o,S.cat,34,7,(p,y,on,i)=>H1(66,y,pad(i+1,2)+'  '+(p.length?p[0].id+' / '+p[p.length-1].id:'empty'),on))},small:(o,d)=>{if(o.c<0){back();open('fpl',{l:'fp'})}else li(o,S.cat.length,d)},ent:o=>{if(S.cat[o.c])open('fpl',{l:'c',k:o.c,c:0})},clr:()=>back(),menu:o=>{const k=o.c,need=f=>()=>{if(!S.cat[k]?.length)return toast('Highlight a flight plan first');f()},act=r=>need(()=>{S.fp=[...S.cat[k]];if(r)S.fp.reverse();S.nav=null;S.act=false;fix();S.ov=[{n:'fpl',c:-1,l:'fp'}];ev('actfp')});open('menu',{c:0,it:[['Activate Flight Plan?',act(0)],['Invert & Activate FPL?',act(1)],['Create New Flight Plan?',()=>{if(S.cat.length>18)return toast('Catalog full');S.cat.push([]);open('fpl',{l:'c',k:S.cat.length-1,c:0});ev('newfp')}],['Delete Flight Plan?',()=>S.cat[k]&&open('ask',{c:0,tx:'Delete plan '+pad(k+1,2)+'?',yes:()=>{S.cat.splice(k,1);o.c=-1}})]]})},sel:o=>S.cat[o.c]&&pad(o.c+1,2)},
menu:{list:1,cnt:o=>o.it.length,draw:o=>{title('PAGE MENU');rows(o,o.it,36,7,(r,y,on)=>H1(70,y,r[0],on))},ent:o=>{const f=o.it[o.c][1];back();f()},menu:()=>back(),sel:o=>o.it[o.c][0]},
ask:{list:1,cnt:()=>2,draw:o=>{B(70,38,160,48,'#06222e');O(70,38,160,48,W);T(150,54,o.tx,W,8,'center');H1(120,74,'Yes',o.c==0,W,10,'center');H1(180,74,'No',o.c==1,W,10,'center')},ent:o=>{back();if(o.c==0)o.yes();else o.no?.()},sel:o=>o.c?'No':'Yes'},
proc:{list:1,cnt:()=>3,draw:o=>{title('PROCEDURES');PR.forEach((r,i)=>H1(70,38+i*13,r,o.c==i));T(66,88,'APR',GY,7);const a=appr();T(90,88,a?a.ap.id+' '+a.nm:'None loaded')},ent:o=>{if(o.c==0)vtf();else if(o.c==1)actApp();else{const a=lastApt(),l=apps(a);if(!l.length)return toast(a.id+' has no practice approach');open('sela',{c:0,a,l,s:0})}},menu:()=>open('menu',{c:0,it:[['Remove Approach?',()=>{rmApp();ev('rmapp')}]]}),sel:o=>PR[o.c]},
sela:{list:1,cnt:o=>[o.l.length,3,2][o.s],draw:o=>{title(o.a.id+' APPROACH');const p=o.p;if(o.s==0)rows(o,o.l,34,7,(q,y,on)=>H1(70,y,q.nm+(q.f?'  '+f3(q.f):''),on));else{T(70,30,p.nm,C,10);if(o.s==1){T(70,44,'TRANSITIONS',GY,7);rows(o,TR(p),57,4,(q,y,on)=>H1(70,y,q,on))}else{T(70,46,'TRANS '+o.tr);H1(105,80,'Load?',o.c==0,W,10,'center');H1(190,80,'Activate?',o.c==1,W,10,'center')}}},ent:o=>{if(o.s==0){o.p=o.l[o.c];o.s=1;o.c=0}else if(o.s==1){o.tr=TR(o.p)[o.c];o.s=2;o.c=0}else{const a=o.c==1,f=()=>loadApp(o.p,o.tr,a);o.p.f?open('ask',{c:0,tx:'GPS is for monitoring only. OK?',yes:f}):f()}},clr:o=>{if(o.s){o.s--;o.c=0}else back()},sel:o=>o.s==0?o.l[o.c].nm:o.s==1?TR(o.p)[o.c]:['Load?','Activate?'][o.c]},
obs:{list:1,cnt:()=>1,draw:o=>{title('SELECT OBS COURSE');H1(150,64,pad(S.crs)+'°',1,W,20,'center');T(150,84,'Small knob 1°, large knob 10°',GY,7,'center')},big:(o,d)=>setC(d*10),small:(o,d)=>setC(d),ent:()=>{back();ev('obsok')},clr:()=>back(),push:()=>back()},
msg:{list:1,cnt:()=>1,draw:()=>{title('MESSAGES');if(!S.msgs.length)T(70,44,'No messages');S.msgs.slice(0,7).forEach((m,i)=>T(66,32+i*12,m.s,i?W:Y,7))},clr:()=>back()}};
const PR=['Activate Vector-To-Final?','Activate Approach?','Select Approach?'],setC=d=>{S.crs=((S.crs+d-1+720)%360)+1};
const pick=()=>{let b=null,m=RNG[S.rg]*.08;for(const q of[...S.fp,...near('V',20),...near('A',40),...DB.filter(q=>Math.abs(q.la-S.pan.la)<.3&&Math.abs(q.lo-S.pan.lo)<.4)]){const d=dist(S.pan,q);if(d<m){m=d;b=q}}return b};
// keys
const tune=(big,d)=>{ev('tune');if(S.tc==0){let f=S.com[1];if(big)f=118+((Math.floor(f+1e-6)-118+d+19)%19)+(f%1);else{const st=S.sp8?.005:.025,n=Math.round(1/st),m=Math.floor(f+1e-6);f=m+((Math.round((f-m)/st)+d+n)%n)*st}S.com[1]=+f.toFixed(3)}else{let f=S.vl[1];const m=Math.floor(f+1e-6);f=big?108+((m-108+d+10)%10)+(f-m):m+((Math.round((f-m)*20)+d+20)%20)*.05;S.vl[1]=+f.toFixed(2)}};
const act=(k,d)=>{const o=cur(),h=H[o.n];ev(k);
({cf:()=>{S.com.reverse()},cfh:()=>{S.com=[121.5,S.com[0]]},vf:()=>{S.vl.reverse()},sq:()=>{S.sq=!S.sq},id:()=>{S.idt=!S.idt},lb:()=>tune(1,d),ls:()=>tune(0,d),lp:()=>{S.tc^=1},
rb:()=>{if(h.big&&!h.big(o,d))return;if(h.list)return li(o,h.cnt(o),d);if(o.e)return idM(o,d);if(o.c>=0)return li(o,h.cnt(o),d);if(top())return;S.g=cl(S.g+d,0,3);S.pan=null},
rs:()=>{if(h.list&&!h.small)return li(o,h.cnt(o),d);if(h.small&&!h.small(o,d))return;if(o.c>=0){if(h.idt&&o.c==0)return idT(o,d,h.idt);return h.edit?h.edit(o,d):li(o,h.cnt(o),d)}if(top())return;const l=GR[GN[S.g]];S.pg[S.g]=cl(S.pg[S.g]+d,0,l.length-1);S.pan=null},
rp:()=>{if(h.push)return h.push(o);if(h.list)return;if(o.c>=0){o.c=-1;o.e=null}else if(h.cnt)o.c=0},
up:()=>{if(o.n=='terr')S.trg=cl(S.trg+1,0,6);else S.rg=cl(S.rg+1,0,10)},dn:()=>{if(o.n=='terr')S.trg=cl(S.trg-1,0,6);else S.rg=cl(S.rg-1,0,10)},
dto:()=>{if(o.n=='dto')return back();if(o.n=='fpl'&&o.l=='fp'&&o.c>0&&S.fp[o.c]&&S.dtk2&&Date.now()-S.dtk2<900){}let w=null;if(o.n=='fpl')w=listOf(o)[o.c];else if(o.n=='map'&&S.pan)w=pick()||{id:'+MAP',t:'U',nm:'Map position',...S.pan};else if(['apt','rwy','frq','app'].includes(o.n))w=S.w.A;else if(o.n=='vor')w=S.w.V;else if(o.n=='ndb')w=S.w.N;else if(/^n(apt|ndb|vor)$/.test(o.n)&&o.c>=0)w=near({napt:'A',nndb:'N',nvor:'V'}[o.n])[o.c>>1];S.pan=null;if(['menu','ask'].includes(o.n))back();const from=o.n=='fpl'&&o.l=='fp'&&o.c>0?o.c:0;open('dto',{c:0,w:w||S.nav?.to||null,lg:from})},
menu:()=>h.menu?h.menu(o):toast('No menu on this page'),
clr:()=>{if(o.e){o.e=null;return}if(h.clr)return h.clr(o);if(top())return back();if(o.c>=0)o.c=-1},
clrh:()=>{S.ov=[];S.g=0;S.pg[0]=0;S.pan=null;S.st={}},
ent:()=>{if(h.idt&&o.c==0&&o.e){const w=idE(o);if(w){S.w[h.idt]=w;S.rw=S.ai=0;ev('ident')}return}h.ent&&h.ent(o)},
cdi:swapCdi,
obs:()=>{if(S.susp){S.susp=false;if(['MAP','IAF'].includes(S.nav?.to.ro))next();ev('unsusp');return}if(!S.nav)return toast('No active waypoint');S.obs=!S.obs;if(S.obs){S.crs=Math.round(N3(sol0()-S.mv))||360;open('obs',{c:0})}else{S.nav.from=dest(S.nav.to,N3(S.crs+S.mv+180),20);S.nav.vtf=0;S.ov=S.ov.filter(x=>x.n!='obs')}},
msg:()=>{if(o.n=='msg')back();else{open('msg',{c:0});S.msgs.forEach(m=>m.r=true)}},
fpl:()=>{if(o.n=='fpl'||o.n=='cat')S.ov=[];else S.ov=[{n:'fpl',c:-1,l:'fp'}]},
proc:()=>{if(o.n=='proc')S.ov=[];else S.ov=[{n:'proc',c:appr()?1:2}]}})[k]();
// pressing direct-to twice on a highlighted plan waypoint activates the leg
if(k=='dto'&&o.n=='dto'&&o.lg){S.ov=[];leg(o.lg)}
check();draw()};
const sol0=()=>{const s=sol();return s?s.c:S.trk};
// flight
let last=Date.now(),ac=0;
const step=dt=>{const turn=(h)=>{const e=D8(h-S.hdg);S.hdg=N3(S.hdg+cl(e,-3*dt,3*dt))};const c=cdi();if(S.nav_ap&&c){let h;if(S.src=='GPS'){const s=sol();h=s.c+cl(s.x/Math.max(.3,s.d<1?.3:.8),-1,1)*45}else h=c.c+cl(c.x*2.2,-1,1)*(c.loc?28:40)*(c.loc||c.to||1);turn(N3(h));S.hsel=S.hdg}else turn(S.hsel??(S.hsel=S.hdg));S.trk=S.hdg;
Object.assign(S,dest(S,S.trk,S.gs*dt/3600));S.trip+=S.gs*dt/3600;
if(S.nav_ap&&S.src=='VLOC'&&c?.gs!=null&&Math.abs(c.gs)<.35&&Math.abs(c.x)<.5&&!S.gsc){S.gsc=true}if(S.gsc&&(!S.nav_ap||S.src!='VLOC'||c?.gs==null)){S.gsc=false;S.sel=Math.round(S.alt/100)*100+0}
if(S.gsc)S.alt+=(-S.gs*101.27/60*Math.tan(3*R)+c.gs*18)*dt;else S.alt+=cl(S.sel-S.alt,-12*dt,12*dt);
const g=near('A')[0];S.alt=Math.max(S.alt,(g&&dist(S,g)<5?g.el:0)+50);
if(S.tr)S.tm+=dt;const n=S.nav;S.al=null;if(n&&!S.obs&&!S.susp){const s=sol(),i=S.fp.indexOf(n.to),nx=S.fp[i+1],lead=n.to.ro=='MAP'?.05:nx&&i>=0?cl(Math.abs(D8(brg(n.to,nx)-s.c))*R/2*S.gs/190,.1,1.6):.1;const secs=(s.d-lead)/S.gs*3600;
if(i>=0&&nx&&n.to.ro!='MAP'&&secs<15&&secs>0)S.al='NEXT DTK '+mag(brg(n.to,nx));if(s.d<lead||(!s.to&&s.d<1.5)){if(n.to.ro=='MAP'||n.to.ro=='MAHP'){S.susp=true;ev('susp')}else if(nx)next()}
const a=appr();if(a?.f&&S.act&&n.to.ro=='FAF'){const F=dist(S,n.to);if(F<3&&S.vl[0]!=a.f)msg('Select appropriate frequency for approach');if(S.src=='GPS'&&S.vl[0]==a.f&&!S.auto&&F>=2&&F<=15&&Math.abs(s.x)<1.2&&Math.abs(D8(S.trk-a.c))<60){S.src='VLOC';S.auto=true;toast('CDI switched to VLOC');ev('autocdi')}}if(n.to.ro!='FAF'&&n.to.ro!='MAP')S.auto=false}};
const tick=()=>{const t=Date.now();let dt=Math.min(1,(t-last)/1000);last=t;if(!S||document.hidden||window.IFRMODE)return;if(!S.pz)for(let i=0;i<S.sp;i++)step(dt);if(ac%5==0)ahead();if(ac++%20==0){const v=near('A')[0];if(v)S.mv=v.v}check();draw()};
// screen
const draw=()=>{const w=cv.clientWidth;if(!w||!S)return;const q=Math.min(3,devicePixelRatio||1),pw=Math.round(w*q);if(cv.width!=pw){cv.width=pw;cv.height=Math.round(pw*128/240)}sc=pw/240;X.setTransform(sc,0,0,sc,0,0);B(0,0,240,128,K);
B(0,0,58,57,'#04202c');B(0,59,58,57,'#04202c');T(3,9,'COM',C,7);if(S.sq)T(55,9,'SQ',Y,7,'right');T(55,25,f3(S.com[0],1),G,12,'right');if(S.tc==0)B(1,35,56,14,'#e8f6ff');T(55,46,f3(S.com[1],1),S.tc==0?'#041018':W,12,'right');
T(3,68,'VLOC',C,7);const v=vsig();if(v)T(55,68,(S.idt?'♪':'')+v.id,W,7,'right');T(55,84,f3(S.vl[0]),G,12,'right');if(S.tc==1)B(1,94,56,14,'#e8f6ff');T(55,105,f3(S.vl[1]),S.tc==1?'#041018':W,12,'right');
const o=cur(),h=H[o.n];if(o.n=='ask'){const u=S.ov[S.ov.length-2]||S.st[page()]||{n:page(),c:-1};H[u.n].draw(u)}h.draw(o);
B(0,117,240,11,'#0a3444');T(3,125.5,S.src,S.src=='GPS'?G:Y,8);T(34,125.5,phase()[0],G,8);if(S.susp||S.obs)T(62,125.5,S.susp?'SUSP':'OBS',Y,8);if(S.msgs.some(m=>!m.r)&&Math.floor(Date.now()/500)%2)T(88,125.5,'MSG',Y,8);if(S.ta&&(S.ta==1||Math.floor(Date.now()/400)%2)){B(106,118,22,9.4,S.ta==2?'#d71e26':'#e8cc28');T(117,125.5,'TERR',S.ta==2?'#fff':'#000',8,'center')}if(S.al)T(236,125.5,S.al,Y,8,'right');else if(top())T(236,125.5,{fpl:'FPL',cat:'FPL',proc:'PROC',sela:'PROC',dto:'D→'}[o.n]||'',W,8,'right');else{const l=GR[GN[S.g]];T(236-l.length*7-4,125.5,GN[S.g],W,8,'right');l.forEach((_,i)=>{const x=236-(l.length-i)*7;i==S.pg[S.g]?B(x,119.5,5,6,W):O(x+.4,120,4.2,5.2,GY)})}
if(S.tt>Date.now()){B(64,102,172,13,'#e8f6ff');T(150,111,S.toast,'#041018',8,'center')}
inst(v)};
const set=(i,t)=>{const e=$(i);if(e.textContent!=t)e.textContent=t};
let ck='';
const inst=()=>{const c=cdi(),cr=c?Math.round(N3(c.c-S.mv))%360:0,k=[c?.x.toFixed(2),c?.gs?.toFixed?.(2),c?.to,cr,S.src,c?.id].join();if(k!=ck){ck=k;let d='';for(const i of[-60,-45,-30,-15,15,30,45,60])d+=`<circle cx="${100+i}" cy="100" r="3" fill="#f1f0ec"/><circle cx="100" cy="${100+i}" r="2.4" fill="#aaa"/>`;$('cd').innerHTML=`<circle cx="100" cy="100" r="98" fill="#3b3b3e"/><circle cx="100" cy="100" r="88" fill="#101012"/>${d}${c?`<rect x="${98+c.x*62}" y="38" width="4.5" height="124" rx="2" fill="#fff"/>${c.gs!=null?`<rect x="38" y="${98-c.gs*62}" width="124" height="4.5" rx="2" fill="#fff"/>`:''}<path d="${c.to?'M140 66l9 15h-18z':'M140 81l9-15h-18z'}" fill="#fff"/>`:`<rect x="120" y="62" width="40" height="20" fill="#c3202f"/><text x="140" y="77" text-anchor="middle" font-size="14" font-weight="700" fill="#fff">NAV</text>`}<text x="100" y="32" text-anchor="middle" font-size="15" font-weight="700" fill="#fff">${S.src}</text><text x="100" y="181" text-anchor="middle" font-size="14" font-weight="700" fill="#fff">${c?pad(cr||360)+'°':''}</text>`;$('cd').setAttribute('aria-label',c?`${S.src} course ${cr}, needle ${Math.abs(c.x)<.05?'centred':c.x>0?'right':'left'}`:'No signal')}
set('o1','Course '+pad(S.crs)+'°');set('o2','Heading '+mag(S.nav_ap?S.hdg:S.hsel??S.hdg));set('o3','Altitude '+Math.round(S.alt/10)*10);set('o4','Speed '+S.gs+' kt');set('ap',S.nav_ap?'Autopilot: follow CDI':'Autopilot: heading');$('ap').setAttribute('aria-pressed',S.nav_ap);set('ts','Time '+S.sp+'×');set('pz',S.pz?'Resume':'Pause')};
// lessons: [text, done?, demo keys, highlighted keys]
const ib=(x,y)=>x&&Math.abs(x.la-y.la)<.02;
const is=id=>S.nav?.to.id==id;
const place=(ap,rw,d,off=0,cut=0)=>{const p=apps(exact2(ap)).find(q=>q.n==rw);const q=dest(dest(p.th,p.c+180,d),p.c+90,off);Object.assign(S,q,{hdg:N3(p.c+cut),trk:N3(p.c+cut),hsel:N3(p.c+cut),alt:p.ap.el+(d>9?2400:1700),sel:Math.round((p.ap.el+(d>9?2400:1700))/100)*100,mv:p.ap.v});nc={}};
const LV=()=>exact2('KLVK'),SQ=()=>exact2('KSQL');
const LS=[
['Finding your way around',()=>{},[
['Turn the large right knob clockwise to the WPT page group. Watch the group name at the bottom right.',()=>S.g==1,'rb+','rb'],
['Keep turning the large right knob to reach the NRST group.',()=>S.g==3,'rb+ rb+','rb'],
['Now go back to the NAV group with the large right knob.',()=>S.g==0,'rb- rb- rb-','rb'],
['Turn the small right knob one click to the Map page.',()=>vn()=='map','rs+','rs'],
['Press RNG up to zoom out.',()=>E.up,'up','up'],['Press RNG down to zoom in.',()=>E.dn,'dn','dn'],
['Tap CLR to declutter the map.',()=>E.clr,'clr','clr'],
['Push the small right knob for the map pointer. Then turn either right knob to move it.',()=>S.pan&&(E.rb||E.rs),'rp rb+ rb+ rs+','rp'],
['Press and hold CLR. From anywhere, this brings back the default NAV page.',()=>E.clrh,'clrh','clr']]],
['Tuning the com radio',()=>{},[
['The white highlight is on the com standby frequency. Use the large left knob for whole megahertz and set 118.',()=>Math.floor(S.com[1])==118,'lb-','lb'],
['Use the small left knob for the decimals. Set 118.100.',()=>S.com[1]==118.1,'ls+ ls+ ls+ ls+','ls'],
['Press COM ⇄ to make 118.100 active.',()=>S.com[0]==118.1,'cf','cf'],
['Emergency frequency: press and hold COM ⇄ for two seconds to go straight to 121.500.',()=>S.com[0]==121.5,'cfh','cf']]],
['Tuning a VOR and using the CDI key',()=>{S.alt=S.sel=4500},[
['Push the small left knob to move the highlight down to VLOC.',()=>S.tc==1,'lp','lp'],
['Tune the Oakland VOR, 116.80, in standby.',()=>S.vl[1]==116.8||S.vl[0]==116.8,'lb+ lb+ ls+ ls+ ls+ ls+','lb ls'],
['Press VLOC ⇄ to make it active. OAK appears beside VLOC once the signal is identified.',()=>S.vl[0]==116.8,'vf','vf'],
['Press V ident to listen for the Morse identifier. Always identify before you use it.',()=>S.idt,'id','id'],
['The CDI still shows GPS. Press the CDI key so the needle follows VLOC.',()=>S.src=='VLOC','cdi','cdi'],
['Use Course plus or minus below the unit until the needle is near the centre with a TO arrow (pointing up).',()=>{const c=cdi();return c&&c.to&&Math.abs(c.x)<.3},'crs','crs'],
['Push the small left knob to put the highlight back on COM.',()=>S.tc==0,'lp','lp'],['Switch the CDI back to GPS.',()=>S.src=='GPS','cdi','cdi']]],
['Direct-to an airport',()=>{},[
['Press the Direct-to key, D→.',()=>vn()=='dto','dto','dto'],
['Enter KLVK for Livermore. The small right knob changes the letter, the large right knob moves along.',()=>(cur().e?.x||cur().w?.id)=='KLVK','type:KLVK','rs rb'],
['Press ENT to accept the airport.',()=>vn()=='dto'&&cur().c==3||is('KLVK'),'ent','ent'],
['Activate? is highlighted. Press ENT again.',()=>is('KLVK'),'ent','ent'],
['To stop, press D→, then MENU, and accept Cancel Direct-To NAV? with ENT.',()=>E.cancel,'dto menu ent','dto menu ent']]],
['Nearest airport in a hurry',()=>{},[
['Turn the large right knob all the way clockwise to NRST. You can overshoot safely, it stops there.',()=>vn()=='napt','rb+ rb+ rb+','rb'],
['Push the small right knob for the cursor. The closest airport is highlighted.',()=>vn()=='napt'&&cur().c>=0,'rp','rp'],
['Turn the large right knob one click to highlight its frequency.',()=>vn()=='napt'&&cur().c%2==1,'rb+','rb'],
['Press ENT to put that frequency in com standby.',()=>E.stby,'ent','ent'],
['Press COM ⇄ to talk to them.',()=>E.cf,'cf','cf'],
['Now go there. With the airport still highlighted, press D→, then ENT twice.',()=>E.direct,'dto ent ent','dto ent']]],
['Build a flight plan',()=>{},[
['Press FPL to open the active flight plan.',()=>vn()=='fpl','fpl','fpl'],
['Turn the small right knob one click to the flight plan catalog.',()=>vn()=='cat','rs+','rs'],
['Press MENU, turn to Create New Flight Plan? and press ENT.',()=>E.newfp,'menu pick:Create ent','menu rb ent'],
['Enter KSQL and press ENT.',()=>S.cat.at(-1)[0]?.id=='KSQL','type:KSQL ent','rs rb ent'],
['Next waypoint: the VOR, OAK. Enter it and press ENT.',()=>S.cat.at(-1)[1]?.id=='OAK','type:OAK ent','rs rb ent'],
['Finish with KLVK and press ENT.',()=>S.cat.at(-1)[2]?.id=='KLVK','type:KLVK ent','rs rb ent'],
['Push the small right knob to turn the cursor off, then press CLR to go back to the catalog.',()=>vn()=='cat','rp clr','rp clr'],
['Push the small right knob and highlight your new plan, number 02.',()=>vn()=='cat'&&cur().c==S.cat.length-1,'rp pick:02','rp rb'],
['Press MENU and accept Activate Flight Plan? with ENT.',()=>E.actfp,'menu ent','menu ent']]],
['Change a flight plan in flight',()=>{S.fp=[SQ(),exact2('OAK'),LV()];go(S.fp[1],S.fp[0])},[
['Press FPL.',()=>vn()=='fpl','fpl','fpl'],
['Push the small right knob for the cursor, then turn the large right knob to highlight KLVK.',()=>vn()=='fpl'&&S.fp[cur().c]?.id=='KLVK','rp rb+ rb+','rp rb'],
['New waypoints go in ahead of the highlight. Enter KHWD and press ENT.',()=>S.fp[2]?.id=='KHWD','type:KHWD ent','rs rb ent'],
['Highlight OAK with the large right knob and press CLR.',()=>vn()=='ask','rb- rb- clr','rb clr'],
['Yes is highlighted. Press ENT to remove OAK.',()=>!S.fp.some(w=>w.id=='OAK'),'ent','ent'],
['Highlight KLVK again, press MENU, choose Activate Leg? and confirm with ENT.',()=>E.leg&&is('KLVK'),'rb- rb- rb- rb+ rb+ menu ent ent','rb menu ent'],
['Heading home. Press FPL if needed, then MENU, and choose Invert Flight Plan?',()=>E.inv,'fplon menu pick:Invert ent','menu rb ent']]],
['Load and fly an ILS',()=>{place('KLVK','25R',16,2);S.fp=[SQ(),LV()];go(S.fp[1],S.fp[0]);S.nav_ap=true},[
['Press PROC.',()=>vn()=='proc','proc','proc'],
['Choose Select Approach? and press ENT.',()=>vn()=='sela','pick:Select ent','rb ent'],
['Highlight ILS 25R and press ENT.',()=>cur().p?.nm=='ILS 25R','pick:ILS_25R ent','rb ent'],
['Choose the IA25R RIGHT transition and press ENT.',()=>cur().tr=='IA25R RIGHT','pick:IA25R_RIGHT ent','rb ent'],
['Choose Load? and press ENT. Accept the reminder that GPS is for monitoring only.',()=>E.loadapp,'ent ent','ent'],
['The localizer frequency is already in VLOC standby. Press VLOC ⇄ to make it active.',()=>S.vl[0]==appr()?.f,'vf','vf'],
['Press PROC again and choose Activate Approach?',()=>S.act,'proc pick:Activate_App ent','proc rb ent'],
['Fly it. Use the Time button to speed up. The needle must be on VLOC before the final approach fix. The unit switches by itself on intercept; if not, press CDI.',()=>S.src=='VLOC','fly','ts'],
['Stay on it down final. You have finished when the active waypoint is the runway, RW25R.',()=>is('RW25R'),'fly','ts']]],
['Vectors to final',()=>{place('KLVK','25R',11,3.5,-30);S.fp=[SQ(),LV()];go(S.fp[1],S.fp[0]);S.nav_ap=false;S.manual=1},[
['ATC will vector you to the ILS. Press PROC, Select Approach?, then ILS 25R.',()=>cur().p?.nm=='ILS 25R','proc pick:Select ent pick:ILS_25R ent','proc rb ent'],
['Choose the VECTORS transition, then Activate?, and accept the reminder.',()=>S.nav?.vtf,'pick:VECTORS ent pick:Activate ent ent','rb ent'],
['Make the localizer active with VLOC ⇄.',()=>S.vl[0]==appr()?.f,'vf','vf'],
['Hold your intercept heading until the CDI is on VLOC and the needle starts to move in. Speed up time if you like.',()=>{const c=cdi();return S.src=='VLOC'&&c&&Math.abs(c.x)<.9},'fly','ts cdi'],
['Turn onto final: press the Autopilot button so it follows the CDI.',()=>S.nav_ap,'ap','ap'],
['Settle on the localizer until RW25R is the active waypoint.',()=>is('RW25R'),'fly','ts']]],
['Go missed with the OBS key',()=>{place('KLVK','25R',6.5);S.fp=[SQ(),LV(),...fixes(apps(LV()).find(p=>p.nm=='GPS 25R'),'VECTORS')];S.act=true;go(S.fp[2],S.fp[1],{vtf:1});S.act=true;S.nav_ap=true;S.sel=1700;S.alt=2100},[
['You are inbound on the GPS 25R. Let it sequence past the final approach fix. Speed up time if you like.',()=>is('RW25R'),'fly','ts'],
['No runway in sight. Keep going to the missed approach point and watch for SUSP at the bottom.',()=>S.susp,'fly','ts'],
['SUSP means the unit has stopped sequencing so it will not turn you early. Climb first: set 3000 ft or higher with Altitude plus.',()=>S.sel>=3000,'alt','alt'],
['Now press OBS to release SUSP and get guidance to the missed approach hold.',()=>is('MH25R'),'obs','obs'],
['Want another try? Press PROC and choose Activate Vector-To-Final?',()=>E.vtf,'proc pick:Activate_Vec ent','proc rb ent']]],
['Hold with OBS mode',()=>{S.fp=[SQ(),exact2('OAK'),LV()];go(S.fp[1],S.fp[0])},[
['You are told to hold at OAK. Press OBS to stop the unit sequencing past it.',()=>S.obs,'obs','obs'],
['Set the inbound course to 060 with the right knobs. Small is 1 degree, large is 10.',()=>S.crs==60,'crs60','rs rb'],
['Press ENT to accept the course.',()=>E.obsok,'ent','ent'],
['Hold CLR to see the default NAV page. The needle now shows the 060 course through OAK.',()=>E.clrh,'clrh','clr'],
['Cleared onward. Press OBS again to resume sequencing.',()=>!S.obs,'obs','obs']]],
['Read the map and terrain pages',()=>{const d={la:37.8816,lo:-121.9142};Object.assign(S,dest(d,262,9),{hdg:82,trk:82,hsel:82,alt:3000,sel:3000,trg:4,rg:5});nc={};S.manual=1},[
['Turn the small right knob to the Map page. Water is blue, and roads, cities and borders are drawn in.',()=>vn()=='map','rs+','rs'],
['Turn the small right knob one more click to the Terrain page.',()=>vn()=='terr','rs+','rs'],
['Red is ground above you or within 100 ft below. Yellow is 100 to 1,000 ft below. Black is lower than that. Press RNG down for the 10 nm view.',()=>vn()=='terr'&&S.trg<=3,'dn','dn'],
['Look only at what is ahead: press MENU and accept View 120°? with ENT.',()=>S.tv==1&&vn()=='terr','menu ent','menu ent'],
['The high ground ahead is Mount Diablo, 3,849 ft. You are at 3,000. Set 5,000 ft with Altitude plus.',()=>S.sel>=5000,'alt5','alt'],
['Watch red turn to yellow as you climb. Carry on until you pass 4,900 ft.',()=>S.alt>=4900,'fly','ts']]]];
let done={};try{done=JSON.parse(localStorage.t430||'{}')}catch{}
const save=()=>{try{localStorage.t430=JSON.stringify(done)}catch{}};
let busy=false;
const start=(i,test)=>{reset('KSQL');LS[i][1]();lesson={i,s:0,test,t:Date.now()};E={};show();draw();if(innerWidth<1080)$('stp').scrollIntoView({block:'start'})};
const check=()=>{const l=lesson;if(!l||l.end)return;let m=0;while(l.s<LS[l.i][2].length&&LS[l.i][2][l.s][1]()){l.s++;E={};m=1}if(l.s>=LS[l.i][2].length){l.end=Math.max(1,Math.round((Date.now()-l.t)/1000));const d=done[l.i]||(done[l.i]={});if(l.test&&!l.help)d.t=Math.min(d.t||1e9,l.end);d.l=1;save()}if(m)show()};
const btn=(t,f,p)=>{const b=document.createElement('button');b.className='b'+(p?' p':'');b.textContent=t;b.onclick=f;return b};
const show=()=>{const l=lesson;$('lb').replaceChildren();document.querySelectorAll('.hint').forEach(e=>e.classList.remove('hint'));const L=$('less');L.replaceChildren(...LS.map((x,i)=>{const b=document.createElement('button');b.textContent=x[0];b.setAttribute('aria-current',l?.i==i);const s=document.createElement('span');s.textContent=done[i]?.t?`Tested, ${done[i].t}s`:done[i]?.l?'Done':'';b.append(s);b.onclick=()=>start(i);return b}));
if(!l){$('lt').textContent='Free flight';$('step').textContent='Press anything. Pick a lesson below when you want guidance.';$('lb').append(btn('First lesson',()=>start(0),1));$('bar').firstChild.style.width=0;return}
const x=LS[l.i],n=x[2].length;$('lt').textContent=x[0]+(l.test?' (test)':'');$('bar').firstChild.style.width=l.s/n*100+'%';
if(l.end){$('step').textContent=l.test?`Test passed in ${l.end} seconds${l.help?', with help':''}.`:'Lesson complete. Now try it without the instructions.';$('lb').append(btn(l.test?'Test again':'Test me',()=>start(l.i,1),!l.test));if(LS[l.i+1])$('lb').append(btn('Next lesson',()=>start(l.i+1),l.test))}
else{const st=x[2][l.s];$('step').textContent=l.test&&!l.peek?`Step ${l.s+1} of ${n}. Do this from memory, in the same order as the lesson. Your time is running.`:st[0];if(l.test)$('lb').append(btn('Peek',()=>{l.help=l.peek=1;show()}));else{$('lb').append(btn('Do it for me',()=>demo(),1));st[3].split(' ').forEach(k=>hl(k));if(st[2]=='fly'){const t=btn('Time '+S.sp+'×',()=>{$('ts').click();t.textContent='Time '+S.sp+'×'});$('lb').append(t)}}$('lb').append(btn('Restart',()=>start(l.i,l.test)))}
$('lb').append(btn('Free flight',()=>{lesson=null;show()}))};
const hl=k=>document.querySelectorAll(`[data-k="${k}"],[data-k="${k}+"],[data-k="${k}-"],[data-c="${k}+"],[data-c="${k}-"],#${k}`).forEach(e=>e.classList.add('hint'));
const say=e=>{e.classList.add('dn');setTimeout(()=>e.classList.remove('dn'),110)};
const press=(k)=>{const d=k.endsWith('-')?-1:1,b=k.replace(/[+-]$/,''),e=document.querySelector(`[data-k="${k}"]`)||document.querySelector(`[data-k="${b.replace(/^(clr|cf)h$/,'$1')}"]`);if(e)say(e);act(b,d)};
const demo=async(ms=130)=>{if(busy||!lesson||lesson.end)return;busy=true;const l=lesson,s=l.s,w=()=>new Promise(r=>setTimeout(r,ms)),live=()=>lesson==l&&l.s==s;
try{for(const c of LS[l.i][2][s][2].split(' ')){if(!live())break;const[a,b]=c.split(':');if(a=='type'){for(let p=0;p<b.length&&live();p++){let g=0;while(cur().e?.x[p]!=b[p]&&g++<40){const q=cur().e?.x[p],i=q?CH.indexOf(q):-1,f=(CH.indexOf(b[p])-i+36)%36;press(i<0||f<=18?'rs+':'rs-');await w()}if(p<b.length-1&&cur().e){press('rb+');await w()}}continue}
if(a=='pick'){const t=b.replace(/_/g,' ');let g=0;while(!H[cur().n].sel(cur())?.includes(t)&&g++<30){press(g<15?'rb+':'rb-');await w()}continue}
if(a=='fly'){S.sp=20;continue}if(a=='ap'){S.nav_ap=true;continue}if(a=='alt5'){S.sel=5000;continue}if(a=='alt'){S.sel=3000;continue}if(a=='crs'){const v=vsig();if(v?.v)S.crs=Math.round(N3(brg(S,v.v)-(v.v.v||S.mv)))||360;continue}if(a=='crs60'){let g=0;while(S.crs!=60&&g++<60){const e=D8(60-S.crs);press((Math.abs(e)>=10?'rb':'rs')+(e>0?'+':'-'));await w()}continue}if(a=='fplon'){if(vn()!='fpl')press('fpl');await w();continue}
press(c);await w()}}finally{busy=false;check();draw()}};
// controls
const hold=(e,tap,long,ms)=>{let t,f;e.addEventListener('pointerdown',()=>{f=0;t=setTimeout(()=>{f=1;long()},ms)});for(const n of['pointerleave','pointercancel','pointerup'])e.addEventListener(n,()=>clearTimeout(t));e.addEventListener('click',()=>{if(!f)tap();f=0})};
const rep=(e,f)=>{let t,u,m=0;const stop=()=>{clearTimeout(t);clearInterval(u)};e.addEventListener('pointerdown',()=>{m=0;t=setTimeout(()=>{u=setInterval(()=>{m=1;f()},110)},420)});for(const n of['pointerup','pointerleave','pointercancel'])e.addEventListener(n,stop);e.addEventListener('click',()=>{if(!m)f();m=0});e.addEventListener('contextmenu',v=>v.preventDefault())};
$('kn').innerHTML=[['l','C / V','Left'],['r','CRSR','Right']].map(([k,t,n])=>`<div class="kn"><div class="dial" data-d="${k}" aria-hidden="true"><i></i><b data-k="${k}p"></b><span>PUSH<br>${t}</span></div>${[['b','Large'],['s','Small']].map(([q,l])=>`<div class="pm"><button class="key" data-k="${k+q}-" aria-label="${n} ${l} knob, counterclockwise">−</button><span>${l}</span><button class="key" data-k="${k+q}+" aria-label="${n} ${l} knob, clockwise">+</button></div>`).join('')}<button class="key" style="width:100%;max-width:170px" data-k="${k}p">Push ${t}</button></div>`).join('');
document.querySelectorAll('button[data-k]').forEach(b=>{const k=b.dataset.k,go=k=>()=>{if(S)act(k.replace(/[+-]$/,''),k.endsWith('-')?-1:1)};if(k=='clr')hold(b,go('clr'),go('clrh'),900);else if(k=='cf')hold(b,go('cf'),go('cfh'),1800);else if(/[+-]$/.test(k)||k=='up'||k=='dn')rep(b,go(k));else b.addEventListener('click',go(k));b.addEventListener('contextmenu',e=>e.preventDefault())});
document.querySelectorAll('.dial').forEach(e=>{let a,s,o,m,rot=[0,0];const an=v=>{const r=e.getBoundingClientRect();return[Math.atan2(v.clientY-r.top-r.height/2,v.clientX-r.left-r.width/2)/R,Math.hypot(v.clientY-r.top-r.height/2,v.clientX-r.left-r.width/2)/r.width*2]};
e.addEventListener('pointerdown',v=>{if(!S)return;v.preventDefault();e.setPointerCapture(v.pointerId);const[x,r]=an(v);a=x;o=r>.5;s=0;m=0;e.on=1});
e.addEventListener('pointermove',v=>{if(!e.on)return;const[x]=an(v),q=D8(x-a);a=x;s+=q;rot[o?0:1]+=q;(o?e.children[0]:e.children[1]).style.transform=`rotate(${rot[o?0:1]}deg)`;if(o)e.style.setProperty('rotate','0deg');const z=o?26:20;while(Math.abs(s)>=z){const d=Math.sign(s);s-=d*z;m=1;act(e.dataset.d+(o?'b':'s'),d)}if(Math.abs(s)>8)m=1});
const up=v=>{if(e.on&&!m&&!o&&v.type=='pointerup')act(e.dataset.d+'p');e.on=0};e.addEventListener('pointerup',up);e.addEventListener('pointercancel',up);
e.addEventListener('wheel',v=>{if(!S)return;v.preventDefault();act(e.dataset.d+(an(v)[1]>.5?'b':'s'),v.deltaY<0?1:-1)},{passive:false})});
document.querySelectorAll('[data-c]').forEach(b=>rep(b,()=>{if(!S)return;const k=b.dataset.c,d=k.endsWith('-')?-1:1;({crs:()=>setC(d*(S.obs?1:5)),hdg:()=>{if(S.nav_ap)S.hsel=S.hdg;S.nav_ap=false;S.manual=1;S.hsel=N3((S.hsel??S.hdg)+d*5)},alt:()=>{S.gsc=false;S.sel=cl(Math.round(S.sel/100)*100+d*100,0,18000);toast('Altitude selected '+S.sel)},spd:()=>{S.gs=cl(S.gs+d*10,60,300)}})[k.slice(0,3)]();check();draw()}));
$('ap').onclick=()=>{if(!S)return;S.nav_ap=!S.nav_ap;S.manual=!S.nav_ap;S.hsel=S.hdg;check();draw()};$('ts').onclick=()=>{if(S){S.sp={1:5,5:20,20:1}[S.sp];draw()}};$('pz').onclick=()=>{if(S){S.pz=!S.pz;draw()}};
$('pf').onsubmit=e=>{e.preventDefault();if(!S)return;const i=$('pl').value.trim().toUpperCase(),a=exact2(i);if(a?.t!='A'){$('pm').textContent=`${i||'That'} is not in the database. Use a four-letter airport code.`;return}lesson=null;reset(i);show();draw();$('pm').textContent=`Now flying over ${a.nm}.`;$('pl').blur()};
(async()=>{try{const r=await fetch('db.json');if(!r.ok)throw 0;const rd=r.body.getReader(),ch=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;ch.push(value);n+=value.length;$('step').textContent=`${(n/1048576).toFixed(1)} MB received. Airports and navaids are on their way.`}load(JSON.parse(await new Blob(ch).text()));fetch('t/index.json').then(r=>r.json()).then(j=>{Q.r=new Set(j.r);Q.v=new Set(j.v);Q.n++}).catch(()=>{});reset('KSQL');start0();setInterval(tick,200);document.fonts?.load('10px "Share Tech Mono"').then(draw)}catch(e){console.error(e);$('lt').textContent='The database did not load';$('step').textContent='Check your connection and reload the page.'}})();
const start0=()=>{lesson={i:0,s:0,t:Date.now()};show();draw()};
new ResizeObserver(draw).observe(cv);
window.T430={Q,elev,get S(){return S},get L(){return lesson},LS,start,demo,act,tick,step,check,vn};
}
