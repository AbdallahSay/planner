/* ---------- Together: two people, one line between them ----------
   Each planner stays on its own device. Only two things ever leave it: the name of the section that is open, and messages.
   Both are locked on this device (AES-GCM) with a key that only the two of them have, then kept in a Firebase Realtime Database that belongs to them.
   The database sees when something was sent, never what it says. */
const US_RULES=`{
  "rules": {
    "pairs": {
      "$r": {
        ".read": "$r.matches(/^[0-9a-f]{64}$/)",
        ".write": "$r.matches(/^[0-9a-f]{64}$/) && !newData.exists()",
        "claim": {
          "a": { ".write": "$r.matches(/^[0-9a-f]{64}$/) && !data.exists()", ".validate": "newData.isString() && newData.val().length === 32" },
          "b": { ".write": "!data.exists() && data.parent().child('a').exists()", ".validate": "newData.isString() && newData.val().length === 32" },
          "$x": { ".validate": false }
        },
        "live": {
          "$s": {
            ".write": "newData.exists() && root.child('pairs').child($r).child('claim').child($s).exists()",
            ".validate": "newData.hasChildren(['c', 't'])",
            "c": { ".validate": "newData.isString() && newData.val().length < 2000" },
            "t": { ".validate": "newData.val() === now" },
            "$x": { ".validate": false }
          }
        },
        "read": {
          "$s": { ".write": "newData.exists() && root.child('pairs').child($r).child('claim').child($s).exists()", ".validate": "newData.isString() && newData.val().length < 40" }
        },
        "msg": {
          "$m": {
            ".write": "!data.exists() && newData.exists() && root.child('pairs').child($r).child('claim').child('b').exists()",
            ".validate": "$m.length < 40 && newData.hasChildren(['c', 'f', 't'])",
            "c": { ".validate": "newData.isString() && newData.val().length < 12000" },
            "f": { ".validate": "newData.val() === 'a' || newData.val() === 'b'" },
            "t": { ".validate": "newData.val() === now" },
            "$x": { ".validate": false }
          }
        },
        "relay": { ".write": "newData.exists() && root.child('pairs').child($r).child('claim').child('a').exists()", ".validate": "newData.isString() && newData.val().length < 600" },
        "push": {
          "$s": {
            "$d": { ".write": "root.child('pairs').child($r).child('claim').child($s).exists()", ".validate": "$d.length === 16 && newData.isString() && newData.val().length < 4000" }
          }
        },
        "$x": { ".validate": false }
      }
    }
  }
}`;
const Us=(()=>{
 const ENC=new TextEncoder,DEC=new TextDecoder,LOCAL=location.hostname==='localhost';
 const u8=b=>{let s='';for(const x of new Uint8Array(b))s+=String.fromCharCode(x);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
 const un=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
 const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join(''),rnd=n=>crypto.getRandomValues(new Uint8Array(n));
 const dbOk=s=>/^https:\/\/[a-z0-9-]+\.(firebaseio\.com|[a-z0-9-]+\.firebasedatabase\.app)$/.test(s)||LOCAL&&s==='http://localhost:9000';
 let c=null,room='',key=null,run=0,srcs=[],off=0,beat=0,claimB=false,seenLive=false,readT=0;
 const M=new Map(),st={net:'',him:null,read:{},err:''};
 try{c=JSON.parse(Store.key('us')||'null');if(c&&!(dbOk(c.db)&&/^[ab]$/.test(c.r)&&/^[0-9a-f]{32}$/.test(c.id)))c=null}catch{c=null}
 const other=()=>c.r==='a'?'b':'a',now=()=>Math.round(Date.now()+off);
 async function keys(s){const m=await crypto.subtle.importKey('raw',un(s),'HKDF',false,['deriveBits','deriveKey']),h=i=>({name:'HKDF',hash:'SHA-256',salt:new Uint8Array(32),info:ENC.encode(i)});
  return[hex(await crypto.subtle.deriveBits(h('planner room'),m,256)),await crypto.subtle.deriveKey(h('planner key'),m,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])]}
 const lock=async(o,tag)=>{const iv=rnd(12),b=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:ENC.encode(tag)},key,ENC.encode(JSON.stringify(o)))),r=new Uint8Array(12+b.length);r.set(iv);r.set(b,12);return u8(r)};
 const open=async(s,tag)=>{const b=un(s);return JSON.parse(DEC.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.subarray(0,12),additionalData:ENC.encode(tag)},key,b.subarray(12))))};
 const url=(p,db=c.db,r=room)=>`${db}/pairs/${r}/${p}.json`;
 async function req(p,body,o={}){const t=new AbortController,z=setTimeout(()=>t.abort(),15000);let r;
  try{r=await fetch(o.url||url(p),{method:o.method||(body===undefined?'GET':'PUT'),body:body===undefined?undefined:JSON.stringify(body),signal:t.signal,cache:'no-store',keepalive:!!o.keep,referrerPolicy:'no-referrer'})}catch{throw{off:1,msg:'The database did not answer. Check your connection, then try again.'}}finally{clearTimeout(z)}
  if(!r.ok)throw{code:r.status,msg:r.status===401||r.status===403?'The database refused. Check that the rules are pasted and published.':r.status===404?'There is no database at this address. Copy it again from Firebase.':'The database had a problem. Try again in a minute.'};
  return r.json()}
 /* what the other person sees: a section, never what is in it */
 const doing=()=>{if($('qr').open)return'quran';if(S.find)return'today';return CALS.includes(S.v)?'plan':S.v==='blog'?'notes':S.v==='listen'?(Pl.on?'listen':'dhikr'):S.v==='worship'?'dhikr':S.v};
 const SAY={today:'Looking at the day',plan:'Planning',goals:'Working on goals',habits:'Ticking habits',dhikr:'In the Dhikr section',quran:'Reading Quran',listen:'Listening to Quran',notes:'Writing',news:'Reading the news',settings:'In Settings',us:'Here with you'};
 let last='',lastAt=0,want=0;
 async function tell(on=!document.hidden){if(!c||!key||!claimB&&c.r==='b')return;const v=Store.key('usHide')?'':doing(),s=on+v+myName();if(s===last&&Date.now()-lastAt<45e3)return;last=s;lastAt=Date.now();const n=run;
  try{const a=Date.now(),r=await req('live/'+c.r,{c:await lock({n:myName(),v,on:on?1:0},c.r+'|live'),t:{'.sv':'timestamp'}},{keep:!on});if(n===run&&r?.t)off=r.t-(a+Date.now())/2}
  catch(e){if(n===run){last='';if(e.code===401)gone()}}}
 const myName=()=>String(D.get('prefs')?.name||c?.n||'').slice(0,40);
 const poke=()=>{clearTimeout(want);want=setTimeout(()=>tell(),1200)};
 /* did the other person end it? */
 async function gone(){const n=run;try{const x=await req('claim');if(n!==run||x)return;const w=who();forget();render();say(`${w} ended the connection.`,null,null,0)}catch{}}
 function forget(){Push.off().catch(()=>{});stop();c=null;key=null;room='';Store.setKey('us','');Store.setKey('usRead','');M.clear();Object.assign(st,{net:'',him:null,read:{},err:''});claimB=false;badge()}
 function stop(){run++;srcs.forEach(s=>s.close());srcs=[];clearInterval(beat);last=''}
 async function start(){if(!c||!crypto.subtle)return;stop();const n=run;[room,key]=await keys(c.s);if(n!==run)return;seenLive=false;
  st.net='load';watch('claim','',n,async(p,d,all)=>{claimB=!!all?.b;if(claimB){tell();}paint()});
  watch('live','',n,async(p,d,all)=>{const x=all?.[other()];if(all)seenLive=true;else if(seenLive)return gone();
   if(x?.c)try{const o=await open(x.c,other()+'|live');if(n===run)st.him={n:String(o.n||'').slice(0,40),v:SAY[o.v]?o.v:'',on:!!o.on,t:+x.t||0}}catch{}paint()});
  watch('read','',n,(p,d,all)=>{st.read=all||{};paint()});
  watch('msg','?orderBy=%22%24key%22&limitToLast=200',n,async(p,d,all)=>{const L=Object.entries(all||{}),fresh=[];
   for(const[k,x]of L)if(M.get(k)?.s!=='ok'&&x?.c&&(x.f==='a'||x.f==='b'))try{const o=await open(x.c,`${x.f}|msg|${k}`);if(n!==run)return;M.set(k,{f:x.f,x:String(o.x||''),t:+x.t||0,s:'ok'});if(x.f!==c.r)fresh.push(k)}catch{}
   if(n!==run)return;const f=fresh.filter(k=>k>myRead());paint();if(f.length&&(S.v!=='us'||document.hidden)&&M.get(f.at(-1)).t>now()-6e4)say(`${who()}: ${M.get(f.at(-1)).x.slice(0,120)}`,'Reply',()=>show('us'),8000)});
  beat=setInterval(()=>{if(!document.hidden)tell();paint()},20000);tell()}
 /* one live stream per branch; the browser reconnects by itself, a refused one is tried again later */
 function watch(b,q,n,fn,wait=4000){let all=null,chain=Promise.resolve();const s=new EventSource(url(b)+q);srcs.push(s);
  const put=(e,patch)=>{const{path,data}=JSON.parse(e.data),P=path.split('/').filter(Boolean);wait=4000;st.net='ok';
   if(!P.length)all=patch?{...all,...data}:data;else{all=all&&typeof all==='object'?all:{};let o=all;for(const k of P.slice(0,-1))o=o[k]&&typeof o[k]==='object'?o[k]:(o[k]={});const k=P.at(-1);if(patch)o[k]={...o[k],...data};else if(data===null)delete o[k];else o[k]=data;if(!Object.keys(all).length)all=null}
   const snap=all&&structuredClone(all);chain=chain.then(()=>n===run&&fn(path,data,snap)).catch(()=>{})};
  s.addEventListener('put',e=>put(e));s.addEventListener('patch',e=>put(e,1));
  const again=()=>{if(n!==run)return;st.net='off';paint();if(s.readyState===2){srcs=srcs.filter(x=>x!==s);setTimeout(()=>n===run&&watch(b,q,n,fn,Math.min(wait*2,6e4)),wait)}};
  s.onerror=again;s.addEventListener('cancel',()=>{s.close();again()})}
 /* messages */
 const myRead=()=>{const a=Store.key('usRead'),b=st.read[c?.r]||'';return a>b?a:b};
 const list=()=>[...M].sort((a,b)=>a[0]<b[0]?-1:1),unread=()=>c?list().filter(([k,m])=>m.f!==c.r&&k>myRead()).length:0;
 function seen(){if(!c||document.hidden||S.v!=='us'||S.find)return;if($('toast').lastElementChild.textContent==='Reply')$('toast').hidden=true;Push.clear();const k=list().filter(([,m])=>m.s==='ok'&&m.f!==c.r).at(-1)?.[0];if(!k||k<=myRead())return;Store.setKey('usRead',k);clearTimeout(readT);const n=run;readT=setTimeout(()=>n===run&&req('read/'+c.r,k).catch(()=>{}),400)}
 async function post(k){const m=M.get(k),n=run;m.s='wait';paint();
  try{await req('msg/'+k,{f:c.r,c:await lock({x:m.x},`${c.r}|msg|${k}`),t:{'.sv':'timestamp'}});if(n===run&&M.get(k).s!=='ok')M.set(k,{...m,s:'ok'});if(n===run)Push.send(m.x,k)}
  catch{if(n!==run||M.get(k)?.s==='ok')return;/* an earlier try may have arrived after all */let there=null;try{there=await req('msg/'+k)}catch{}if(n!==run)return;M.set(k,{...m,s:there?'ok':'bad'})}
  paint()}
 function send(x){x=x.trim().slice(0,2000);if(!x||!c)return;const last=list().at(-1)?.[0]||'';let t=now().toString(36).padStart(9,'0');if(t<=last.slice(0,9))t=(parseInt(last.slice(0,9),36)+1).toString(36).padStart(9,'0');const k=t+hex(rnd(6));M.set(k,{f:c.r,x,t:now(),s:'wait'});post(k)}
 /* joining */
 const link=(r,id)=>`${location.origin}${location.pathname}#join=${u8(ENC.encode(JSON.stringify({d:c.db,s:c.s,r,i:id,n:myName()})))}`;
 const parse=h=>{try{const o=JSON.parse(DEC.decode(un(h)));return dbOk(o.d)&&un(o.s).length===32&&/^[ab]$/.test(o.r)&&(!o.i||/^[0-9a-f]{32}$/.test(o.i))?o:null}catch{return null}};
 async function make(db,name){db=db.trim().replace(/\/+$/,'').toLowerCase();if(!dbOk(db))throw{msg:'That is not a Firebase database address. It ends in firebaseio.com or firebasedatabase.app.'};
  if(!crypto.subtle)throw{msg:'This browser cannot lock messages here. Open the planner over https.'};
  let bare=false;try{await req('',undefined,{url:`${db}/.json?shallow=true`});bare=true}catch(e){if(e.code!==401&&e.code!==403)throw e}
  if(bare)throw{msg:'Anyone can open this database right now. Paste the rules below, publish them, then try again.'};
  const s=u8(rnd(32)),id=hex(rnd(16)),[r]=await keys(s);await req('',id,{url:url('claim/a',db,r)});
  save({db,s,r:'a',id,n:name})}
 async function join(o,name){const[r]=await keys(o.s),id=o.i||hex(rnd(16)),at=url('claim',o.d,r),x=await req('',undefined,{url:at});
  if(!x?.a)throw{msg:'This invite no longer works. Ask for a new one.'};
  if(o.i){if(x[o.r]!==o.i)throw{msg:'This link no longer works. Make a new one on your other device.'}}
  else{if(x.b)throw{msg:'Someone already used this invite. If it was not you, ask for a new one.'};await req('',id,{url:url('claim/b',o.d,r)})}
  save({db:o.d,s:o.s,r:o.r,id,n:name})}
 function save(o){stop();M.clear();c=o;Store.setKey('us',JSON.stringify(o));if(o.n&&!D.get('prefs')?.name)setP({name:o.n});st.him=null;st.read={};start()}
 async function end(){await Push.off().catch(()=>{});await req('',undefined,{url:`${c.db}/pairs/${room}.json`,method:'DELETE'});forget()}
 /* showing */
 const who=()=>st.him?.n||'Your partner';
 const here=()=>!!st.him?.on&&now()-st.him.t<12e4;
 const ago=t=>{const m=Math.max(1,Math.round((now()-t)/6e4));return m<60?`${pl(m,'minute')} ago`:m<1440?`${pl(Math.round(m/60),'hour')} ago`:stamp(t)};
 const line=()=>!claimB?'Waiting for the invite to be opened':!st.him?(st.net==='ok'?'Has not opened the planner yet':'Connecting…'):here()?(st.him.v?SAY[st.him.v]:'In the planner'):`Last here ${ago(st.him.t)}`;
 function badge(){const n=unread();document.querySelectorAll('.usn').forEach(e=>{e.hidden=!n;e.textContent=n>99?'99+':n;});document.title=(n?`(${n>99?'99+':n}) `:'')+'2027 planner'}
 const bubbles=()=>{const L=list();if(!L.length)return'<li class="non">No messages yet. Say something kind.</li>';let d='',o='';const lastMine=L.filter(([k,m])=>m.f===c.r&&m.s==='ok').at(-1)?.[0];
  for(const[k,m]of L){const x=new Date(m.t),y=loc(x);if(y!==d){d=y;o+=`<li class="ud">${y===today()?'Today':y===plus(today(),-1)?'Yesterday':short(y)}</li>`}
   const w=time(p2(x.getHours())+':'+p2(x.getMinutes()));o+=`<li class="${m.f===c.r?'mine':'his'}"><p dir="auto">${esc(m.x)}</p>${m.s==='bad'?`<button class="btn" data-a="usagain" data-id="${k}">Not sent. Send again</button>`:`<small>${m.s==='wait'?'Sending…':w+(k===lastMine&&(st.read[other()]||'')>=k?', seen':'')}</small>`}</li>`}return o};
 let drawn='';
 const mode=()=>claimB?2:st.net==='ok'&&c.r==='a'?1:0;
 function paint(){if(!c){badge();return}if(S.v==='us'&&!S.find&&um.mode!==mode()&&!(um.mode===1&&!mode()))return soft();seen();badge();
  document.querySelectorAll('.usw').forEach(e=>{const t=who();if(e.textContent!==t)e.textContent=t});document.querySelectorAll('.usl').forEach(e=>{const t=line();if(e.textContent!==t)e.textContent=t});document.querySelectorAll('.usd').forEach(e=>e.classList.toggle('on',here()));
  const n=$('usnet');if(n)n.hidden=st.net!=='off';
  const l=$('uslog');if(l){const h=bubbles();if(h!==drawn||!l.childElementCount){const end=l.scrollHeight-l.scrollTop-l.clientHeight<80||!l.childElementCount,mine=M.size&&list().at(-1)[1].s==='wait';l.innerHTML=h;drawn=h;if(end||mine)l.scrollTop=l.scrollHeight}}}
 document.addEventListener('visibilitychange',()=>{if(!c)return;if(document.hidden)tell(false);else{last='';tell();paint();if(srcs.some(s=>s.readyState===2))start()}});
 addEventListener('pagehide',()=>c&&tell(false));addEventListener('pageshow',e=>{if(e.persisted&&c){last='';start()}});
 addEventListener('online',()=>c&&start());
 addEventListener('storage',e=>{if(e.key==='p27key/us')location.reload()});
 return{on:()=>c,start,paint,poke,send,post,make,join,end,forget,parse,link,who,line,here,badge,joined:()=>claimB,mode,me:myName,id:()=>c.id,other,req,lock,open,run:()=>run,ready:()=>!!key}})();

