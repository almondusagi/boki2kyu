// Keep existing home-screen shortcuts working while moving to grade-specific scopes.
const root=self.registration.scope;
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  await caches.delete('boki2-cbt-ghpages-v1');
  await self.clients.claim();
  for(const c of await self.clients.matchAll({type:'window'})){
    const u=c.url.split(/[?#]/)[0];
    if(u===root||u===root+'index.html')await c.navigate(root+'2/');
  }
})()));
self.addEventListener('fetch',e=>{
  const u=e.request.url.split('?')[0];
  if(e.request.mode==='navigate'&&(u===root||u===root+'index.html'))e.respondWith(Response.redirect(root+'2/',302));
});