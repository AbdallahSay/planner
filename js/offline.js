/* ---------- recitations kept on this device ----------
   The text of the Quran, the adhkar, the fonts and the dhikr recordings are kept by sw.js without asking.
   Recitations are big, so each surah is downloaded only when asked for. Files live in the browser cache "voice-1"; the list is on this device only.
   A kept file is played from off/<address>, which sw.js answers from that cache. */
const Off=(()=>{const NAME='voice-1',can='caches' in window&&'serviceWorker' in navigator;let L=[];const have=new Set,job={k:'',n:0,of:0,stop:false},err={},all={on:false,n:0,of:0};
 try{L=JSON.parse(Store.key('dl')||'[]').filter(x=>x&&typeof x.k==='string'&&Array.isArray(x.u))}catch{}
 const idx=()=>{have.clear();for(const x of L)if(x.done)x.u.forEach(u=>have.add(u))};idx();
 const keep=()=>{Store.setKey('dl',JSON.stringify(L));idx()};
 const src=u=>have.has(u)&&navigator.serviceWorker?.controller?'off/'+encodeURIComponent(u):u;
 const mb=b=>b>=1e6?`${Math.round(b/1e6)} ميجا`:`${Math.max(1,Math.round(b/1e3))} كيلو`;
 /* answers from the web, or the last answer kept here */
 async function json(u,o){const c=can?await caches.open('data-1').catch(()=>null):null;try{const j=await Net(u,o);c?.put(u,new Response(JSON.stringify(j))).catch(()=>{});return j}catch(e){const h=await c?.match(u);if(h)return h.json();throw e}}
 async function get(it){if(!can||job.k)return;Object.assign(job,{k:it.k,n:0,of:it.u.length,stop:false});delete err[it.k];paint();let b=0,i=0,bad='';
  try{const c=await caches.open(NAME);navigator.storage?.persist?.().catch(()=>{});
   const one=async()=>{while(i<it.u.length&&!bad&&!job.stop){const u=it.u[i++];try{let r=await c.match(u);if(!r){for(let t=0;;t++)try{r=await fetch(u,{credentials:'omit',referrerPolicy:'no-referrer'});if(!r.ok)throw 0;const x=await r.blob();if(!x.size)throw 0;r=new Response(x,{headers:{'Content-Type':'audio/mpeg','Content-Length':x.size}});break}catch(e){if(t>1||job.stop)throw e;await new Promise(z=>setTimeout(z,800*(t+1)))}
      await c.put(u,r.clone())}b+=+r.headers.get('Content-Length')||0;job.n++;paint()}catch(e){bad=e?.name==='QuotaExceededError'?'مفيش مساحة كفاية على الجهاز. امسح حاجة وجرّب تاني.':navigator.onLine?'التنزيل وقف. دوس تاني وهيكمّل من مكانه.':'النت قطع. دوس تاني لما يرجع وهيكمّل من مكانه.'}}};
   await Promise.all([one(),one(),one(),one()])}catch{bad='المتصفح مش سامح بالتنزيل هنا.'}
  const ok=!bad&&!job.stop;L=L.filter(x=>x.k!==it.k);if(ok||it.u.length>1)L.push({...it,b,done:ok});keep();if(bad)err[it.k]=bad;job.k='';paint(true);if(bad)say(bad);return ok}
 async function del(k){const it=L.find(x=>x.k===k);if(!it||job.k===k)return;L=L.filter(x=>x.k!==k);keep();const used=new Set(L.flatMap(x=>x.u)),c=await caches.open(NAME);await Promise.all(it.u.filter(u=>!used.has(u)).map(u=>c.delete(u)));paint(true)}
 /* one surah, verse by verse, with the reciter chosen in the mushaf */
 const ayat=s=>({k:`${rec()[0]}/${s}`,t:'سورة '+SU[s-1],s:rec()[1],ay:s,u:[ayU(1,1),...QT.filter(x=>x[1]===s).map(x=>ayU(s,x[2]))].filter((x,i,a)=>a.indexOf(x)===i)});
 const st=k=>job.k===k?'job':L.find(x=>x.k===k)?.done?'ok':'';
 let slow=0;
 function paint(full){const b=$('qdl');if(b){b.hidden=!can||!QT;if(QT){const k=`${rec()[0]}/${$('qsu').value}`,s=st(k);b.disabled=!!job.k&&s!=='job';b.textContent=s==='job'?`وقّف (${job.n} من ${job.of})`:s==='ok'?'السورة متنزّلة':'نزّل السورة بالصوت'}}
  if(S.v!=='listen')return;if(full)return soft();const e=$('dlst');if(e&&job.k)e.textContent=ptext();else if(job.k&&Date.now()-slow>1000){slow=Date.now();soft()}}
 const ptext=()=>all.on?`بينزّل كل السور: ${all.n} من ${all.of}`:job.of>1?`بينزّل ${job.n} من ${job.of}`:'بينزّل…';
 const attr=u=>{const s=st(u);return s?`data-dl="${s}"`:''};
 const head=()=>can?`<div class="act"><button class="btn" data-a="dlmode" aria-pressed="${!!api.pick}">${api.pick?'خلّصت التنزيل':Ls.item?'نزّل تسجيلات للسماع من غير نت':'نزّل سور للسماع من غير نت'}</button>${api.pick&&!Ls.item?`<button class="btn" data-a="dlall">${all.on?'وقّف تنزيل الكل':'نزّل كل السور'}</button>`:''}</div>${api.pick||job.k?`<p id="dlst" role="status">${job.k?ptext():Ls.item?'دوس على التسجيل اللي عايزه ينزل. اللي عليه علامة نزل.':'دوس على السورة اللي عايزها تنزل. اللي عليها علامة نزلت.'}</p>`:''}`:'';
 const list=()=>{const A=L.filter(x=>!x.auto),sum=A.reduce((n,x)=>n+(x.b||0),0);return `<p>المصحف والأذكار بأصواتها بيفتحوا من غير نت لوحدهم بعد أول مرة. التلاوات بتنزل هنا بس لما تطلبها، من المصحف أو من صفحة القارئ. السور الطويلة ممكن تعدّي 100 ميجا، فالواي فاي أحسن.</p>${A.length?`<p class="soft">المساحة: ${mb(sum)}</p><ul class="rl one dl">${A.map(x=>`<li><button data-a="${x.done?'dlplay':'dlgo'}" data-id="${esc(x.k)}"><b>${esc(x.t)}</b><span>${esc(x.s)}، ${x.done?mb(x.b):job.k===x.k?'بينزّل…':'ناقصة، دوس عشان تكمّل'}</span></button><button class="btn bad" data-a="dldel" data-id="${esc(x.k)}" aria-label="امسح ${esc(x.t)}، ${esc(x.s)}">امسح</button></li>`).join('')}</ul>`:'<p>لسه مفيش تلاوات متنزّلة.</p>'}`};
 /* quietly: dhikr recordings through sw.js, then the few verses read inside the adhkar */
 async function auto(){if(!can||navigator.connection?.saveData)return;const r=await navigator.serviceWorker.ready;r.active?.postMessage('keep-audio');const u=[...new Set(Object.values(ZQ).flat().map(([s,a])=>ayU(s,a)))],k='dhikr/'+rec()[0];if(!L.find(x=>x.k===k)?.done&&navigator.onLine)setTimeout(()=>get({k,t:'آيات الأذكار',s:rec()[1],auto:1,u}).catch(()=>{}),6000)}
 const api={pick:false,all,src,json,attr,head,list,paint,auto,get,del,ayat,st,L:()=>L,job};return api})();
