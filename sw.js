// keeps the trainer, terrain and any airport photos already seen on the device
const APP='app-v1',TER='terrain-v1',PIC='photos-v1',MAXP=3000;let np=0;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(![APP,TER,PIC].includes(k)&&/^(app|terrain|photos)-v/.test(k))await caches.delete(k);await self.clients.claim()})()));
const keep=async(n,q,r)=>{if(r&&(r.ok||r.type=='opaque'))try{await(await caches.open(n)).put(q,r.clone())}catch{}return r};
const first=async(n,q)=>await(await caches.open(n)).match(q)||keep(n,q,await fetch(q));
const fresh=async q=>{const c=await caches.open(APP),old=()=>c.match(q,{ignoreSearch:true});const net=(q.mode=='navigate'?fetch(q.url,{cache:'no-cache'}):fetch(q)).then(async r=>{if(r.ok){if(/\.js$/.test(new URL(q.url).pathname))for(const k of await c.keys())if(new URL(k.url).pathname==new URL(q.url).pathname&&k.url!=q.url)await c.delete(k);await keep(APP,q,r)}return r});net.catch(()=>{});
const exact=q.mode!='navigate'&&/\?v=/.test(q.url)&&await c.match(q);if(exact)return exact;
try{return await Promise.race([net,new Promise((_,x)=>setTimeout(x,4000))])}catch{return await old()||net}};
const trim=async()=>{const c=await caches.open(PIC),k=await c.keys();for(const q of k.slice(0,Math.max(0,k.length-MAXP)))await c.delete(q)};
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!='GET')return;const u=new URL(q.url);
if(u.origin==location.origin){if(/index\.html\?t=/.test(u.href))return;if(!u.pathname.startsWith(new URL(self.registration.scope).pathname))return;e.respondWith(/\/(t\/[^/]+\.(png|json)|rend\/|three-g2\.min\.js|engine-audio-2\.js|jet-audio-2\.js|rattle-1\.js|boom-1\.js|gun-1\.js|plane-ao-14\.js|icon\.png)/.test(u.pathname)&&!/t\/index\.json/.test(u.pathname)?first(APP,q):fresh(q))}
else if(u.hostname=='s3.amazonaws.com'&&u.pathname.startsWith('/elevation-tiles-prod/'))e.respondWith(first(TER,q));
else if(u.hostname=='basemap.nationalmap.gov'||u.hostname=='tiles.maps.eox.at'){e.respondWith(first(PIC,q));if(++np%200==0)e.waitUntil(trim())}
else if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))e.respondWith(first(APP,q))});
