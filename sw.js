/* Keeps the planner opening without internet. Its own files: network first, then the saved copy. Nothing from other sites is stored here. */
const C='planner-2',F=['./','index.html','app.css','fonts.css','js/store.js','js/app.js','js/worship.js','js/api.js','js/together.js','js/main.js','faith.json','quran.json','manifest.webmanifest','icon.svg'];
addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('planner-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const u=new URL(e.request.url),own=u.href.startsWith(registration.scope);if(e.request.method!=='GET'||e.request.headers.has('range')||!own)return;
 e.respondWith((async()=>{const c=await caches.open(C);
  try{const r=await fetch(e.request);if(r.status===200)e.waitUntil(c.put(e.request,r.clone()));return r}catch(x){const h=await c.match(e.request,{ignoreSearch:true});if(h)return h;throw x}})())});