let uj=null,um={mode:-1,msg:'',busy:false,db:'',end:false,more:false};
const uface=()=>`<span class="usd ${Us.here()?'on':''}" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 20S4 15 4 9.300A4.300 4.300 0 0 1 12 7a4.300 4.300 0 0 1 8 2.300C20 15 12 20 12 20z"/></svg></span>`;
const ucard=()=>Us.on()&&Us.joined()?`<button class="card ucd" data-a="view" data-n="us">${uface()}<span><b class="usw" dir="auto">${esc(Us.who())}</b><span class="usl">${esc(Us.line())}</span></span><em class="usn" hidden></em><span class="btn">Send a message</span></button>`:'';
const uwhat='<p>You each keep your own planner, and neither of you can open the other’s. You only share two things: which section you have open right now, and the messages you send.</p>';
const uname=()=>`<label>Your name<input id="us-n" maxlength="40" dir="auto" autocomplete="off" value="${esc(D.get('prefs')?.name||'')}"></label>`;
const uerr=()=>`<p id="us-e" role="status" ${um.msg?'':'hidden'}>${esc(um.msg)}</p>`;
V.us=()=>{setTimeout(()=>Us.paint(),0);const c=Us.on();um.mode=c?Us.mode():-1;const top='<div class="top" style="--m:var(--joy)"><h1>Together</h1></div>';
 if(uj&&!c)return `${top}<section class="card usf"><h2>${uj.i?'Use Together on this device too':uj.n?`<bdi>${esc(uj.n)}</bdi> wants to plan next to you`:'Join your partner'}</h2>${uwhat}<form id="ujf">${uname()}${uerr()}<div class="act"><button class="btn main" ${um.busy?'disabled':''}>${um.busy?'Joining…':'Join'}</button><button class="btn" type="button" data-a="usno">Not now</button></div></form></section>`;
 if(!c)return `${top}<div class="setg"><section class="card usf"><h2>Plan next to someone you love</h2>${uwhat}<form id="ulf"><label>Got an invite link? Paste it here<input id="us-l" autocomplete="off" autocapitalize="none" spellcheck="false"></label><div class="act"><button class="btn">Open the invite</button></div></form></section>
  <section class="card usf"><h2>Start and invite</h2><p>One of you does this once. Messages need a place to wait, so make a free Firebase database that belongs to you.</p>
  <ol><li>Open <a href="https://console.firebase.google.com/" target="_blank" rel="noopener">Firebase</a> and create a project.</li><li>Open Realtime Database, choose Create Database, then locked mode.</li><li>In its Rules tab, replace everything with these rules and publish.<br><button class="btn" data-a="usrules">Copy the rules</button></li><li>In its Data tab, copy the database address and paste it here.</li></ol>
  <form id="umf"><label>Database address<input id="us-db" inputmode="url" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="https://….firebasedatabase.app" value="${esc(um.db)}"></label>${uname()}${uerr()}<div class="act"><button class="btn main" ${um.busy?'disabled':''}>${um.busy?'Creating…':'Create the invite'}</button></div></form></section></div>`;
 const more=`<section class="card usf"><h2>What you share</h2><label class="uck"><input type="checkbox" id="us-hide" ${Store.key('usHide')?'':'checked'}>Show which section I have open</label><p class="soft">When this is off, your partner still sees that you are in the planner.</p>
  <div class="act"><button class="btn" data-a="usdev">Copy a link for my other device</button>${um.end?'':'<button class="btn bad" data-a="usend">Disconnect</button>'}</div>${uerr()}
  ${um.end?`<p><b>Disconnect and delete every message, for both of you?</b> This cannot be undone.</p><div class="act"><button class="btn bad" data-a="usend2" ${um.busy?'disabled':''}>${um.busy?'Deleting…':'Disconnect and delete messages'}</button>${um.msg?'<button class="btn bad" data-a="usdrop">Only leave on this device</button>':''}<button class="btn" data-a="uskeep">Stay connected</button></div>`:''}</section>`;
 if(!Us.joined())return `${top}<div class="setg"><section class="card usf"><h2>${um.mode?'Send your invite':'Connecting…'}</h2>${um.mode?`<p>Send this link to your partner only. The first person who opens it and joins takes the place, then it stops working.</p><div class="act"><button class="btn main" data-a="usinv">${navigator.share?'Send the invite':'Copy the invite link'}</button></div><p class="soft">This page changes by itself when they join.</p>`:'<p>If this takes long, check your connection.</p>'}</section>${more}</div>`;
 return `${top}<div class="usg"><section class="card usc"><div class="ush">${uface()}<div><h2 class="usw" dir="auto">${esc(Us.who())}</h2><p class="usl" role="status">${esc(Us.line())}</p></div></div><p id="usnet" role="status" hidden>No connection right now. Trying again…</p><ul id="uslog" tabindex="0" aria-label="Messages"></ul>
  <form id="usf"><textarea id="usin" rows="1" maxlength="2000" dir="auto" aria-label="Message" placeholder="Write a message"></textarea><button class="btn main">Send</button></form></section><div class="usr">${Push.card()}${more}</div></div>`};
