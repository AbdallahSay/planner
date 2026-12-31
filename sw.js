/* Keeps the planner opening without internet, and shows message notifications while it is closed.
   planner-N: the site's own files. The Quran text, fonts and dhikr recordings come from the kept copy first; the rest from the web first, or the kept copy when the web is slow or gone.
   voice-1: recitations the owner downloaded (js/offline.js). voice-own: the dhikr recordings. */
const C='planner-7',F=['./','index.html','app.css','fonts.css','js/store.js','js/app.js','js/worship.js','js/api.js','js/offline.js','js/together.js','js/push.js','js/pray.js','js/adhan.js','js/azkar.js','js/main.js','faith.json','quran.json','manifest.webmanifest','icon.svg','icon-180.png','icon-192.png','icon-512.png','badge.png'];
const AUD=[66,67,69,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,93,94,95,96,98,104,105,106,111,216,240,241,'adhan','adhan-fajr'];
const fresh=u=>new Request(u,{cache:'reload'});
addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(C);await c.addAll(F.map(fresh));const css=await(await c.match('fonts.css')).text();await c.addAll([...new Set([...css.matchAll(/url\((fonts\/[^)]+)\)/g)].map(m=>m[1]))]);await skipWaiting()})()));
addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('planner-')&&k!==C)await caches.delete(k);await clients.claim()})()));
addEventListener('message',e=>{if(e.data==='keep-audio')e.waitUntil((async()=>{const c=await caches.open('voice-own');for(const n of AUD){const u=`audio/${n}.mp3`;if(!await c.match(u))try{await c.add(u)}catch{return}}})())});
// players ask for a part of the file, so the kept copy is cut to that part
async function part(r,range){const b=await r.blob(),m=/^bytes=(\d*)-(\d*)$/.exec(range||''),h={'Content-Type':'audio/mpeg','Accept-Ranges':'bytes'};if(!m||!m[1]&&!m[2])return new Response(b,{headers:{...h,'Content-Length':b.size}});
 const from=m[1]?+m[1]:Math.max(0,b.size-m[2]),to=m[1]&&m[2]?Math.min(+m[2],b.size-1):b.size-1;if(from>=b.size||from>to)return new Response(null,{status:416,headers:{'Content-Range':`bytes */${b.size}`}});
 return new Response(b.slice(from,to+1,'audio/mpeg'),{status:206,headers:{...h,'Content-Range':`bytes ${from}-${to}/${b.size}`,'Content-Length':to-from+1}})}
/* pictures in News: kept when their site allows it, and shown again without internet */
const noCors=new Set;async function pic(e,q,u){const c=await caches.open('pics-1'),h=await c.match(q.url);if(h)return h;
 if(!noCors.has(u.host))try{const r=await fetch(q.url,{mode:'cors',credentials:'omit',referrerPolicy:'no-referrer'});if(r.ok){const k=r.clone();e.waitUntil((async()=>{await c.put(q.url,k);const L=await c.keys();for(const x of L.slice(0,Math.max(0,L.length-150)))await c.delete(x)})().catch(()=>{}));return r}}catch{if(navigator.onLine)noCors.add(u.host)}
 return fetch(q)}
addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method==='GET'&&q.destination==='image'&&u.protocol==='https:'&&u.origin!==location.origin)return e.respondWith(pic(e,q,u));if(q.method!=='GET'||!u.href.startsWith(registration.scope))return;const p=u.href.slice(registration.scope.length),range=q.headers.get('range');
 if(p.startsWith('off/')){const to=decodeURIComponent(p.slice(4));return e.respondWith((async()=>{const h=await(await caches.open('voice-1')).match(to);return h?part(h,range):/^https:/.test(to)?Response.redirect(to):Response.error()})())}
 if(p.startsWith('audio/'))return e.respondWith((async()=>{const h=await(await caches.open('voice-own')).match(u.origin+u.pathname);return h?part(h,range):fetch(q)})());
 if(range)return;
 e.respondWith((async()=>{const c=await caches.open(C),old=()=>c.match(q,{ignoreSearch:true});if(/^(fonts\/|quran\.json)/.test(p)){const h=await old();if(h)return h}
  const net=fetch(q).then(r=>{if(r.status===200)e.waitUntil(c.put(q,r.clone()));return r});net.catch(()=>{});
  const slow=new Promise(r=>setTimeout(r,4000)).then(old).then(h=>h||net);
  try{return await Promise.race([net,slow])}catch(x){const h=await old();if(h)return h;throw x}})())});
/* messages */
const PN={f:'الفجر',z:'الظهر',a:'العصر',m:'المغرب',i:'العشاء'};
async function prayer(d){const n=+d.n||0,now=Date.now(),h=new Date();let k=d.p;
 // a note for the prayer's own time: the planner left the table of times
 if(k==='t'){k='';try{const L=await(await(await caches.open('data-1')).match('pray-times')).json(),m=now/6e4;for(const[at,x]of L)if(m>=at-2&&m-at<25)k=x}catch{}}
 const w='صلاة '+(k==='z'&&h.getDay()===5?'الجمعة':PN[k]),t=k==='x'?'تنبيهات الصلاة شغّالة':!k?'حان وقت الصلاة':n?`فاضل ${n} ${n<11?'دقايق':'دقيقة'} على ${w}`:'حان وقت '+w;
 const seen=(await clients.matchAll({type:'window'})).some(c=>c.visibilityState==='visible'),snd=d.s&&PN[k]&&!seen;
 // one note for each prayer of the day, even if it arrives twice
 return registration.showNotification(t,{body:k==='x'?'كده هيوصلك تنبيه كل صلاة.':snd?'دوس هنا عشان تسمع الأذان.':'',tag:k==='x'?'pray-x':`pray-${k||'t'}-${h.getMonth()+1}-${h.getDate()}${n?'-soon':''}`,icon:'icon-192.png',badge:'badge.png',dir:'rtl',lang:'ar',data:snd?{adhan:k,at:now}:'dhikr'})}
addEventListener('message',e=>{if(e.data?.pray&&PN[e.data.pray.p])e.waitUntil(prayer(e.data.pray))});
addEventListener('push',e=>e.waitUntil((async()=>{let d={};try{d=e.data.json()}catch{}
 if(d.p==='x'||d.p==='t'||PN[d.p])return prayer(d);
 // Apple needs a notification every time; elsewhere an open planner already shows the message
 if(!d.test&&/Chrome|Firefox/.test(navigator.userAgent)&&(await clients.matchAll({type:'window'})).some(c=>c.visibilityState==='visible'))return;
 await registration.showNotification(String(d.t||'2027 planner'),{body:String(d.x||'You have a new message.'),tag:String(d.k||'us'),icon:'icon-192.png',badge:'badge.png',dir:'auto'})})()));
addEventListener('notificationclick',e=>{e.notification.close();const d=e.notification.data,ad=d?.adhan?d:null,v=ad||d==='dhikr'?'dhikr':'us';e.waitUntil((async()=>{const w=(await clients.matchAll({type:'window',includeUncontrolled:true})).find(c=>c.url.startsWith(registration.scope));if(w){await w.focus();w.postMessage(ad||'open-'+v)}else await clients.openWindow('./#'+(ad?`adhan-${ad.adhan}-${Math.floor(ad.at/6e4)}`:v))})())});
