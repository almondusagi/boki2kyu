const scope=self.registration.scope;
const prefix='boki-biyori:'+scope+':';
const cacheName=prefix+'20261226-muse-1';
const urls=['./','index.html','bank.js','../style.css','../app.js','../muse-sync.js','../core.js','../study.svg','manifest.webmanifest','icon.svg','icon-180.png','icon-192.png','icon-512.png'].map(x=>new URL(x,scope).href);
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==cacheName)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const url=e.request.url.split('?')[0];if(!urls.includes(url))return;e.respondWith((async()=>{const c=await caches.open(cacheName);try{const r=await fetch(e.request,{cache:'no-store'});if(r.ok)await c.put(e.request,r.clone());return r}catch(e2){return await c.match(e.request)||Response.error()}})())});