const ucopy=async(t,m)=>{try{await navigator.clipboard.writeText(t);say(m,null,null,5000)}catch{prompt('Copy this:',t)}};
Object.assign(A,{
 usrules:()=>ucopy(US_RULES,'Rules copied.'),usno(){uj=null;um.msg='';render()},
 async usinv(){const l=Us.link('b');if(navigator.share)try{await navigator.share({title:'Plan next to me',url:l});return}catch(e){if(e.name==='AbortError')return}ucopy(l,'Invite link copied.')},
 usdev:()=>ucopy(Us.link(Us.on().r,Us.id()),'Link copied. Open it on your own device only: it lets that device write as you.'),
 usagain:t=>Us.post(t.id),usend(){um.end=true;um.msg='';render()},uskeep(){um.end=false;um.msg='';render()},
 async usend2(){um.busy=true;um.msg='';render();try{await Us.end();um.end=false;say('Disconnected. The messages are deleted.')}catch(e){um.msg=e.msg||'That did not work. Try again.'}um.busy=false;render()},
 usdrop(){Us.forget();um.end=false;um.msg='';render();say('This device left. The messages are still in the database.')}});
main.addEventListener('submit',async e=>{const id=e.target.id;if(!['usf','umf','ujf','ulf'].includes(id))return;e.preventDefault();e.stopImmediatePropagation();
 if(id==='usf'){const t=$('usin');Us.send(t.value);t.value='';t.focus();return}
 if(id==='ulf'){const m=$('us-l').value.match(/#join=([\w-]+)/);uj=m&&Us.parse(m[1]);um.msg='';document.activeElement?.blur();uj?render():say('This invite link is not complete. Copy all of it and paste it again.');return}
 if(um.busy)return;const n=$('us-n').value.trim();if(id==='umf')um.db=$('us-db').value;document.activeElement?.blur();
 if(!n){um.msg='Add your name, so they know it is you.';render();$('us-n').focus();return}setP({name:n});um.busy=true;um.msg='';render();
 try{id==='umf'?await Us.make(um.db,n):await Us.join(uj,n);uj=null}catch(x){um.msg=x.msg||'That did not work. Try again.'}um.busy=false;render()},true);
main.addEventListener('keydown',e=>{if(e.target.id==='usin'&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&matchMedia('(pointer:fine)').matches){e.preventDefault();$('usf').requestSubmit()}});
main.addEventListener('change',e=>{if(e.target.id!=='us-hide')return;Store.setKey('usHide',e.target.checked?'':'1');Us.poke()});
/* an invite link: read it, then take the secret out of the address bar */
const ulink=()=>{const m=location.hash.match(/^#join=([\w-]+)$/);if(!m)return;uj=Us.parse(m[1]);um.msg='';history.replaceState(null,'',location.pathname+'#us');
 if(!uj)setTimeout(()=>say('This invite link is not complete. Ask for it again.',null,null,0),0);else if(Us.on()){uj=null;setTimeout(()=>say('You are already connected. Disconnect first to use another invite.',null,null,0),0)}};
addEventListener('hashchange',()=>{if(location.hash.startsWith('#join=')){ulink();route()}});
