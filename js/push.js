/* ---------- message notifications while the planner is closed ----------
   Standard Web Push. The sender's browser locks the message for the receiver's device and signs it; the push services do not accept
   that request straight from a web page, so a small Cloudflare Worker of theirs (worker/) passes it on. It cannot read anything.
   Each device keeps its own address and signing key in the pair's room, locked with the key only the two of them have. */
const Push=(()=>{const E=new TextEncoder,LOCAL=location.hostname==='localhost',can='PushManager' in window&&'Notification' in window&&'serviceWorker' in navigator,ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||/Mac/.test(navigator.platform||'')&&navigator.maxTouchPoints>1;
 const DEPLOY='https://deploy.workers.cloudflare.com/?url=https://github.com/AbdallahSay/planner/tree/main/worker';
 const st={relay:null,on:!!Store.key('pushDev')&&Store.key('pushUs')!=='0',msg:'',busy:'',rules:false,ask:false},cache={at:0,L:[],run:-1};
 const u8=b=>{let s='';for(const x of new Uint8Array(b))s+=String.fromCharCode(x);return btoa(s)},url64=b=>u8(b).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),un=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
 const cat=(...a)=>{const o=new Uint8Array(a.reduce((n,x)=>n+x.length,0));let i=0;for(const x of a){o.set(x,i);i+=x.length}return o};
 const okR=s=>/^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)?\.workers\.dev$/.test(s)||LOCAL&&s==='http://localhost:8787';
 const hk=async(ikm,salt,info,n)=>new Uint8Array(await crypto.subtle.deriveBits({name:'HKDF',hash:'SHA-256',salt,info},await crypto.subtle.importKey('raw',ikm,'HKDF',false,['deriveBits']),n*8));
 /* RFC 8291 */
 async function seal(sub,text){const ua=un(sub.p),me=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveBits']),mine=new Uint8Array(await crypto.subtle.exportKey('raw',me.publicKey)),
   z=new Uint8Array(await crypto.subtle.deriveBits({name:'ECDH',public:await crypto.subtle.importKey('raw',ua,{name:'ECDH',namedCurve:'P-256'},false,[])},me.privateKey,256)),
   ikm=await hk(z,un(sub.a),cat(E.encode('WebPush: info\0'),ua,mine),32),salt=crypto.getRandomValues(new Uint8Array(16)),
   k=await crypto.subtle.importKey('raw',await hk(ikm,salt,E.encode('Content-Encoding: aes128gcm\0'),16),'AES-GCM',false,['encrypt']),iv=await hk(ikm,salt,E.encode('Content-Encoding: nonce\0'),12);
  return cat(salt,Uint8Array.of(0,0,16,0,65),mine,new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},k,cat(E.encode(text),Uint8Array.of(2)))))}
 /* RFC 8292 */
 async function vapid(sub){const k=await crypto.subtle.importKey('jwk',sub.k,{name:'ECDSA',namedCurve:'P-256'},false,['sign']),j=o=>url64(E.encode(JSON.stringify(o))),
   t=j({typ:'JWT',alg:'ES256'})+'.'+j({aud:new URL(sub.e).origin,exp:Math.floor(Date.now()/1000)+36000,sub:LOCAL?'https://example.com':location.origin});
  return `vapid t=${t}.${url64(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},k,E.encode(t)))}, k=${pubOf(sub.k)}`}
 const pubOf=k=>url64(cat(Uint8Array.of(4),un(k.x),un(k.y)));
 async function drop(sub,o,relay){const body=u8(await seal(sub,JSON.stringify(o))),r=await fetch(relay,{method:'POST',body:JSON.stringify({to:sub.e,auth:await vapid(sub),body}),headers:{'Content-Type':'text/plain'},keepalive:true,referrerPolicy:'strict-origin-when-cross-origin'});return(await r.json()).status||0}
 const relay=async()=>{const v=await Us.req('relay');if(!v)return'';try{const s=await Us.open(v,'relay');return okR(s)?s:''}catch{return''}};
 const subs=async r=>{const o=await Us.req('push/'+r)||{},L=[];for(const id in o)try{const s=await Us.open(o[id],`${r}|push|${id}`);if(/^https:/.test(s.e)||LOCAL)L.push({...s,id})}catch{}return L};
 const shape=(x,k)=>({t:Us.me()||'Your partner',x:[...x].slice(0,300).join(''),k});
 async function send(x,k){try{const n=Us.run();if(cache.run!==n||Date.now()-cache.at>6e4)Object.assign(cache,{at:Date.now(),run:n,relay:await relay(),L:await subs(Us.other())});if(!cache.relay)return;
   await Promise.all(cache.L.map(async s=>{const c=await drop(s,shape(x,k),cache.relay).catch(()=>0);if(c===404||c===410){cache.L=cache.L.filter(y=>y!==s);Us.req(`push/${Us.other()}/${s.id}`,null).catch(()=>{})}}))}catch{cache.at=0}}
 const clear=()=>{if(st.on)navigator.serviceWorker?.getRegistration().then(r=>r?.getNotifications()).then(L=>L?.forEach(n=>n.close())).catch(()=>{})};
 /* this device: one address and one signing key, used by messages (Together) and by prayer reminders (js/pray.js) */
 const dev=()=>{try{return JSON.parse(Store.key('pushDev')||'null')}catch{return null}},forUs=()=>!!dev()&&Store.key('pushUs')!=='0';
 async function allow(){if(await Notification.requestPermission()!=='granted')throw{msg:'Notifications are blocked for this site. Allow them in the browser settings, then try again.',ar:'التنبيهات مقفولة للموقع ده. اسمح بيها من إعدادات المتصفح وجرّب تاني.'}}
 async function device(){if(!dev()&&Store.key('pushUs')!=='1')Store.setKey('pushUs','0');
  let d=dev();if(!d){const k=await crypto.subtle.exportKey('jwk',(await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify'])).privateKey);d={id:[...crypto.getRandomValues(new Uint8Array(8))].map(x=>x.toString(16).padStart(2,'0')).join(''),k:{kty:k.kty,crv:k.crv,x:k.x,y:k.y,d:k.d}}}
  const reg=await navigator.serviceWorker.ready,key=pubOf(d.k);let s=await reg.pushManager.getSubscription();if(s&&url64(s.options.applicationServerKey)!==key){await s.unsubscribe();s=null}
  try{s??=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:un(key)})}catch{throw{msg:'This browser could not sign up for notifications. Try again, or try Chrome.',ar:'المتصفح ما قدرش يشغّل التنبيهات. جرّب تاني، أو جرّب Chrome.'}}
  const o={e:s.endpoint,p:url64(s.getKey('p256dh')),a:url64(s.getKey('auth')),k:d.k};d.e=o.e;d.room??='';Store.setKey('pushDev',JSON.stringify(d));return o}
 async function on(){await allow();Store.setKey('pushUs','1');try{const o=await device(),d=dev();if(d.room!==o.e){await Us.req(`push/${Us.on().r}/${d.id}`,await Us.lock(o,`${Us.on().r}|push|${d.id}`));d.room=o.e;Store.setKey('pushDev',JSON.stringify(d))}}catch(e){if(!st.on)Store.setKey('pushUs','0');throw e}st.on=true}
 async function unsub(){Store.setKey('pushDev','');const s=await(await navigator.serviceWorker?.getRegistration())?.pushManager.getSubscription();await s?.unsubscribe()}
 /* the partner knew this address, so it is thrown away; prayer reminders then get a new one */
 async function off(){const d=dev(),was=forUs(),u=Us.on();Store.setKey('pushUs','0');st.on=false;if(!d||!was)return;await unsub();if(u)await Us.req(`push/${u.r}/${d.id}`,null).catch(()=>{});if(Pray.on())await Pray.renew().catch(()=>{})}
 const release=async()=>{if(!forUs())await unsub()};
 /* the browser may replace the address; put the new one in the room */
 async function check(){if(st.on&&can&&Us.on()&&Us.ready()&&Notification.permission==='granted')try{await on()}catch{}}
 const ask=async(v,id)=>(await fetch(v+(id?'?id='+id:''),{cache:'no-store'})).json(),saved=()=>{const v=Store.key('relay');return okR(v)?v:st.relay||''};
 async function keepRelay(v,timer){v=v.trim().replace(/\/+$/,'').toLowerCase();if(!okR(v))throw{msg:'That is not a worker address. It ends in workers.dev.',ar:'ده مش عنوان وسيط. العنوان آخره workers.dev.'};let j;try{j=await ask(v)}catch{throw{msg:'The worker did not answer. Check that it is deployed, then try again.',ar:'الوسيط ما ردّش. اتأكد إنه اتعمله Deploy وجرّب تاني بعد دقيقة.'}}
  if(!j?.planner||timer&&!(j.planner>1&&j.store))throw{msg:'That worker is running other code. Set it up again with the button.',ar:'الوسيط ده عليه كود تاني. جهّزه من الأول بالزرار.'};Store.setKey('relay',v);return v}
 async function saveRelay(v){v=await keepRelay(v);await Us.req('relay',await Us.lock(v,'relay'));st.relay=v;cache.at=0}
 async function act(k,f){if(st.busy)return;st.busy=k;st.msg='';st.rules=false;render();try{await f()}catch(e){st.rules=e?.code===401;st.msg=st.rules?'Your database still has the old rules. Copy the new ones, publish them in Firebase, then try again.':e?.msg||'That did not work. Try again.'}st.busy='';render()}
 async function test(){const s=(await subs(Us.on().r)).find(x=>x.id===dev()?.id);if(!s)throw{msg:'This device is not signed up yet. Turn notifications off, then on.'};const c=await drop(s,{t:'2027 planner',x:'Notifications work on this device.',k:'test',test:1},st.relay).catch(()=>0);if(c<200||c>299)throw{msg:c?`The notification service refused (${c}). Turn notifications off, then on.`:'The worker did not answer. Check that it is still deployed.'};st.msg='Sent. It should show up in a few seconds.'}
 let asked=-1;
 function card(){const n=Us.run();if(asked!==n){asked=n;st.relay=null;(async()=>{for(let i=0;i<20&&!Us.ready();i++)await new Promise(r=>setTimeout(r,150));try{const r=await relay();if(n===Us.run())st.relay=r}catch(e){st.relay=e.code===401?'':null;if(st.relay===null)asked=-1}if(n===Us.run()&&S.v==='us'&&st.relay!==null)soft();check()})()}
  const b=(a,t,c='')=>`<button class="btn ${c}" data-a="${a}" ${st.busy?'disabled':''}>${t}</button>`,note=st.msg?`<p role="status">${esc(st.msg)}</p>${st.rules?`<div class="act">${b('usrules','Copy the new rules')}</div>`:''}`:'';let h;
  if(st.relay===null)h='<p class="soft">Checking…</p>';
  else if(!st.relay||st.ask)h=`<p>To reach a closed planner, messages pass through a small free Cloudflare worker that belongs to you. One of you sets it up once, for both. It cannot read the messages.</p><ol><li>Press the button, sign in, leave everything as it is, and press Deploy.<br><a class="btn" href="${DEPLOY}" target="_blank" rel="noopener">Set up the worker on Cloudflare</a></li><li>Copy its address, which ends in workers.dev, and paste it here.</li></ol><form id="puf"><label>Worker address<input id="pu-r" inputmode="url" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="https://….workers.dev" value="${esc(st.relay||saved())}"></label>${note}<div class="act"><button class="btn main" ${st.busy?'disabled':''}>${st.busy?'Checking…':'Save the worker'}</button>${st.ask?b('puback','Cancel'):''}</div></form>`;
  else if(!can)h=ios?`<p>On iPhone and iPad, notifications work only from the Home Screen:</p><ol><li>Copy your link with “Copy a link for my other device”.</li><li>In Safari, tap Share, then Add to Home Screen.</li><li>Open the planner from its new icon, go to Together, and paste the link.</li><li>Turn on notifications there.</li></ol><p class="soft">The Home Screen planner starts empty. Bring your planner over with a backup from Settings.</p>`:'<p>This browser cannot show notifications. Try Chrome, Edge or Firefox.</p>';
  else h=`<p>${st.on?'On for this device. Messages reach you when the planner is closed.':'Get a message even when the planner is closed. The name and the text show on the notification.'}</p>${note}<div class="act">${st.on?b('putest',st.busy==='test'?'Sending…':'Send me a test')+b('puoff','Turn off'):b('puon',st.busy==='on'?'Turning on…':'Turn on notifications')}${b('puask','Change the worker')}</div>`;
  return `<section class="card usf"><h2>Notifications</h2>${h}</section>`}
 Object.assign(A,{puon:()=>act('on',on),puoff:()=>act('off',off),putest:()=>act('test',test),puask(){st.ask=true;st.msg='';render()},puback(){st.ask=false;st.msg='';render()}});
 main.addEventListener('submit',e=>{if(e.target.id!=='puf')return;e.preventDefault();e.stopImmediatePropagation();const v=$('pu-r').value;document.activeElement?.blur();act('relay',async()=>{await saveRelay(v);st.ask=false})},true);
 navigator.serviceWorker?.addEventListener('message',e=>{if(/^open-(us|dhikr)$/.test(e.data))show(e.data.slice(5));if(e.data?.adhan){show('dhikr');Adhan.open(e.data.adhan,e.data.at)}});
 return{send,off,clear,card,check,seal,vapid,allow,device,release,dev,ask,saved,keepRelay,can,ios,DEPLOY,lock:async(s,o)=>u8(await seal(s,JSON.stringify(o)))}})();
