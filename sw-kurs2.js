/* Service Worker für Kurs 2: erst Netz (damit Updates ankommen), ohne Netz aus dem Speicher.
   Nach Änderungen an Icons oder Manifest die Versionsnummer erhöhen. */
const CACHE='kurs2-v2';
const FILES=['kurs2.html','favicon-kurs2-32.png'];
const URLS=FILES.map(f=>new URL(f,self.location).href);
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('kurs2-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const url=e.request.url.split(/[?#]/)[0];
  if(e.request.method!=='GET'||!URLS.includes(url)) return;   /* Kurs 1 bleibt unberührt */
  e.respondWith(fetch(e.request).then(res=>{
    if(res.ok){const copy=res.clone(); e.waitUntil(caches.open(CACHE).then(c=>c.put(url,copy)));}
    return res;
  }).catch(()=>caches.match(url)));
});
