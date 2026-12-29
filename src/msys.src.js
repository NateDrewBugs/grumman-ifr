// ---------- MiG-21bis systems ----------
// Electrics, hydraulics, fuel, engine, controls and weapons, tied together the way the airplane's handbook describes, with what fails when something else does.
// page, key, plate, English name, kind (t switch, g guarded switch, m button, x guarded button, r three way, s spring), on when running, what it does
const SYP=['POWER','ENGINE','FLIGHT','WEAPONS'],SY=[
[0,'bat','АККУМ.','Battery','t',1,'Feeds everything until the generator takes over. Alone it lasts about 15 minutes.'],
[0,'gdc','ГЕНЕР.|=','DC generator','t',1,'Without it the radar, group 1 pump and inverter 2 drop out.'],
[0,'gac','ГЕНЕР.|~','AC generator','t',1,'Feeds the radar.'],
[0,'po1','ПО-750|№ 1','Inverter 1','t',1,'Radio, radio compass, oil gauge and cone gauge.'],
[0,'po2','ПО-750|№ 2','Inverter 2','t',1,'Exhaust temperature, fuel and hydraulic gauges.'],
[0,'inv','АВАР.|ПРЕОБР.','Emergency inverter','g',0,'Moves inverter 1 loads to inverter 2 in about a minute. Radar and sight go off.'],
[0,'fp1','НАСОС|1 ГР.','Group 1 fuel pump','t',1,'Moves fuel from the front tanks. Runs off the DC generator only.'],
[0,'fp3','НАСОС|3 ГР.','Group 3 fuel pump','t',1,'Moves fuel from the rear tanks.'],
[0,'fps','РАСХОДН.|НАСОС','Service tank pump','t',1,'Keeps fuel pressure at the engine. Without it stay under 95% and 6,000 m, and never push negative g.'],
[0,'lmp','КОНТР.|ЛАМП','Lamp test','m',0,'Every warning light comes on while you hold it.'],
[0,'sor','СОРЦ','Master warning','m',0,'Flashes with any serious light. Press to put it out.'],
[1,'apu','АГРЕГАТ|ЗАПУСКА','Start unit','t',1,'Powers the starter.'],
[1,'scr','ЗАПУСК|ХОЛ. ПР.','Start or cold crank','t',1,'Up is START. Down only spins the engine.'],
[1,'stt','ЗАПУСК|НА ЗЕМЛЕ','Ground start','m',0,'Starts the engine with the throttle at idle.'],
[1,'rel','ЗАПУСК|В ВОЗД.','Air relight','g',0,'Throttle to idle, switch on, 30% or more on needle 1, then throttle up. Off again within 45 seconds. Oxygen for five tries.'],
[1,'nzs','ФОРСАЖ|МАКСИМ.','Reheat and full throttle','t',1,'Off closes the nozzle and locks out reheat.'],
[1,'ab2','ЧРЕЗВ.|РЕЖИМ','Second reheat','t',1,'Extra thrust at the top of the throttle, below 4,000 m. Three minutes at most.'],
[1,'nz2','АВАР.|СОПЛА','Emergency nozzle','g',0,'Holds a stuck open nozzle in for dry power.'],
[1,'dor','СТВОРКИ|ПРОТИВОП.','Anti-surge doors','g',0,'On opens them by hand. Stops a surge.'],
[1,'cna','КОНУС|АВТОМАТ','Cone automatic','t',1,'Off lets you set the cone by hand.'],
[1,'ck','КОНУС|РУЧНОЕ','Cone by hand','s',0,'Gear down 0. Below Mach 1.4 20%, 1.5 25%, 1.7 35%, above 1.8 40%.'],
[1,'stp','СТОП','Engine shut-off','x',0,'Shuts the engine down.'],
[1,'fir','ОГНЕ-|ТУШИТ.','Fire bottle','x',0,'One shot. Shut the engine down first.'],
[2,'hpu','НАСОСН.|СТАНЦИЯ','Pump unit','t',1,'Electric pump for the booster hydraulics when the engine is out.'],
[2,'boo','БУСТЕР|ЭЛЕРОН.','Aileron boosters','t',1,'Off, the ailerons get very heavy. Stay under 1,000 km/h.'],
[2,'ara','АРУ|АВТОМАТ','Tail gearing automatic','t',1,'Off lets you set it by hand.'],
[2,'ak','АРУ|РУЧНОЕ','Tail gearing by hand','s',0,'Long arm for slow flight and landing, short arm above 850 km/h.'],
[2,'sps','СПС','Flap blowing','t',1,'Blows the landing flaps. Off, the approach is faster.'],
[2,'cnp','КОНУС|ПИТАНИЕ','Cone power','t',1,'Off, the cone stays where it is.'],
[2,'tri','ТРИММЕР','Trim power','t',1,'Off, the trim does not move.'],
[2,'pit','ОБОГРЕВ|ПВД','Pitot heat','t',1,'Keeps ice out of the airspeed. Takes two to three minutes.'],
[2,'rva','РВ|МАРКЕР','Radio altimeter','t',1,'Height above the ground, to 600 m.'],
[2,'ghn','КРАН|ШАССИ 0','Gear handle neutral','t',0,'After the red lights, set neutral. Left up it bleeds the brake air away.'],
[2,'nos','ПЕРЕД.|НОГА','Release nose gear','x',0,'First step of the emergency gear drop.'],
[2,'emg','АВАР.|ШАССИ','Emergency gear','x',0,'Handle neutral, nose leg released, below 600 km/h. Uses the spare air bottle.'],
[3,'gun','ПУШКА','Gun','t',1,'Will not fire with the gear down.'],
[3,'asp','ПРИЦЕЛ','Gunsight','t',1,'Power for the sight.'],
[3,'gyr','ГИРО|НЕПОДВ.','Gyro or fixed net','t',1,'Up leads the target for you. Down leaves only the fixed net, for hard turns.'],
[3,'rad','РЛС','Radar','r',2,'Off, standby, on. Three minutes to warm up, 20 to 25 minutes on.'],
[3,'spo','СПО','Radar warning','t',1,'Lights the quarter a radar is looking from.'],
[3,'c1','ПЕРЕЗАР.|1','Gun charge 1','m',0,'Loads the gun.'],
[3,'c2','ПЕРЕЗАР.|2','Gun charge 2','m',0,'Clears a jam.'],
[3,'c3','ПЕРЕЗАР.|3','Gun charge 3','m',0,'Clears a second jam.']].map(([p,k,t,n,y,d,w])=>({p,k,t,n,y,d,w}));
// what can go wrong: name in the menu, what the pilot sees, what to do
const SYF={eng:['Engine'],flm:['Flameout','The engine has flamed out.','Hold 270 to 300 kt, throttle to idle, ЗАПУСК В ВОЗД. on, then throttle up.'],
fire:['Engine fire','ПОЖАР is lit.','СТОП to shut the engine down, then press the fire bottle, all on the Engine page. Land without power or get out.'],
gdc:['DC generator','ГЕНЕР. = is lit.','About 15 minutes of battery. Radar and gauges are gone. Stay under 95% and 6,000 m and land.'],
gac:['AC generator','ГЕНЕР. ~ is lit.','The radar is out. Everything else works. Go home.'],
po1:['Inverter 1','The cone needle creeps to 100% and the radio compass sticks.','АВАР. ПРЕОБР. on, Power page. Back in about a minute, without radar or sight.'],
hm:['Main hydraulics','СЛЕДИ ДАВЛ. ОСН. СИСТ. is lit.','No flaps, air brakes or cone, and the nozzle opens. Gear only by the emergency drop: Flight page, handle neutral, nose leg, АВАР. ШАССИ.'],
hb:['Both hydraulics','Both СЛЕДИ ДАВЛ. lights are on.','The controls are going. Climb, slow down and get out while they still answer.'],
noz:['Nozzle opens','СТВОРКИ РС ОТКР. is lit without reheat. Cold jet pipe, little thrust.','АВАР. СОПЛА on, then ФОРСАЖ МАКСИМ. off. Dry power comes back.'],
aru:['Tail gearing','АРУ has stuck: the stick is too sharp fast and too weak slow.','Flight page: АРУ АВТОМАТ off, then set the needle by hand to match your speed. Long arm for landing.'],
con:['Cone stuck','The cone has stopped moving.','Reheat off and stay under Mach 1.4.'],
ger:['Gear stuck','',''],
abo:['Aileron boosters','The stick is jerking in roll.','БУСТЕР ЭЛЕРОН. off, slow below 1,000 km/h.'],
fps:['Service pump','РАСХОДН. БАК is lit.','Reheat off, under 95% and 6,000 m, no negative g. Land soon.']};
const syB=()=>AC.eng===false&&AC.gnd&&!AC.ef; // sitting cold
const sy0=c=>{const y={f:{},q:1,V:28.5,dc:1,ac:1,pf:1,p1:1,p2:1,lv:1,iv:0,hm:210,hb:210,cn:20,ci:20,arm:0,nz:0,th:1,rw:180,rh:0,rt:0,ron:0,ng:0,nl:0,r2t:0,tr:0,tn:190,ice:0,ld:1,jm:0,fs:0,u:{c1:1},so:0,ll:'',sg:0,rl:0,rt0:0,su:0,ft:0,cov:{},rq:1,cq:1};for(const o of SY)y[o.k]=o.d;y.ck=20;y.ak=0;
if(c){for(const o of SY)if('tr'.includes(o.y))y[o.k]=0;Object.assign(y,{q:.95,V:0,dc:0,ac:0,pf:0,p1:0,p2:0,lv:0,hm:0,hb:0,cn:0,ci:0,rw:0,ld:0,u:{},ara:1,cna:1,gyr:1,scr:1})}return y};
const syNeed=M=>mIp(M,[[1.4,1.5,1.7,1.8],[20,25,35,40]]),syLP=()=>{const n=AC.n2;return n<.55?n/.55*35:35+(n-.55)/.45*65+(AC.r2||0)*2.5},syOp=()=>AC.y.nz>.5||(AC.ab||0)>.1||AC.eng===false&&AC.n2<.2;
// the engine stops turning over by itself, but she can be lit again
const syFO=(t,s=14)=>{if(AC.eng===false)return;AC.eng=false;AC.ef=true;AC.ab=AC.r2=0;const y=AC.y;y.fo=1;y.rq=0;if(t)say(t,s);setTimeout(ctl)};
const syStep=h=>{const y=AC.y,F=y.f,n=AC.n2,run=AC.eng!==false,km=AC.ias*1.852,M=AC.M||0,m=AC.alt*.3048,dz=(k,t,r)=>{y[k]+=cl(t-y[k],-r*h,r*h)};
if(!y.i0){y.i0=1;if(!AC.gnd&&!AC.gear)y.ghn=y.gu=1;y.arm=y.ak=cl((km-450)/400,0,1);if(run)y.cn=y.ci=AC.gp>.1?0:syNeed(M)}
// electrics
y.dc=run&&n>.45&&y.gdc&&!F.gdc;y.ac=run&&n>.45&&y.gac&&!F.gac;y.q=y.dc?Math.min(1,y.q+h/500):y.bat?Math.max(0,y.q-h/1000):y.q;y.V=y.dc?28.5:y.bat?y.q>.1?21.3+3*y.q:216*y.q:0;y.lv=y.V>=20;const lv=y.lv;y.p2=y.dc&&y.po2;y.iv=y.inv&&y.p2?y.iv+h:0;y.p1=lv&&y.po1&&!F.po1||y.iv>60;
if(!y.dc&&y.q<=.1&&y.bat&&!AC.gnd&&!y.m20){y.m20=1;say('Under 20 volts. The electrics are failing: fly the airspeed, altimeter and tachometer, and use the emergency gear drop.',14)}
// radar: warm-up, time on, overheat
const rp=y.dc&&y.ac&&!y.inv&&y.rad;y.rw=cl(y.rw+(rp?h:-h*.5),0,180);y.rh=rp&&y.rad==2?y.rh+h:Math.max(0,y.rh-h*2);if(y.rh>1500&&!y.rt){y.rt=1;say('The radar has overheated and shut itself off. Give it time on standby.',9)}else if(y.rh>1200&&y.rh-h<=1200)say('Radar on for 20 minutes. Set it to standby before it overheats.',9);if(y.rt&&y.rh<600)y.rt=0;y.ron=rp&&y.rad==2&&y.rw>=180&&!y.rt;y.sig=lv&&y.asp&&!y.inv;
// hydraulics: engine driven pumps, and an electric one for the boosters
const pu=n>.45?1:cl((n-.1)/.35,0,1);dz('hm',F.hm||F.hb?0:210*pu,F.hm||F.hb?5:210*pu>y.hm?70:12);dz('hb',F.hb?0:Math.max(210*pu,y.hpu&&lv?185:0),F.hb?4:y.hb<150?70:12);const hy=y.hm>110;
y.cq=cl((Math.max(y.hm,y.hb)-25)/60,.06,1);y.rq=y.cq*(y.boo&&(y.hb>60||y.hm>60)?1:.42*cl(320/Math.max(1,AC.ias),.25,1));y.jk=F.abo&&y.boo?(Math.sin(AC.t*9)+Math.sin(AC.t*14.3))*.16:0;
// air: a gear handle left up keeps feeding the wheel brakes
if(!AC.gnd&&!AC.gear&&AC.gp<.01){if(!y.gu){y.gu=1;y.gt=AC.t;if(!y.ghn)setTimeout(ctl)}if(!y.ghn){AC.pa=Math.max(0,AC.pa-h*.14);if(AC.pa<75&&!y.gm){y.gm=1;say('The gear handle is still up and has bled half the brake air. Set it to neutral on the Flight page of Systems.',10)}}}else y.gu=0;
if(y.emg&&AC.gp>.99){y.emg=0;AC.gear=1;setTimeout(ctl)}
// inlet cone and doors
const nd=syNeed(M);if(F.con);else if(!hy)dz('cn',0,14);else if(AC.gp>.1)dz('cn',0,14);else if(y.cnp&&lv)dz('cn',y.cna?y.p1?nd:y.cn:y.ck,12);dz('ci',y.p1?y.cn:100,y.p1?25:3);
const ce=Math.abs(y.cn-nd),cb=cl((M-1.25)/.35,0,1);let th=1-Math.min(.3,Math.max(0,ce-4)*.012)*cb;
if(run&&M>1.5&&ce>12&&!y.dor&&n>.8){y.sg-=h;if(y.sg<0){y.sg=.5+Math.random()*1.6;FX.sh=Math.max(FX.sh,.4);boomT();y.su=.35;if(!y.m1){y.m1=1;say('Surge. Reheat off, open the anti-surge doors on the Engine page, and slow down.',10)}if(M>1.8&&Math.random()<.35)syFO('The surge has put the engine out. Slow to under Mach 0.9 and relight.')}}else y.m1=ce<6?0:y.m1;y.su=Math.max(0,y.su-h);if(y.su)th*=.4;if(y.dor)th*=.95;
// nozzle and reheat
const nf=(F.noz||!hy)&&run;dz('nz',nf&&!y.nz2&&y.nzs?1:0,1.2);if(y.nz>.2)th*=1-.36*y.nz*(1-(AC.ab||0));y.th=th;y.ar=run&&y.nzs&&!F.noz&&!(F.fps||!y.fps&&run)&&AC.jf>130;y.a2=y.ar&&y.ab2&&y.r2t<240;
y.r2t=(AC.r2||0)>.5&&AC.alt<13000?y.r2t+h:Math.max(0,y.r2t-h*6);if(y.r2t>180&&!y.m2){y.m2=1;say('Three minutes of second reheat. Pull the throttle back for 30 seconds.',8)}if(y.r2t<10)y.m2=0;if(y.r2t>=239&&!F.fire){F.fire=1}
// tail gearing: long arm slow, short arm fast
const a0=cl((km-450)/400-cl((m-5000)/15000,0,.6),0,1);if(!F.aru||!y.ara)dz('arm',y.ara?hy||lv?a0:y.arm:y.ak,y.ara?.6:.25);if(y.ara)y.ak=y.arm;const d=y.arm-a0;y.pq=y.cq*(d<0?1-d*.9:1-d*.55);
// trim moves only with power
if(!(y.tri&&lv)){if(y.tl==null)y.tl=AC.trim;AC.trim=y.tl}else y.tl=null;
// fuel: pressure, and what negative g does to it
const L=AC.jf*.567,pf=lv&&y.fps&&!F.fps;y.pf=pf&&L>80;const g=AC.g??1,lm=!pf?1:(AC.r2||0)>.5?3:(AC.ab||0)>.3?5:15;if(!AC.gnd&&g<.15)y.ng+=h/lm;else if(g>.4)y.ng=Math.max(0,y.ng-h/30);
if(run){if(y.ng>=1){y.ng=.9;syFO('The engine has run out of fuel feed. Get some g back on, then relight.')}else if(!pf&&m>6000&&n>.96){y.nl+=h;if(y.nl>12){y.nl=0;syFO('Not enough fuel pressure up here. Descend below 6,000 m and relight.')}}else y.nl=0}
// pitot ice
const tc=15-1.98*AC.alt/1000;y.ice=cl(y.ice+(lv&&y.pit?-h/140:!AC.gnd&&tc<0&&tc>-12&&AC.cig<12000&&inCloud()?h/50:0),0,1);
// fire
if(F.fire){y.ft+=h;if(!run&&y.bot){F.fire=0;y.ft=0;say('The fire is out. She will not start again. Pick a runway or a field.',12);y.fo=0}else if(y.ft>80)boomGo(25,'The engine fire reached the fuel tanks');else if(run&&y.ft>45){syFO('The fire has stopped the engine. Press the fire bottle now.',10);y.fo=0;F.hm=1}}
// lighting her again in the air
if(!run&&y.fo&&AC.jf>0&&!F.fire){const kt=m>8000?297:243,lp=syLP();if(AC.thr<.04)y.rq0=1;if(y.rel&&lv){y.rl+=h;if(y.rl>45&&!y.m3){y.m3=1;say('Relight switch off. 45 seconds is the limit.',6)}
if(y.rq0&&AC.thr>.05&&y.rl<45){const w=y.tr>5?'The start oxygen is used up.':lp<30?'Needle 1 is under 30%. Lower the nose for speed.':AC.ias<kt?`Too slow to relight. Get ${kt} kt.`:m>10200?'Too high. Relight below 10,000 m.':M>.95?'Too fast. Slow below Mach 0.9.':!pf?'No fuel pressure. Check the service tank pump.':'';if(w){y.lt=0;if(AC.t>(y.wt||0)){y.wt=AC.t+7;say(w,6)}}else{y.lt=(y.lt||0)+h;if(y.lt>5){Object.assign(y,{fo:0,lt:0,rq0:0});AC.eng=true;AC.ef=false;say('She is lit. Bring the power up gently and turn the relight switch off.',10);setTimeout(ctl)}}}}}else if(!y.rel){y.rl=0;y.m3=0}
if(!run&&AC.gnd&&AC.gs<8&&y.fo&&AC.st==null){AC.ef=false;y.fo=0;setTimeout(ctl)}
// gun stoppages
if(DF.fi){y.fs+=h;if(Math.random()<h*(g>6||g<0?.12:.03)){y.jm=1;const c=[1,2,3].find(i=>!y.u['c'+i]);say(c?`The gun has jammed. Press reload charge ${c} on the Weapons page.`:'The gun has jammed and all three charges are used.',8)}}
// the master warning light comes on with every new serious light
const l=syLit(),k=['fire','tank','genD','genA','f450','hydM','hydB','gear'].filter(i=>l[i]).join();if(k!=y.ll){if(k.split(',').some(i=>i&&!y.ll.split(',').includes(i)))y.so=1;if(!k)y.so=0;y.ll=k}};
// which lights are on, for the picture and the switch panel alike
const syLit=()=>{const y=AC.y,L=AC.jf*.567,run=AC.eng!==false,gp=AC.gp||0,km=AC.ias*1.852,t=y.tst;if(y.V<14&&!t)return{};const o={ign:AC.st!=null||!!y.rel,tank:!y.pf,ab1:(AC.ab||0)>.1,ab2:(AC.r2||0)>.3,genD:!y.dc,genA:!y.ac,fire:!!y.f.fire,noz:syOp(),hydB:y.hb<165,hydM:y.hm<165,vent:0,g1:L<850,f450:L<450,g3:L<300,mark:0,cone:y.cn>4,stab:y.arm<.04,trim:Math.abs(AC.trim-y.tn)<9,gear:AC.fp>.05&&gp<.05,flap:AC.fp>.05,brk:AC.sbp>.1,oil:!run||AC.n2<.3,low:!AC.gnd&&!AC.gear&&!!y.rva&&y.dc&&JG.ral.v()<330,u0:gp<.01,d0:gp>.99,rdy:syGun()==''};o.u1=o.u2=o.u0;o.d1=o.d2=o.d0;if(t)for(const k in o)o[k]=1;return o};
const syGun=()=>{const y=AC.y;return!y.gun?'The gun switch is off.':!y.lv?'No power for the gun.':AC.gp>.05?'The gun is locked out while the gear is down.':y.jm?'The gun is jammed.':!y.ld?'The gun is not loaded. Press reload charge 1.':DF.am<=0?'The gun is empty.':''};
const syTrig=()=>{if(!isM()||!AC.y)return 1;const w=syGun();if(w&&DF.tg&&AC.t>(AC.y.gw||0)){AC.y.gw=AC.t+4;say(w,4)}return!w};
// does the radar see it: 30 degrees each side, a little down and well up, 30 km
const syRad=s=>s&&AC.y.ron&&s.f>0&&Math.abs(s.az)<30&&s.el>-3&&s.el<19&&s.r<98400;
// a round lamp lit on the picture
const syDot=(g,x,y,r,c)=>mWr(g,x,y,()=>{const p=mPj(),s=p.s,X=p.X(x),Y=p.Y(y),q=r*s,f=g.createRadialGradient(X,Y,q*.1,X,Y,q*2.6),[a,b]={r:['255,70,40','#ffd6c8'],g:['60,255,90','#e2ffe4'],y:['255,205,90','#fff6d8']}[c];f.addColorStop(0,b);f.addColorStop(.22,`rgba(${a},1)`);f.addColorStop(.38,`rgba(${a},.75)`);f.addColorStop(.5,`rgba(${a},.25)`);f.addColorStop(1,`rgba(${a},0)`);g.save();g.fillStyle=f;g.fillRect(X-q*2.6,Y-q*2.6,q*5.2,q*5.2);g.restore()});
const syDots=g=>{const y=AC.y,l=syLit(),d=MD.radar_warning;if((y.so||y.tst)&&y.V>14&&(y.tst||(performance.now()/260|0)%2))syDot(g,MD._so.x,MD._so.y,10,'r');if(l.rdy)syDot(g,MD._rd.x,MD._rd.y,9,'g');const s=dfSee();if(y.sig&&(syRad(s)&&DF.b&&!DF.b.dead||y.tst))syDot(g,MD._zx.x,MD._zx.y,5,'g');
if(y.spo&&y.lv){const b=DF.b,on=s&&b&&!b.dead&&b.at<35&&s.r<98400&&Math.abs(s.el)<45;for(const[i,x]of[[0,-1],[1,1]])for(const[j,z]of[[0,-1],[1,1]])if(y.tst||on&&(s.az<0)==(x<0)&&(Math.abs(s.az)>90)==(z>0))syDot(g,d.x+x*29.5,d.y+z*18.3,4,'y')}};
// ---------- the switches on the side panels ----------
// Every view is a picture of the same cockpit with its switches set for flight. MV says where each one is, and which piece of the sheet shows it in its other position.
/*MVIEW*/
const syHas=k=>!!MV[k]&&Object.keys(MV[k].m).length>0,syPos=k=>{const y=AC.y;if(k=='gh')return AC.gear?0:y.ghn?2:1;if(k=='rad')return[1,2,0][y.rad];if(k=='emg')return y.emd?1:0;if(k=='fir')return y.cov.fir||y.bot?1:0;const o=SY.find(o=>o.k==k);return!!y[k]!=!!o.d?1:0};
const syPat=(g,vk,X,Y,s,lit)=>{const M=MV[vk],i=syHas(vk)&&jArt('mz-'+vk);if(!i||!AC.y)return;for(const k in M.m){let on;if(k.startsWith('L_'))on=lit&&lit[k.slice(2)];else if(lit)continue;else{const b=k.replace(/2$/,''),two=k!=b&&M.t[b];if(!two&&/2$/.test(k)||k==b)on=syPos(k)==1;else on=syPos(b)==2}if(!on)continue;const[u,v,w,h,x,y]=M.m[k];g.drawImage(i,u,v,w,h,X+x*s,Y+y*s,w*s,h*s)}};
// touching one: the nearest switch to the finger, within reach of a fingertip
const syTap=(cx,cy)=>{if(!isM()||!AC.y||RP.on||AC.boom||AC.end||I.classList.contains('msv'))return;const sd=jSn(),vk=sd?EX.sk:'fw',M=MV[vk];if(!M||!sd&&(EX.on||cpk.s<.4))return;let X,Y,s;if(sd){const V=jSv(innerWidth,VH());s=V.k;X=V.ox;Y=V.oy}else{s=cpk.s;X=cpk.X(-1420);Y=cpk.Y(-230)}
let b=null,d=26;for(const k in M.t){if(!M.m[k]&&!/^(stt|stp|lmp\d)$/.test(k))continue;const[x,y]=M.t[k],e=Math.hypot(X+x*s-cx,Y+y*s-cy)/(/^(gh|emg|fir)$/.test(k)?1.4:1);if(e<d){d=e;b=k}}if(!b)return;
if(b=='gh')return jGear();if(b.startsWith('lmp')){AC.y.tst=1;V3.fg='';say('Lamp test.',2);const y=AC.y;return setTimeout(()=>{y.tst=0;V3.fg=''},1800)}
const o=SY.find(o=>o.k==b),y=AC.y,n=AC.note,c0=y.cov[b];syFlip(o,1);if(AC.note==n||!(AC.nt>AC.t)){if('gx'.includes(o.y)&&y.cov[b]&&!c0&&!y[b])say(`${o.n}. Tap again to use it.`,4);else{const v=syVal(o);say(o.n+(v?', '+v.toLowerCase():'')+'.',3)}}};
// working a switch
const syFlip=(o,v)=>{const y=AC.y,k=o.k;if(!y||RP.on||AC.boom)return;const T=(t,s=6)=>say(t,s);
if('gx'.includes(o.y)&&!y.cov[k]&&!y[k]){y.cov[k]=1;return syDraw(1)}
if(o.y=='t'||o.y=='g'){if(k=='ghn'&&(AC.gear||AC.gp>.01))return T(AC.gnd?'The gear handle stays down on the ground.':'The gear handle is down. Bring the gear up first.');y[k]=y[k]?0:1;if(o.y=='g'&&!y[k])y.cov[k]=0;if(k=='rel'&&y.rel){y.rl=0;y.tr++;if(AC.thr<.04)y.rq0=1}if(k=='cna'&&!y.cna)y.ck=Math.round(y.cn/5)*5;if(k=='ara'&&!y.ara)y.ak=y.arm;if(k=='ghn')setTimeout(ctl)}
else if(o.y=='r')y[k]=(y[k]+1)%3;
else if(o.y=='s'){if(k=='ck'){if(y.cna)return T('Set КОНУС АВТОМАТ off first.');y.ck=cl(y.ck+v*5,0,100)}else{if(y.ara)return T('Set АРУ АВТОМАТ off first.');y.ak=cl(y.ak+v*.1,0,1)}}
else if(k=='sor')y.so=0;else if(k=='stt')jGo();else if(k=='stp'){if(AC.eng===false)T('The engine is already stopped.');else{syFO('');AC.thr=0;y.fo=y.f.fire?0:1;T(AC.gnd?'Engine shut down.':'Engine shut down. Hold 270 kt in the glide.')}y.cov.stp=0}
else if(k=='fir'){if(y.bot)T('The bottle is empty.');else{y.bot=1;if(!y.f.fire)T('Fire bottle used.');else if(AC.eng!==false){T('The bottle went off with the engine still running. Shut it down.',8)}}}
else if(k=='nos'){y.nos=1;T('Nose leg released.')}else if(k=='emg'){if(AC.gp>.99)T('The gear is already down.');else if(AC.gear||!y.ghn)T('Set the gear handle to neutral first.');else if(!y.nos)T('Release the nose leg first, or it will stay up.');else if(AC.ias>324)T('Slow below 324 kt first.');else if(AC.pe<40)T('The spare air bottle is empty.');else{y.emg=y.emd=1;AC.pe-=45;T('Emergency air is pushing the gear down.')}}
else if(k[0]=='c'){if(!y.lv||!y.gun)return T('Switch the gun on first.');if(y.u[k])return T('That charge has been used.');y.u[k]=1;y.ld=1;y.jm=0;T('Gun loaded.')}
V3.fg='';ctl();syDraw(1)};
// before the start button does anything, everything it needs has to be on
const syWhy=()=>{const y=AC.y;return!y.bat?'The battery is off.':!y.po1?'Inverter 1 is off.':!y.fps?'The service tank pump is off.':!y.apu?'The start unit is off.':!y.scr?'ЗАПУСК is set to cold crank.':y.f.fire?'She is on fire.':''};
const sySet=(...k)=>()=>{for(const i of k)AC.y[i]=1;V3.fg='';syDraw(1)},syOn=(...k)=>()=>k.every(i=>AC.y[i]);
const syCold=()=>[['View, Systems, POWER page: inverters 1 and 2, battery, DC generator on.',syOn('po1','po2','bat','gdc'),{},sySet('po1','po2','bat','gdc')],
['Fuel pumps on: group 1, group 3 and the service tank.',syOn('fp1','fp3','fps'),{},sySet('fp1','fp3','fps')],
['ENGINE page: start unit on.',syOn('apu'),{},sySet('apu')],
['Throttle at idle, then ЗАПУСК НА ЗЕМЛЕ. The ignition light stays on until she reaches idle.',()=>AC.eng!==false,{}],
['POWER: AC generator on, its red light goes out. ENGINE: both reheat switches on.',syOn('gac','nzs','ab2'),{},sySet('gac','nzs','ab2')],
['FLIGHT page: everything in the top row and trim, pitot heat and radio altimeter on.',syOn('hpu','boo','sps','cnp','tri','pit','rva'),{},sySet('hpu','boo','sps','cnp','tri','pit','rva')],
['WEAPONS page: gun, sight and СПО on, radar to standby to warm up, reload charge 1.',()=>AC.y.gun&&AC.y.asp&&AC.y.rad&&AC.y.spo&&AC.y.ld,{},()=>{Object.assign(AC.y,{gun:1,asp:1,spo:1,ld:1,rad:AC.y.rad||1});AC.y.u.c1=1;syDraw(1)}]];
const syFail=k=>{const y=AC.y,f=SYF[k];if(k=='flm')return syFO(f[1]+' '+f[2],24);y.f[k]=1;if(k=='hb')y.f.hm=1;if(f[1])say(f[1]+' '+f[2],24)};
// ---------- the switch panel ----------
let SYE=null;const SYX={p:0,sel:null,k:''};
const syOpen=v=>{if(v===undefined)v=!I.classList.contains('msv');if(!isM())v=false;if(v&&!SYE)syMk();I.classList.toggle('msv',!!v);SYX.k='';if(v)requestAnimationFrame(()=>syDraw(1));vpU()};
const syMk=()=>{const P=SYE=document.createElement('div');P.id='msp';P.setAttribute('role','group');P.setAttribute('aria-label','MiG-21 systems');const c=document.createElement('canvas');c.id='msc';c.setAttribute('aria-hidden','true');P.append(c);const H=document.createElement('div');H.id='msh';H.innerHTML='<div role="tablist"></div><p aria-live="polite"></p><button id="msn" hidden>Do it</button><button id="msx" aria-label="Close systems">Close</button>';P.append(H);
SYP.forEach((t,i)=>{const b=document.createElement('button');b.textContent=t;b.setAttribute('role','tab');b.onclick=()=>{SYX.p=i;SYX.sel=null;syDraw(1)};H.firstChild.append(b)});H.querySelector('#msx').onclick=()=>syOpen(false);H.querySelector('#msn').onclick=()=>{const s=F0?.st[F0.s];if(s?.[3]){s[3]();chk();card();ctl();syDraw(1)}};
for(const o of SY){const b=o.b=document.createElement('button');b.setAttribute('aria-label',o.n);let id=null;const up=()=>{if(id===null)return;id=null;o.dn=0;if(o.k=='lmp'){AC.y.tst=0;V3.fg=''}syDraw(1)};b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(id!==null)return;id=e.pointerId;try{b.setPointerCapture(id)}catch{}o.dn=1;SYX.sel=o;SYX.n0=AC.note;const r=b.getBoundingClientRect();if(o.k=='lmp'){AC.y.tst=1;V3.fg='';syDraw(1)}else syFlip(o,e.clientX<r.left+r.width/2?-1:1)});for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,up);b.addEventListener('keydown',e=>{if((e.key==' '||e.key=='Enter')&&!e.repeat){e.preventDefault();e.stopPropagation();SYX.sel=o;SYX.n0=AC.note;syFlip(o,1)}});P.append(b)}
I.append(P)};
const syVal=o=>{const y=AC.y,v=y[o.k];return o.k=='ck'?Math.round(y.ck)+'%':o.k=='ak'?(y.arm<.04?'LONG':y.arm>.96?'SHORT':Math.round(y.arm*100)+'%'):o.y=='r'?['OFF','STANDBY',y.rt?'HOT':y.rw<180?'WARMING':'ON'][v]:/^c\d/.test(o.k)?y.u[o.k]?'USED':'READY':o.k=='fir'?y.bot?'USED':'READY':o.k=='nos'?y.nos?'RELEASED':'LOCKED':o.y=='m'||o.y=='x'?'':v?'ON':'OFF'};
const syDraw=f=>{const P=SYE,y=AC.y;if(!P||!y||!I.classList.contains('msv'))return;if(!isM())return syOpen(false);const W=P.clientWidth,H=P.clientHeight;if(!W)return;const pr=innerHeight>innerWidth,l=syLit(),n=dark(),st=F0?.st[F0.s],fl=y.so&&(performance.now()/300|0)%2,L=SY.filter(o=>o.p==SYX.p),el=P.querySelector('p');
const o=SYX.sel,msg=AC.note&&AC.nt>AC.t&&(!o||AC.note!=SYX.n0)?AC.note:o?`${o.n}${syVal(o)?', '+syVal(o).toLowerCase():''}. ${o.w}`:st?st[0]:`${y.V.toFixed(1)} V   Main ${Math.round(y.hm)}   Booster ${Math.round(y.hb)}   Brake air ${Math.round(AC.pa)}   Spare ${Math.round(AC.pe)}`;if(el.textContent!=msg)el.textContent=msg;P.querySelector('#msn').hidden=!st?.[3]||!!AC.end;
const key=[W,H,SYX.p,n,pnl(),fl,JSON.stringify(l),L.map(o=>[y[o.k],o.dn,y.cov[o.k],syVal(o)])].join();if(key==SYX.k&&!f)return;SYX.k=key;[...P.querySelectorAll('[role=tab]')].forEach((b,i)=>b.setAttribute('aria-selected',i==SYX.p));
const q=Math.min(3,devicePixelRatio||1),c=P.firstChild;if(c.width!=Math.round(W*q)||c.height!=Math.round(H*q)){c.width=Math.round(W*q);c.height=Math.round(H*q)}const g=c.getContext('2d');g.setTransform(q,0,0,q,0,0);g.textBaseline='middle';const lg=(a,b,c,d,...S)=>{const l=g.createLinearGradient(a,b,c,d);S.forEach((z,i)=>l.addColorStop(i/(S.length-1),z));return l},sh=(b,yy,f)=>{g.save();g.shadowColor='#000b';g.shadowBlur=b;g.shadowOffsetX=b*.3;g.shadowOffsetY=yy;f();g.restore()},ci=(x,y,r,f)=>{g.fillStyle=f;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
// painted metal
g.fillStyle=lg(0,0,W*.3,H,'#1f97a3','#17818f','#0f6a77');g.fillRect(0,0,W,H);g.save();g.globalAlpha=.10;g.fillStyle=g.createPattern(speck(),'repeat');g.fillRect(0,0,W,H);g.globalAlpha=.35;g.fillStyle=g.createPattern(grain(),'repeat');g.fillRect(0,0,W,H);g.restore();const top=pr?92:58;g.fillStyle='#101314e6';g.fillRect(0,0,W,top-4);ln(g,0,top-4,W,top-4,'#062f36',2);
// the lights that belong to this page
const LT=[[['genD','ГЕНЕР.=','r'],['genA','ГЕНЕР.~','r'],['tank','РАСХОДН. БАК','r'],['g1','1 ГР. БАКОВ','g'],['f450','450 ЛИТ.','r'],['g3','3 ГР. БАКОВ','g']],[['ign','ЗАЖИГ.','r'],['ab1','ФОРСАЖ','g'],['ab2','2-Й ФОРСАЖ','g'],['noz','СТВОРКИ РС','g'],['fire','ПОЖАР','r'],['cone','КОНУС','g']],[['hydB','ДАВЛ. БУСТ.','y'],['hydM','ДАВЛ. ОСН.','y'],['stab','СТАБ. ПОСАД.','g'],['trim','ТРИММ. НЕЙТР.','g'],['gear','ВЫПУСТИ ШАССИ','r'],['oil','МАСЛО','r']],[['rdy','ГОТОВН.','g'],['lk','ЗАХВАТ','g']]][SYX.p],lh=pr?24:20;l.lk=syRad(dfSee());{const w=Math.min((W-20)/LT.length,pr?66:96),x0=W/2-w*LT.length/2;g.fillStyle='#241710';rr(g,x0-6,top+2,w*LT.length+12,lh+8,4);g.fill();LT.forEach(([k,t,c],i)=>{const on=l[k],x=x0+i*w+2,C={r:['#ff5a3a','#5a130b','#6d261d'],g:['#6cff84','#0d4a1c','#1f5a2c'],y:['#ffc648','#5c3d08','#6b5019']}[c];g.fillStyle=on?C[1]:'#0b0d0d';if(on){g.shadowColor=C[0];g.shadowBlur=9}g.fillRect(x,top+6,w-4,lh);g.shadowBlur=0;g.strokeStyle=on?C[0]:'#8b8f88';g.lineWidth=1;g.strokeRect(x+.5,top+6.5,w-5,lh-1);tx(g,t,x+w/2-2,top+6+lh/2,Math.min(9.5,(w-8)/(t.length*.7)),on?'#fff':C[2])})}
const y0=top+lh+16,nc=pr?4:Math.min(6,Math.ceil(L.length/2)),nr=Math.ceil(L.length/nc),cw=(W-12)/nc,ch=(H-y0-6)/nr;
L.forEach((o,i)=>{const r=i/nc|0,nn=Math.min(nc,L.length-r*nc),x=6+(i%nc)*cw+(nc-nn)*cw/2,Y=y0+r*ch,cx=x+cw/2,v=y[o.k],on=!!v;o.b.style.cssText=`display:block;left:${x}px;top:${Y}px;width:${cw}px;height:${ch}px`;o.b.setAttribute('aria-pressed',on);const T=o.t.split('|'),pw=Math.min(cw-8,86),ph=22,z=cl((ch-ph-14)/46,.62,1.25);
g.fillStyle='#0d0f0f';rr(g,cx-pw/2,Y+2,pw,ph,2);g.fill();T.forEach((t,j)=>tx(g,t,cx,Y+2+ph/2+(j-(T.length-1)/2)*9.6,Math.min(9.4,(pw-6)/(t.length*.64)),'#f1efe6'));const cy=Y+ph+(ch-ph)*.46,val=syVal(o);if(val)tx(g,val,cx,Y+ch-6.5,8.6,on||o.y=='m'?'#fff':'#c4e6ea');
const nut=()=>{sh(4,2,()=>{g.fillStyle=lg(cx-10*z,cy-10*z,cx+10*z,cy+10*z,'#f0f1f0','#83888a','#c9ccce');g.beginPath();for(let a=0;a<6;a++)g.lineTo(cx+Math.cos(a*Math.PI/3+.5)*9.6*z,cy+Math.sin(a*Math.PI/3+.5)*9.6*z);g.closePath();g.fill()});ci(cx,cy,6*z,'#24282a')},bat=(d,cap)=>sh(6,4,()=>{const Q=17*z;if(!d){ci(cx,cy,6.4*z,lg(cx-6*z,cy-6*z,cx+6*z,cy+6*z,'#fff','#8a8f92'));ci(cx,cy,4.6*z,cap);return}g.fillStyle=lg(cx-5*z,0,cx+5*z,0,'#7f8487','#fafafa','#73787b');g.beginPath();g.moveTo(cx-2.6*z,cy);g.lineTo(cx-4*z,cy+d*Q);g.lineTo(cx+4*z,cy+d*Q);g.lineTo(cx+2.6*z,cy);g.fill();g.fillStyle=lg(cx-5*z,0,cx+5*z,0,'#0006','#fff5','#0006');g.fillStyle=cap;rr(g,cx-4.6*z,d>0?cy+Q*.42:cy-Q*1.06,9.2*z,Q*.64,2.6*z);g.fill();g.fillStyle=lg(cx-5*z,0,cx+5*z,0,'#0007','#fff6','#0007');rr(g,cx-4.6*z,d>0?cy+Q*.42:cy-Q*1.06,9.2*z,Q*.64,2.6*z);g.fill()}),
cover=()=>{const w=34*z,h=30*z;sh(7,5,()=>{g.fillStyle=lg(0,cy-h/2,0,cy+h/2,'#e8443a','#c01f1c','#7d0d0d');rr(g,cx-w/2,cy-h/2,w,h,4*z);g.fill()});g.fillStyle='#ffffff30';rr(g,cx-w/2+3,cy-h/2+2,w-6,4*z,2);g.fill();g.fillStyle='#0003';g.fillRect(cx-w*.28,cy+h*.05,w*.56,3*z);g.fillRect(cx-w*.28,cy+h*.22,w*.56,3*z)};
if('gx'.includes(o.y)&&!y.cov[o.k]&&!on)cover();else{if('gx'.includes(o.y)){g.fillStyle=lg(0,cy-28*z,0,cy-20*z,'#e8443a','#8f1211');rr(g,cx-17*z,cy-27*z,34*z,7*z,2);g.fill()}
if('tgr'.includes(o.y)){nut();bat(o.y=='r'?[1,0,-1][v]:on?-1:1,{gun:'#c92a22',inv:'#c92a22',rel:'#c92a22',nz2:'#c92a22',dor:'#c92a22'}[o.k]||(o.p==0||o.p==2?'#efe8cc':'#dfe3e2'))}
else if(o.y=='s'){sh(6,4,()=>ci(cx,cy,14*z,lg(cx-14*z,cy-14*z,cx+14*z,cy+14*z,'#5b6063','#1a1c1e')));ci(cx,cy,10*z,lg(cx,cy-10*z,cx,cy+10*z,'#2b2e30','#0e0f10'));const a=(o.k=='ck'?y.ck/100:y.ak)*270-135;ln(g,...pol(cx,cy,3*z,a),...pol(cx,cy,10*z,a),'#f4f2e8',2.4);tx(g,'−',cx-cw*.36,cy,18,'#fff');tx(g,'+',cx+cw*.36,cy,18,'#fff')}
else{const lit=o.k=='sor'&&fl,C=o.k=='sor'||o.y=='x'?['#ff6a50','#b8201a','#5d0b09']:['#4a4e50','#1d1f21','#070808'];sh(5,3,()=>ci(cx,cy,15*z,lg(cx-15*z,cy-15*z,cx+15*z,cy+15*z,'#eceeee','#767b7d','#b9bdbf')));if(lit){g.shadowColor='#ff4a2a';g.shadowBlur=18}ci(cx,cy+(o.dn?1:0),11.4*z,lit?'#ff8466':lg(cx,cy-11*z,cx,cy+11*z,...C));g.shadowBlur=0;if(!o.dn&&!lit){g.fillStyle='#ffffff26';g.beginPath();g.ellipse(cx,cy-5*z,7*z,3.4*z,0,0,7);g.fill()}}}});
for(const[a,b]of[[7,H-7],[W-7,H-7],[7,top+8],[W-7,top+8]])screw(g,a,b,2.8);if(n){g.fillStyle=n==2?'rgba(16,2,0,.38)':'rgba(4,6,11,.3)';g.globalCompositeOperation='multiply';g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over'}};
