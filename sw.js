// keeps the game's files on the phone. Every address has a fingerprint (?h=), so a saved copy is never out of date
const BOX='yard-strike-files';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
const mine=u=>{const x=new URL(u);return x.origin===location.origin&&x.searchParams.has('h')};
const keep=async(c,r,a)=>{if(a.ok&&a.status===200)try{await c.put(r.url,a)}catch{}};
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||!mine(r.url))return;e.respondWith((async()=>{let c;try{c=await caches.open(BOX);const a=await c.match(r.url);if(a)return a}catch{}const a=await fetch(r);if(c)e.waitUntil(keep(c,r,a.clone()));return a})())});
// after an update: throw out files that are no longer used, and save the ones the page already has
self.addEventListener('message',e=>{const{all,have}=e.data||{};if(!Array.isArray(all)||!Array.isArray(have))return;e.waitUntil((async()=>{const c=await caches.open(BOX),ok=new Set(all);for(const r of await c.keys())if(!ok.has(r.url))await c.delete(r);for(const u of new Set(have))if(mine(u)&&!await c.match(u))try{const a=await fetch(u,{cache:"force-cache"});if(a.ok)await c.put(u,a)}catch{}})())});
