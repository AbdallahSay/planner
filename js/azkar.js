/* ---------- the morning and evening adhkar, played from start to end ----------
   Full recordings by named reciters, played from archive.org (item adkar-Morning-Evening), not copied into the site. The first one played is kept on this device.
   With no internet and nothing kept, the recordings in audio/ play one after another instead, and the note says how many adhkar have none. */
const Azk=(()=>{const f=n=>`https://archive.org/download/adkar-Morning-Evening/athkar_${n}.mp3`,
 R=[['jb','محمد جبريل','07','08'],['af','مشاري العفاسي','03','04'],['fa','فارس عباد','05','06'],['ot','سلمان العتيبي، أقصر','21','22']],mine=()=>R.find(r=>r[0]===D.get('prefs')?.zrd)||R[0];
 const file=(k,r=mine())=>f(r[k==='m'?2:3]),cur=()=>Pl.L[Pl.i]?.zk;
 const done=(k,day)=>{if(day!==today()||zd(day).done?.[k])return;say(`خلصت تلاوة ${SN[k]}. لو قلتها معاه، علّمها تمت.`,'علّمها تمت',()=>{if(day!==today())return;zput(v=>{v.c[k]=Object.fromEntries(SETS[k].map((z,n)=>[n,Z[z][1]]));v.done[k]=1});render();zdone(k)},12000)};
 /* recordings on this device; a dhikr said ten times or more is heard once */
 const parts=(k,end)=>{const L=[];let no=0;for(const z of SETS[k]){const a=zsay(z);if(!a){no++;continue}for(let i=0;i<(Z[z][1]<10?Z[z][1]:1);i++)L.push(...a.map(x=>({...x,zk:k})))}L.at(-1).end=end;return{L,no}};
 function start(k){const r=mine(),u=file(k,r),day=today(),end=()=>done(k,day);
  if(!navigator.onLine&&Off.st(u)!=='ok'){const other=R.find(x=>Off.st(file(k,x))==='ok');if(other)return play([{u:file(k,other),t:SN[k],s:other[1],zk:k,end}]);
   const p=parts(k,end);play(p.L);return say(`مفيش نت، فبشغّل التسجيلات اللي على جهازك.${p.no?` ${aZk(p.no)} من غير تسجيل هنا، اقراهم من الصفحة.`:''}`,null,null,9000)}
  play([{u,t:SN[k],s:r[1],zk:k,end}]);
  if(!navigator.connection?.saveData)setTimeout(()=>{if(Pl.L[Pl.i]?.u===u&&Pl.on&&!Off.st(u)&&!Off.job.k)Off.get({k:u,t:SN[k],s:r[1],u:[u]}).catch(()=>{})},15000)}
 const word=k=>cur()===k&&Pl.on?`وقّف ${SN[k]}`:cur()===k?`كمّل ${SN[k]}`:`شغّل ${SN[k]}`,icon=k=>cur()===k&&Pl.on?PI.pause:PI.play;
 const paint=()=>document.querySelectorAll('[data-a=zplay]').forEach(b=>{const k=b.dataset.n,w=word(k);if(b.dataset.w===w)return;b.dataset.w=w;b.innerHTML=icon(k)+(b.classList.contains('ic')?'':w);if(b.classList.contains('ic'))b.setAttribute('aria-label',w)});
 const row=k=>k!=='m'&&k!=='e'?'':`<div class="zpl"><button class="btn sy" data-a="zplay" data-n="${k}">${icon(k)}${word(k)}</button><label><span>بصوت</span><select id="zrd">${R.map(r=>`<option value="${r[0]}" ${r===mine()?'selected':''}>${r[1]}</option>`).join('')}</select></label></div>`;
 const small=k=>`<button class="btn ic" data-a="zplay" data-n="${k}" aria-label="${word(k)}">${icon(k)}</button>`;
 Object.assign(A,{zplay(t){cur()===t.n?ptog():start(t.n)}});
 main.addEventListener('change',e=>{if(e.target.id!=='zrd')return;const k=cur(),on=Pl.on;setP({zrd:e.target.value});if(k&&on)start(k)});
 return{row,small,paint,file,R}})();
