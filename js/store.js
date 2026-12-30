/* Saving. Every entry is one small document kept in this browser (localStorage, "p27/<id>" = {t: when, v: value or null}).
   Secrets ("p27key/...") stay on this device: they are never exported or synced.
   Sync is optional: one file, planner.json, in a private GitHub repository you own. The newest change of each entry wins. */
const Store=(()=>{
 const P='p27/',T={},M={};let ls=null;
 try{ls=window.localStorage;ls.setItem('p27test','1');ls.removeItem('p27test')}catch{ls=null}
 const read=k=>{try{const o=JSON.parse(ls.getItem(k));return o&&typeof o==='object'&&Number.isFinite(o.t)?o:null}catch{return null}};
 const write=(id,o)=>{M[id]=o.t;if(!ls)return false;try{ls.setItem(P+id,JSON.stringify(o));return true}catch{say('This browser has no room left. Download a backup in Settings, then delete a few things.',null,null,0);return false}};
 const flush=id=>{if(!T[id])return;clearTimeout(T[id]);delete T[id];write(id,{t:Date.now(),v:D.has(id)?D.get(id):null});Sync.soon()};
 const flushAll=()=>Object.keys(T).forEach(flush);
 addEventListener('pagehide',flushAll);document.addEventListener('visibilitychange',()=>{if(document.hidden)flushAll()});
 // another tab changed something
 addEventListener('storage',e=>{if(!e.key?.startsWith(P)||!ready)return;const id=e.key.slice(P.length),o=read(e.key);if(!o||T[id])return;M[id]=o.t;o.v?D.set(id,o.v):D.delete(id);soft()});
 return{ok:()=>!!ls,
  load(){if(!ls)return;for(let i=0;i<ls.length;i++){const k=ls.key(i);if(!k.startsWith(P))continue;const o=read(k);if(!o)continue;M[k.slice(P.length)]=o.t;if(o.v)D.set(k.slice(P.length),o.v)}},
  save(id,wait=0){clearTimeout(T[id]);T[id]=setTimeout(()=>flush(id),wait);if(!wait)flush(id)},flushAll,
  all(){flushAll();const o={};for(const id in M)o[id]={t:M[id],v:D.get(id)??null};return o},
  // keeps the newer version of each entry; returns how many changed here
  merge(docs){let n=0;for(const id in docs){const o=docs[id];if(!o||!Number.isFinite(o.t)||id==='__proto__'||T[id]||(M[id]??-1)>=o.t)continue;const v=o.v&&typeof o.v==='object'&&typeof o.v.k==='string'?o.v:null;if(o.v&&!v)continue;write(id,{t:Math.min(o.t,Date.now()),v});v?D.set(id,v):D.delete(id);n++}return n},
  key:n=>{try{return ls?.getItem('p27key/'+n)||''}catch{return ''}},setKey:(n,v)=>{try{v?ls.setItem('p27key/'+n,v):ls.removeItem('p27key/'+n)}catch{}}}})();

/* GitHub: used for the blog and for sync, with a fine-grained token the owner makes */
const b64=s=>{const b=new TextEncoder().encode(s);let o='';for(let i=0;i<b.length;i+=8192)o+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(o)};
async function gh(path,opt={}){const t=Store.key('gh');if(!t)throw{msg:'Add your GitHub token in Settings first.'};
 let r;try{r=await fetch('https://api.github.com/'+path,{cache:'no-store',...opt,headers:{Accept:opt.raw?'application/vnd.github.raw+json':'application/vnd.github+json',Authorization:'Bearer '+t,'X-GitHub-Api-Version':'2022-11-28'},body:opt.body&&JSON.stringify(opt.body)})}catch{throw{off:1,msg:'GitHub did not answer. Check your connection, then try again.'}}
 if(!r.ok)throw{code:r.status,msg:r.status===401?'GitHub did not accept the token. It may have expired. Paste a new one in Settings.':r.status===403||r.status===404?'The token cannot open this repository. Check its name and that the token has Contents: Read and write.':r.status===409||r.status===422?'The file changed on GitHub in the meantime. Try again.':'GitHub had a problem. Try again in a minute.'};
 return opt.raw?r.text():r.json()}
const ghFile=(repo,file)=>`repos/${repo}/contents/${file.split('/').map(encodeURIComponent).join('/')}`;
const repoOk=s=>/^[\w.-]+\/[\w.-]+$/.test(s||'');

const Sync=(()=>{let t,busy=false,again=false,sha=null;const st={s:'',at:+Store.key('syncAt')||0,msg:''};
 const repo=()=>Store.key('repo'),on=()=>!!(Store.key('gh')&&repoOk(repo()));
 const same=(a,b)=>JSON.stringify(Object.keys(a).sort().map(k=>[k,a[k].t]))===JSON.stringify(Object.keys(b).sort().map(k=>[k,b[k].t]));
 async function run(){if(!on()||busy){again=busy;return}busy=true;st.s='load';paint();
  try{for(let i=0;;i++){
    if(!Store.key('repoSafe')){const r=await gh('repos/'+repo());if(!r.private)throw{msg:'That repository is public, so nothing was sent. Make it private on GitHub first.'};Store.setKey('repoSafe','1')}
    let far={};try{const m=await gh(ghFile(repo(),'planner.json'));sha=m.sha;far=JSON.parse(await gh(ghFile(repo(),'planner.json'),{raw:1})).docs||{}}catch(e){if(e.code!==404)throw e instanceof SyntaxError?{msg:'planner.json in that repository is damaged, so nothing was changed.'}:e;sha=null}
    if(Store.merge(far)&&ready)soft();
    const mine=Store.all();if(!same(mine,far))try{await gh(ghFile(repo(),'planner.json'),{method:'PUT',body:{message:'Update planner',content:b64(JSON.stringify({app:'planner-2027',docs:mine})),...(sha?{sha}:{})}})}catch(e){if((e.code===409||e.code===422)&&i<3)continue;throw e}
    break}
   st.s='ok';st.at=Date.now();Store.setKey('syncAt',String(st.at))}
  catch(e){st.s='err';st.msg=e.msg||'Sync did not work. Try again.'}
  busy=false;paint();if(again){again=false;soon()}}
 const paint=()=>{const e=$('syncst');if(e)e.textContent=text()};
 const text=()=>st.s==='load'?'Syncing…':st.s==='err'?st.msg:st.at?`Synced ${stamp(st.at)}.`:'Not synced yet.';
 const soon=()=>{if(!on())return;clearTimeout(t);t=setTimeout(run,8000)};
 document.addEventListener('visibilitychange',()=>{if(!ready||!on())return;if(document.hidden){if(t){clearTimeout(t);t=0;run()}}else if(Date.now()-st.at>6e4)run()});
 return{run,soon,on,text,repo}})();
