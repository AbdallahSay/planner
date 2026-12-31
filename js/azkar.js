/* ---------- the adhkar, played from start to end ----------
   Morning, evening and sleep: full recordings by named reciters, played from archive.org and not copied into the site. The one played is kept on this device.
   After prayer: the short recordings in audio/, then the verses by the reciter chosen in the mushaf, so it needs no choice here.
   With no internet and nothing kept, the recordings in audio/ play one after another instead, and the note says how many adhkar have none. */
const Azk=(()=>{const ia=(i,n)=>`https://archive.org/download/${i}/${encodeURIComponent(n)}.mp3`,f=n=>ia('adkar-Morning-Evening','athkar_'+n),
 R=[['jb','محمد جبريل','07','08'],['af','مشاري العفاسي','03','04'],['fa','فارس عباد','05','06'],['ot','سلمان العتيبي، أقصر','21','22']],
 NR=[['mh','ماهر المعيقلي',ia('Moath_a4_hotmail_20131010_2225','أذكار النوم - ماهر المعيقلي')],['gh','سعد الغامدي',ia('soso_376','أذكار النوم')],['af','مشاري العفاسي',f('11')]],
 of=k=>k==='p'?[]:k==='s'?NR:R,pref=k=>k==='s'?'zrs':'zrd',mine=k=>of(k).find(r=>r[0]===D.get('prefs')?.[pref(k)])||of(k)[0];
 const file=(k,r=mine(k))=>k==='s'?r[2]:f(r[k==='m'?2:3]),cur=()=>Pl.L[Pl.i]?.zk;
 const done=(k,day)=>{if(day!==today()||k!=='p'&&zd(day).done?.[k])return;say(`خلصت تلاوة ${SN[k]}. لو قلتها معاه، علّمها تمت.`,'علّمها تمت',()=>{if(day!==today())return;zput(v=>{v.c[k]=Object.fromEntries(SETS[k].map((z,n)=>[n,Z[z][1]]));v.done[k]=(k==='p'?v.done.p||0:0)+1});render();zdone(k)},12000)};
 /* recordings on this device; a dhikr said ten times or more is heard once. In these two sets one recording holds the whole tasbih, or the seeking of forgiveness too */
 const own=(n,t)=>[{u:`audio/${n}.mp3`,t,s:'بصوت حمد الدريهم'}],SHORT={p:[35,36,own(69,'التسبيح والتحميد والتكبير'),1,41,42,43],s:[1,3,4,5,44,45,own(106,'التسبيح والتحميد والتكبير'),47]};
 const parts=(k,end)=>{const L=[];let no=0;for(const z of SHORT[k]||SETS[k]){const own=Array.isArray(z),a=own?z:zsay(z);if(!a){no++;continue}for(let i=0;i<(!own&&Z[z][1]<10?Z[z][1]:1);i++)L.push(...a.map(x=>({...x,zk:k})))}L.at(-1).end=end;return{L,no}};
 function start(k){const day=today(),end=()=>done(k,day);if(k==='p')return play(parts(k,end).L);const r=mine(k),u=file(k,r);
  if(!navigator.onLine&&Off.st(u)!=='ok'){const other=of(k).find(x=>Off.st(file(k,x))==='ok');if(other)return play([{u:file(k,other),t:SN[k],s:other[1],zk:k,end}]);
   const p=parts(k,end);play(p.L);return say(`مفيش نت، فبشغّل التسجيلات اللي على جهازك.${p.no?` ${aZk(p.no)} من غير تسجيل هنا، اقراهم من الصفحة.`:''}`,null,null,9000)}
  play([{u,t:SN[k],s:r[1],zk:k,end}]);
  if(!navigator.connection?.saveData)setTimeout(()=>{if(Pl.L[Pl.i]?.u===u&&Pl.on&&!Off.st(u)&&!Off.job.k)Off.get({k:u,t:SN[k],s:r[1],u:[u]}).catch(()=>{})},15000)}
 const word=k=>cur()===k&&Pl.on?`وقّف ${SN[k]}`:cur()===k?`كمّل ${SN[k]}`:`شغّل ${SN[k]}`,icon=k=>cur()===k&&Pl.on?PI.pause:PI.play;
 const paint=()=>document.querySelectorAll('[data-a=zplay]').forEach(b=>{const k=b.dataset.n,w=word(k);if(b.dataset.w===w)return;b.dataset.w=w;b.innerHTML=icon(k)+(b.classList.contains('ic')?'':w);if(b.classList.contains('ic'))b.setAttribute('aria-label',w)});
 const row=k=>`<div class="zpl"><button class="btn sy" data-a="zplay" data-n="${k}">${icon(k)}${word(k)}</button>${k==='p'?'<p class="soft">التسبيح بيتسمع مرة واحدة، وكمّل الـ 33 على العدّاد.</p>':`<label><span>بصوت</span><select id="zrd" data-k="${k}">${of(k).map(r=>`<option value="${r[0]}" ${r===mine(k)?'selected':''}>${r[1]}</option>`).join('')}</select></label>`}</div>`;
 const small=k=>`<button class="btn ic" data-a="zplay" data-n="${k}" aria-label="${word(k)}">${icon(k)}</button>`;
 Object.assign(A,{zplay(t){cur()===t.n?ptog():start(t.n)}});
 main.addEventListener('change',e=>{if(e.target.id!=='zrd')return;const k=cur(),on=Pl.on,p=pref(e.target.dataset.k);setP({[p]:e.target.value});if(k&&k!=='p'&&on&&pref(k)===p)start(k)});
 return{row,small,paint,file,R}})();
