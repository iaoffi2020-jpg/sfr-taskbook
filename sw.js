// Keeps a copy of the task book page on the device so it opens without a signal.
// The newest version is always tried first. Tracker sheet traffic is never cached here.
const CACHE='sfr-taskbook',HOME=new URL('./',self.location).href,WAIT=5000;
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll([HOME,'export-lib.js'])))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
async function newest(key){const c=await caches.open(CACHE),old=await c.match(key);
  const net=fetch(key,{cache:'no-cache'}).then(async r=>{if(r.ok){await c.put(key,r.clone());return r}return old||r});
  if(!old)return net;
  return Promise.race([net.catch(()=>old),new Promise(r=>setTimeout(()=>r(old),WAIT))])}
async function font(req){const c=await caches.open(CACHE),old=await c.match(req);if(old)return old;
  const r=await fetch(req);if(r.ok||r.type==='opaque')c.put(req,r.clone());return r}
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;
  if(u.href.startsWith(HOME)){
    if(q.mode==='navigate'){const p=u.href.slice(HOME.length).split(/[?#]/)[0];if(p===''||p==='index.html')e.respondWith(newest(HOME))}
    else if(u.pathname.endsWith('/export-lib.js'))e.respondWith(newest(new URL('export-lib.js',HOME).href))}
  else if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))e.respondWith(font(q))});