Object.assign(A,{
 async qdl(){const it=Off.ayat(+$('qsu').value);if(Off.job.k===it.k){Off.job.stop=true;return}if(Off.st(it.k)==='ok')return say('السورة متنزّلة. تقدر تمسحها من التلاوات، من غير نت.');if(await Off.get(it))say(`${it.t} بقت بتشتغل من غير نت.`)},
 async ldf(t){const f=ARM[Ls.item.id][+t.n],q=Off.st(f.u);if(q==='ok')return say('التسجيل ده متنزّل.');if(q==='job')return void(Off.job.stop=true);if(Off.job.k)return say('استنى لما اللي قبله يخلص.');if(await Off.get({k:f.u,t:f.n,s:Ls.item.n,u:[f.u]}))say('التسجيل نزل.')},
 async dlall(t){const a=Off.all;if(a.on){a.on=false;Off.job.stop=true;return}if(Off.job.k)return say('استنى لما اللي قبلها تخلص.');const r=RC.find(x=>x.id===Ls.id),m=r.m[Ls.mo]||r.m[0],L=m.l.map(s=>({k:m.s+p3(s)+'.mp3',t:'سورة '+SU[s-1],s:r.n+'، '+m.n,u:[m.s+p3(s)+'.mp3']})).filter(x=>Off.st(x.k)!=='ok');if(!L.length)return say('كل السور متنزّلة.');
  t.disabled=true;t.textContent='بيحسب المساحة…';let b=0,i=0,ok=0;await Promise.all(Array.from({length:8},async()=>{while(i<L.length){const n=+(await fetch(L[i++].k,{method:'HEAD',credentials:'omit',referrerPolicy:'no-referrer'}).catch(()=>null))?.headers.get('Content-Length')||0;if(n){b+=n;ok++}}}));if(!ok){render();return say('ما قدرناش نوصل للتسجيلات. اتأكد من النت وجرّب تاني.')}
  b=b/ok*L.length;const size=b>=1e9?`${(b/1e9).toFixed(1)} جيجا`:`${Math.round(b/1e6)} ميجا`,e=await navigator.storage?.estimate?.().catch(()=>null);render();if(e?.quota&&e.quota-e.usage<b)return say(`محتاج ${size}، ومساحة المتصفح ما تكفيش. نزّل السور اللي محتاجها بس.`,null,null,7000);
  say(`${arN(L.length,["سورة واحدة","سورتين","سور","سورة"])}، حوالي ${size}. سيب الـ planner مفتوح لحد ما تخلص.`,'ابدأ التنزيل',async()=>{if(a.on||Off.job.k)return;Object.assign(a,{on:true,n:0,of:L.length});for(const x of L){if(!a.on)break;a.n++;if(!await Off.get(x))break}const done=a.on&&L.every(x=>Off.st(x.k)==='ok');a.on=false;if(S.v==='listen')soft();if(done)say('كل السور نزلت.')},0)},
 dlmode(){Off.pick=!Off.pick;render()},
 async ldl(t){const r=RC.find(x=>x.id===Ls.id),m=r.m[Ls.mo]||r.m[0],s=+t.n,u=m.s+p3(s)+'.mp3',q=Off.st(u);if(q==='ok')return say('السورة دي متنزّلة.');if(q==='job')return void(Off.job.stop=true);if(Off.job.k)return say('استنى لما اللي قبلها تخلص.');if(await Off.get({k:u,t:'سورة '+SU[s-1],s:r.n+'، '+m.n,u:[u]}))say(`سورة ${SU[s-1]} نزلت.`)},
 dlplay(t){const all=Off.L().filter(x=>x.done&&!x.auto),x=all.find(y=>y.k===t.id);if(!x)return;x.ay?play(x.u.map((u,i)=>({u,t:x.t,s:x.s}))):play(all.filter(y=>!y.ay).map(y=>({u:y.u[0],t:y.t,s:y.s})),all.filter(y=>!y.ay).indexOf(x));render()},
 dlgo(t){const x=Off.L().find(y=>y.k===t.id);if(x)Off.get(x)},dldel:t=>Off.del(t.id)});
$('qr').addEventListener('change',()=>setTimeout(Off.paint,0));
