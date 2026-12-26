const scope=self.registration.scope;
const prefix='boki-biyori:'+scope+':';
const cacheName=prefix+'20261226-5-export';
const urls=['./','index.html','bank.js','../style.css','../app.js','../core.js','../study.svg','manifest.webmanifest','icon.svg','icon-180.png','icon-192.png','icon-512.png'].map(x=>new URL(x,scope).href);
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const cache=await caches.open(cacheName);
  await cache.addAll(urls.map(x=>new Request(x,{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==cacheName)await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=e.request.url.split('?')[0];
  if(urls.includes(url))e.respondWith((async()=>{
    const c=await caches.open(cacheName);
    return await c.match(url)||fetch(e.request);
  })());
});