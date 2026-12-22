// Keeps the app working offline. The newest version is used whenever the internet answers in time.
const CACHE="affirmation-journal-1";
const FILES=["./","manifest.webmanifest","nunito.woff2","fraunces.woff2","icon-192.png","icon-512.png","apple-touch-icon.png"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET"||!e.request.url.startsWith(self.registration.scope))return;
  const page=e.request.mode==="navigate",key=page?"./":e.request;
  // Always ask the server for the page itself, so updates show up right away
  const net=(page?fetch(e.request.url,{cache:"no-cache"}):fetch(e.request)).then(async r=>{
    if(r.ok){const copy=r.clone();await (await caches.open(CACHE)).put(key,copy)}
    return r;
  });
  e.waitUntil(net.catch(()=>{}));
  e.respondWith((async()=>{
    const saved=await caches.match(key);
    if(!saved)return net;
    if(!page)return saved; // fonts and icons: show the saved copy, refresh it quietly
    // No answer in 3 seconds, or a broken answer: open the saved copy
    const late=new Promise(ok=>setTimeout(()=>ok(null),3000));
    const r=await Promise.race([net.catch(()=>null),late]);
    return r&&r.ok?r:saved;
  })());
});
