// Keeps the app working offline. Online, the newest version is always used.
const CACHE="affirmation-journal-1";
const FILES=["./","manifest.webmanifest","nunito.woff2","fraunces.woff2","icon-192.png","icon-512.png","apple-touch-icon.png"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET"||!e.request.url.startsWith(self.registration.scope))return;
  // Always ask the server for the page itself, so updates show up right away
  const page=e.request.mode==="navigate";
  e.respondWith((page?fetch(e.request.url,{cache:"no-cache"}):fetch(e.request)).then(r=>{
    if(r.ok){const copy=r.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(e.request,copy)))}
    return r;
  }).catch(async()=>await caches.match(e.request)||(e.request.mode==="navigate"?caches.match("./"):Response.error())));
});
