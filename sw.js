/* Azxis offline: everything the game needs is kept on the device. It always starts from what is kept, so it opens at once with or
   without a connection; when online it quietly fetches newer copies for next time. A new version gets a new cache name. */
const CACHE='azxis-2174d1123c';
const FILES=["./", "index.html", "manifest.webmanifest", "apple-touch-icon.png", "icon-192.png", "icon-512.png", "surf/bark.png", "surf/wood.png", "surf/fur.png", "surf/metal.png", "surf/sand.png", "surf/ground.png"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('azxis-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const req=e.request,url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==location.origin)return;
  const nav=req.mode==='navigate';
  e.respondWith(caches.open(CACHE).then(async c=>{
    const hit=await c.match(nav?'index.html':req,{ignoreSearch:true});
    /* refresh in the background, so the next start has any update */
    const fresh=fetch(req,{cache:'no-cache'}).then(r=>{if(r&&r.ok&&r.type==='basic')c.put(nav?'index.html':req,r.clone());return r}).catch(()=>null);
    if(hit){e.waitUntil(fresh);return hit}
    const r=await fresh;if(r)return r;
    return nav?(await c.match('index.html'))||Response.error():Response.error()}))});
