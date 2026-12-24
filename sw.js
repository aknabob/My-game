// Change the version number whenever you upload a new index.html
const V='akeem-v4',F=['./','index.html','ayo.html','draughts.html','music.js','net.js','manifest.webmanifest','icon-192.png','icon-512.png'];
// Some hosts redirect page.html to /page; save a clean copy so Chrome will open it
async function save(){const c=await caches.open(V);await Promise.all(F.map(async f=>{const r=await fetch(f,{cache:'reload'});if(!r.ok)throw new Error(f);
await c.put(f,new Response(await r.blob(),{status:200,headers:r.headers}))}))}
self.addEventListener('install',e=>e.waitUntil(save().then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('akeem-')&&x!=V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request))));
