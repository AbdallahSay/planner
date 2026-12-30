/* Mushaf, recitations, tasbeeh, fasting, make-up worship and charity.
   Verse audio: everyayah.com. Full surahs and radio: mp3quran.net API. Rare recordings: archive.org search. Adhkar audio: audio/ (Hisn al-Muslim read by Hamad Al-Durayhim, MIT, YousefAsalya/Islamic-Pro-azkar-API).
   Anything without a recording is read by the device's own Arabic voice. The Quran is only ever played from a reciter. */

/* ---------- one player for everything ---------- */
const AYR=[['Husary_128kbps','محمود خليل الحصري، مرتل'],['Husary_128kbps_Mujawwad','محمود خليل الحصري، مجوّد'],['Minshawy_Murattal_128kbps','محمد صديق المنشاوي، مرتل'],['Minshawy_Mujawwad_192kbps','محمد صديق المنشاوي، مجوّد'],['Abdul_Basit_Murattal_192kbps','عبد الباسط عبد الصمد، مرتل'],['Abdul_Basit_Mujawwad_128kbps','عبد الباسط عبد الصمد، مجوّد'],['Mustafa_Ismail_48kbps','مصطفى إسماعيل'],['mahmoud_ali_al_banna_32kbps','محمود علي البنا'],['Mohammad_al_Tablaway_128kbps','محمد محمود الطبلاوي'],['Alafasy_128kbps','مشاري العفاسي'],['Abdurrahmaan_As-Sudais_192kbps','عبد الرحمن السديس'],['Saood_ash-Shuraym_128kbps','سعود الشريم'],['MaherAlMuaiqly128kbps','ماهر المعيقلي'],['Hudhaify_128kbps','علي الحذيفي'],['Abu_Bakr_Ash-Shaatree_128kbps','أبو بكر الشاطري'],['Yasser_Ad-Dussary_128kbps','ياسر الدوسري'],['Nasser_Alqatami_128kbps','ناصر القطامي']];
const rec=()=>AYR.find(r=>r[0]===D.get('prefs')?.rec)||AYR[0];
const p3=n=>String(n).padStart(3,'0'),ayU=(s,a)=>`https://everyayah.com/data/${rec()[0]}/${p3(s)}${p3(a)}.mp3`;
const PI={play:'<svg viewBox="0 0 24 24"><path fill="currentColor" d="M8 5v14l11-7z"/></svg>',pause:'<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14" stroke-width="4"/></svg>',ear:'<svg viewBox="0 0 24 24"><path d="M4 10v4h4l5 4V6L8 10zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/></svg>'};
const au=new Audio;au.preload='auto';
const Pl={L:[],i:0,on:false,wait:false,more:null,bad:0,run:0};
const mark=()=>{const x=Pl.L[Pl.i];document.querySelectorAll('#qt .a.now').forEach(e=>e.classList.remove('now'));if(x?.ay&&Pl.on!==null){const e=document.querySelector(`#qt .a[data-n="${x.ay}"]`);if(e){e.classList.add('now');const r=e.getBoundingClientRect(),d=$('qr').getBoundingClientRect();if(r.top<d.top+110||r.bottom>d.bottom-150)e.scrollIntoView({block:'center',behavior:calm.matches?'auto':'smooth'})}}};
function bar(){const x=Pl.L[Pl.i],b=$('pl');document.body.classList.toggle('hasp',!!x);if(!x){b.hidden=true;mark();return pbtn()}
 b.hidden=false;const home=$('qr').open?$('qr'):document.body;if(b.parentNode!==home)home.append(b);
 $('plt').textContent=x.t;$('pls').textContent=Pl.err||(Pl.wait?'بيحمّل…':x.s||'');$('plp').innerHTML=Pl.on?PI.pause:PI.play;$('plp').setAttribute('aria-label',Pl.on?'إيقاف مؤقت':'تشغيل');$('plf').disabled=Pl.i>=Pl.L.length-1&&!Pl.more;$('plb').disabled=!Pl.i;$('plk').hidden=!!x.say||!(au.duration>40&&isFinite(au.duration));mark();pbtn()}
const pbtn=()=>{const b=$('qplay');if(b){const on=Pl.on&&!!Pl.L[Pl.i]?.ay;b.innerHTML=(on?PI.pause:PI.play)+(on?'وقّف التلاوة':'اسمع الصفحة')}};
function pstart(){const x=Pl.L[Pl.i],run=++Pl.run;if(!x)return;au.pause();window.speechSynthesis?.cancel();Pl.on=true;Pl.err='';Pl.wait=!x.say;bar();
 if(x.say)return speak(x.say,run);au.src=Off.src(x.u);au.play().catch(e=>{if(run!==Pl.run)return;if(e.name==='NotAllowedError'){Pl.on=false;Pl.wait=false;bar()}});
 if('mediaSession' in navigator)try{navigator.mediaSession.metadata=new MediaMetadata({title:x.t,artist:x.s||''})}catch{}}
const play=(L,i=0,more=null)=>{Pl.L=L;Pl.i=i;Pl.more=more;Pl.bad=0;pstart()};
const pstop=()=>{Pl.run++;au.pause();au.removeAttribute('src');window.speechSynthesis?.cancel();Pl.L=[];Pl.on=false;Pl.wait=false;Pl.more=null;Pl.err='';bar()};
async function pnxt(){if(Pl.i<Pl.L.length-1){Pl.i++;return pstart()}if(Pl.more){const m=Pl.more,run=Pl.run;const r=await m().catch(()=>null);if(run!==Pl.run)return;if(r?.length){Pl.L=r;Pl.i=0;return pstart()}}pstop()}
const ptog=()=>{const x=Pl.L[Pl.i];if(!x)return;if(Pl.err)return pstart();if(Pl.on){Pl.on=false;if(x.say){Pl.run++;speechSynthesis.cancel()}else au.pause()}else if(x.say)return pstart();else{Pl.on=true;au.play().catch(()=>{Pl.on=false;bar()})}bar()};
au.onended=()=>{Pl.bad=0;pnxt()};au.onplaying=()=>{Pl.wait=false;Pl.bad=0;bar()};au.onwaiting=()=>{if(!Pl.wait){Pl.wait=true;bar()}};au.onloadedmetadata=()=>bar();
au.onpause=()=>{if(Pl.on&&!au.ended&&!Pl.L[Pl.i]?.say&&au.src&&!Pl.wait){Pl.on=false;bar()}};au.onplay=()=>{if(!Pl.on&&Pl.L.length){Pl.on=true;bar()}};
au.onerror=()=>{if(!au.getAttribute('src')||!Pl.L.length)return;Pl.on=false;Pl.wait=false;Pl.err=navigator.onLine?'التسجيل ده ما اشتغلش. جرّب تاني أو اختار غيره.':'مفيش إنترنت، والتلاوة دي مش متنزّلة على الجهاز.';bar()};
au.ontimeupdate=()=>{const k=$('plk');if(!k.hidden&&!k.matches(':active')&&au.duration)k.value=au.currentTime/au.duration*1000};
if('mediaSession' in navigator)for(const [k,f] of [['play',ptog],['pause',ptog],['nexttrack',()=>pnxt()],['previoustrack',()=>{if(Pl.i){Pl.i--;pstart()}}]])try{navigator.mediaSession.setActionHandler(k,f)}catch{}
// the device's Arabic voice, in short pieces because long ones are cut off by some browsers
const arV=()=>(window.speechSynthesis?.getVoices()||[]).filter(v=>/^ar\b|^ar[-_]/i.test(v.lang)).sort((a,b)=>/EG/i.test(b.lang)-/EG/i.test(a.lang)||b.localService-a.localService)[0];
const voices=()=>new Promise(r=>{if(!window.speechSynthesis)return r();if(speechSynthesis.getVoices().length)return r();const d=()=>{speechSynthesis.removeEventListener('voiceschanged',d);r()};speechSynthesis.addEventListener('voiceschanged',d);setTimeout(d,1200)});
const pieces=s=>{const o=[];for(const w of s.replace(/[«»"()\[\]{}﴿﴾]/g,' ').split(/(?<=[،.؛:؟!])\s+/)){let c='';for(const x of w.split(/\s+/)){if((c+' '+x).length>170){o.push(c);c=x}else c=c?c+' '+x:x}if(c)o.push(c)}return o};
async function speak(s,run){await voices();if(run!==Pl.run)return;const v=arV();if(!v){Pl.on=false;Pl.err='جهازك مفيهوش صوت عربي. نزّل الصوت العربي من إعدادات الجهاز، من تحويل النص إلى كلام.';return bar()}
 const L=pieces(s);let i=0;const go=()=>{if(run!==Pl.run)return;if(i>=L.length)return pnxt();const u=new SpeechSynthesisUtterance(L[i++]);u.voice=v;u.lang=v.lang;u.rate=.85;u.onend=go;u.onerror=e=>{if(run!==Pl.run||e.error==='interrupted'||e.error==='canceled')return;Pl.on=false;Pl.err='الصوت ما اشتغلش. جرّب تاني.';bar()};speak.u=u;speechSynthesis.speak(u)};go()}

/* ---------- adhkar and hadith aloud ---------- */
const ZA={6:77,8:78,10:79,11:80,13:81,15:82,16:83,17:84,18:85,19:86,20:87,21:88,22:89,24:90,26:95,27:93,28:98,29:216,30:94,31:93,32:96,33:91,35:66,36:67,37:240,39:241,40:93,44:105,45:104,46:241,47:111};
const surA=s=>{const n={112:4,113:5,114:6}[s];return [[1,1],...Array.from({length:n},(_,i)=>[s,i+1])]};
const ZQ={1:[[2,255]],2:[[2,285],[2,286]],3:surA(112),4:surA(113),5:surA(114),41:surA(112),42:surA(113),43:surA(114)};
const ayT=(s,a)=>({u:ayU(s,a),t:`سورة ${SU[s-1]}، آية ${a}`,s:rec()[1]});
const zsay=n=>ZQ[n]?ZQ[n].map(([s,a])=>ayT(s,a)):[ZA[n]?{u:`audio/${ZA[n]}.mp3`,t:Z[n][0].split(/\s+/).slice(0,6).join(' '),s:'بصوت حمد الدريهم'}:{say:Z[n][0],t:Z[n][0].split(/\s+/).slice(0,6).join(' '),s:'بصوت جهازك'}];
const sayBtn=(a,n,x='اسمعه')=>`<button class="btn sy" data-a="${a}" ${n!=null?`data-n="${n}"`:''}>${PI.ear}${x}</button>`;

/* ---------- the mushaf: opens at any verse and counts pages by itself ---------- */
let QT=null,qp=1,QS=null,qmk='',qact=Date.now();const qsec={},qbot={};
const qload=async()=>{QT??=await getJ('quran.json');if(!QS){QS=[];for(const x of QT)QS[x[1]]??=x[0]}return QT};
const qA=p=>QT.filter(x=>x[0]===p),qneed=p=>Math.max(12,Math.round(qA(p).reduce((n,x)=>n+x[3].split(' ').length,0)*.2));
const qseen=()=>{const s=Qn().seen;return s?.d===today()?s.p:[]};
function qcount(p){const q=Qn(),T=today(),was=q.log[T]||0;if(qseen().includes(p))return;const wird=p===q.page%604+1,fin=wird&&p===604;
 put('quran',{...q,page:wird?p:q.page,last:p,khatma:q.khatma+(fin?1:0),log:{...q.log,[T]:was+1},seen:{d:T,p:[...qseen(),p]}});render();
 if(fin)party('ختمت القرآن كله. تقبّل الله منك.');else if(was+1===q.goal)party(cheer(qlog(),'القرآن')||'خلّصت ورد النهارده. تقبّل الله منك.')}
function qstat(){if(!QT||!$('qr').open)return;const q=Qn(),n=q.log[today()]||0,d=qseen().includes(qp);$('qs').textContent=(d?'الصفحة دي اتحسبت. ':'')+`قريت ${n} من ${q.goal} النهارده.`;$('qg').hidden=d;$('qw').hidden=qp===q.page%604+1||d&&qp===q.page;$('qbar').style.width=(d?100:Math.min(100,(qsec[qp]||0)/qneed(qp)*100))+'%'}
const qtry=(p,left)=>{if(QT&&(qsec[p]||0)>=qneed(p)&&(left||qbot[p]))qcount(p)};
async function qshow(p,mk=''){const old=qp,d=$('qr'),was=d.open;if(was&&QT&&old!==p)qtry(old,true);qp=p;qmk=mk;qact=Date.now();if(!was){d.showModal();bar()}
 if(!QT)$('qt').textContent='بيحمّل…';try{await qload()}catch{if(qp===p)$('qt').textContent='الصفحة ما حمّلتش. اقفل وافتح تاني.';return}
 if(qp!==p)return;const A=qA(p);let h='';for(const [,s,a,x] of A){if(a===1)h+=`<h3>سورة ${SU[s-1]}</h3>${s>1&&s!==9?`<div class="bs">${esc(QT[0][3])}</div>`:''}`;h+=`<span class="a ${mk===s+':'+a?'mk':''}" data-a="ayp" data-n="${s}:${a}">${wq(x)} ﴿${ARD(a)}﴾</span> `}
 $('qh').textContent=[...new Set(A.map(x=>'سورة '+SU[x[1]-1]))].join('، ');if(!$('qsu').options.length)$('qsu').innerHTML=SU.map((x,i)=>`<option value="${i+1}">${i+1}. ${x}</option>`).join('');$('qsu').value=A[0][1];$('qpg').value=p;
 $('qt').innerHTML=h;$('qb').disabled=p<2;$('qf').disabled=p>603;d.scrollTop=0;if(!$('qrec').options.length)$('qrec').innerHTML=AYR.map(r=>`<option value="${r[0]}">${r[1]}</option>`).join('');$('qrec').value=rec()[0];
 qstat();qend();Off.paint();if(mk)document.querySelector('#qt .mk')?.scrollIntoView({block:'center'});mark();pbtn();if(document.activeElement===document.body)$('qh').focus({preventScroll:true})}
const qend=()=>{const d=$('qr');if(d.scrollTop+d.clientHeight>=d.scrollHeight-80)qbot[qp]=1};
$('qr').addEventListener('scroll',()=>{qact=Date.now();qend()},{passive:true});for(const e of ['pointerdown','keydown','pointermove'])$('qr').addEventListener(e,()=>qact=Date.now(),{passive:true});
$('qr').addEventListener('close',()=>{qtry(qp,true);bar();render()});
setInterval(()=>{if(!$('qr').open||document.hidden||!QT)return;if(Date.now()-qact>18e4&&!Pl.on)return;qsec[qp]=(qsec[qp]||0)+1;qtry(qp);qstat()},1000);
// swipe between pages; pages of an Arabic book turn to the right
{let x0,y0;$('qt').addEventListener('touchstart',e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});$('qt').addEventListener('touchend',e=>{const x=e.changedTouches[0].clientX-x0,y=e.changedTouches[0].clientY-y0;if(Math.abs(x)>70&&Math.abs(x)>2.5*Math.abs(y)&&!getSelection()?.toString())A.qgo({n:x>0?1:-1})},{passive:true})}
const pgL=p=>qA(p).flatMap(([,s,a])=>[...(a===1&&s>1&&s!==9?[{u:ayU(1,1),t:`سورة ${SU[s-1]}`,s:rec()[1],ay:s+':0'}]:[]),{...ayT(s,a),ay:s+':'+a}]);
function qplay(from){let p=qp;const L=pgL(p),i=from?Math.max(0,L.findIndex(x=>x.ay===from)):0;play(L,i,async()=>{if(p>603)return null;const follow=$('qr').open&&qp===p;p++;if(follow)await qshow(p);return pgL(p)})}
$('qr').addEventListener('change',e=>{const v=e.target.value;if(e.target.id==='qsu')qshow(QS[+v]);if(e.target.id==='qpg'){const n=Math.round(+v);n>=1&&n<=604?qshow(n):e.target.value=qp}
 if(e.target.id==='qrec'){setP({rec:v});if(Pl.L[Pl.i]?.ay){const a=Pl.L[Pl.i].ay;qplay(a)}}});

const dtabs=v=>`<div class="top" ${RT}><h1>${{dhikr:'الأذكار',quran:'القرآن',listen:'التلاوات',worship:'الصيام والصدقة'}[v]}</h1></div><div class="sets dt4" ${RT} role="group" aria-label="أقسام العبادة">${[['dhikr','الأذكار'],['quran','القرآن'],['listen','التلاوات'],['worship','الصيام والصدقة']].map(([k,x])=>`<button data-a="view" data-n="${k}" aria-pressed="${k===v}">${x}</button>`).join('')}</div>`;
V.quran=()=>{const q=Qn();return `${dtabs('quran')}<div class="dk" ${RT}><div>${verse()}</div><div>${qpanel()}</div></div><section class="card" ${RT}><h2>روح لسورة</h2><div class="sul">${SU.map((x,i)=>`<button data-a="qsura" data-n="${i+1}"><small>${i+1}</small>${x}</button>`).join('')}</div></section>${streaks()}`};

/* ---------- recitations ---------- */
const Ls={tab:'rec',q:'',rw:'',id:null,mo:0,arch:'محمد رفعت',item:null};let RC=null,RD=null;const ARC={},ARM={},lerr={};
const MQ='https://www.mp3quran.net/api/v3/';
const RARE=['محمد رفعت','مصطفى إسماعيل','عبد الباسط عبد الصمد','محمد صديق المنشاوي','محمود علي البنا','عبد الفتاح الشعشاعي','كامل يوسف البهتيمي','محمود خليل الحصري','طه الفشني','علي محمود','محمد عمران','نصر الدين طوبار'];
const lget=async(k,f)=>{if(lget[k])return;lget[k]=1;delete lerr[k];try{await f()}catch{lerr[k]=navigator.onLine?'المصدر ما ردّش. جرّب تاني.':'مفيش إنترنت دلوقتي.'}delete lget[k];if(S.v==='listen')soft()};
const lload=()=>{if(Ls.tab==='rec'&&!RC&&!lerr.rec)lget('rec',async()=>{RC=(await Off.json(MQ+'reciters?language=ar')).reciters.map(r=>({id:r.id,n:r.name,m:(r.moshaf||[]).map(m=>({n:m.name,s:web(m.server),l:String(m.surah_list).split(',').map(Number).filter(x=>x>0&&x<115)})).filter(m=>m.s)})).filter(r=>r.m.length).sort((a,b)=>a.n.localeCompare(b.n,'ar'))});
 if(Ls.tab==='radio'&&!RD&&!lerr.radio)lget('radio',async()=>{RD=(await Net(MQ+'radios?language=ar')).radios.map(r=>({n:r.name.trim(),u:web(r.url)})).filter(r=>r.u)});
 const a=Ls.arch;if(Ls.tab==='rare'&&!Ls.item&&!ARC[a]&&!lerr['a'+a])lget('a'+a,async()=>{const j=await Net('https://archive.org/advancedsearch.php?'+new URLSearchParams([['q',`mediatype:audio AND title:(${a.split(' ').map(w=>`"${w}"`).join(' AND ')}) AND (title:(نادر OR نادرة OR النادرة OR نوادر OR حفلات OR خارجي OR خارجية OR تلاوات OR تلاوة OR سورة))`],['fl[]','identifier'],['fl[]','title'],['fl[]','year'],['sort[]','downloads desc'],['rows','40'],['output','json']]),{ms:25000});ARC[a]=j.response.docs.map(d=>({id:d.identifier,n:String([].concat(d.title)[0]||d.identifier).slice(0,140),y:d.year}))});
 const it=Ls.item;if(Ls.tab==='rare'&&it&&!ARM[it.id]&&!lerr['m'+it.id])lget('m'+it.id,async()=>{const j=await Net('https://archive.org/metadata/'+encodeURIComponent(it.id),{ms:25000}),A=(j.files||[]).filter(f=>/\.mp3$/i.test(f.name));const seen={};ARM[it.id]=A.filter(f=>{const b=f.name.replace(/(_64kb|_vbr)?\.mp3$/i,'');if(seen[b])return false;return seen[b]=1}).map(f=>({n:(String(f.title||f.name.split('/').pop()).replace(/(_64kb|_vbr)?\.mp3$/i,'').replace(/[-_ ]*up_by_muslem/ig,'').replace(/^\d{1,3}[-_. ]+(?=\D)/,'').replace(/_/g,' ').trim()||f.name).slice(0,140),u:`https://archive.org/download/${encodeURIComponent(it.id)}/${f.name.split('/').map(encodeURIComponent).join('/')}`,m:+f.length||(/:/.test(f.length||'')?f.length.split(':').reduce((a,b)=>a*60+ +b,0):0)}))})};
const nz=s=>String(s).replace(/[\u064b-\u0652\u0670\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/عبد ال/g,'عبدال');
const rwy=n=>n.split(/\s[-–]\s/)[0].trim(),favs=()=>D.get('prefs')?.frec||[];
const wait=(k,x)=>lerr[k]?`<p role="status">${lerr[k]}</p><button class="btn" data-a="lretry" data-n="${esc(k)}">جرّب تاني</button>`:x?'':'<div class="sk" role="status" aria-label="بيحمّل"></div>';
const durA=s=>s>60?arN(Math.round(s/60),['دقيقة','دقيقتين','دقايق','دقيقة']):'';
const now=u=>Pl.L[Pl.i]?.u===u;
const Lt={off:()=>Off.list(),rec(){const r=RC?.find(x=>x.id===Ls.id);if(r){const m=r.m[Ls.mo]||r.m[0],f=favs().includes(r.id);return `<div class="nh"><h2 tabindex="-1" id="lh">${esc(r.n)}</h2><button class="btn" data-a="lback">كل القرّاء</button><button class="btn" data-a="lfav" data-n="${r.id}" aria-pressed="${f}">${f?'شيله من المفضلة':'ضيفه للمفضلة'}</button></div>${r.m.length>1?`<label class="lb">الرواية<select id="lmo">${r.m.map((x,i)=>`<option value="${i}" ${x===m?'selected':''}>${esc(x.n)}</option>`).join('')}</select></label>`:`<p>${esc(m.n)}</p>`}${Off.head()}<div class="sul">${m.l.map(s=>`<button ${Off.attr(m.s+p3(s)+'.mp3')} data-a="${Off.pick?'ldl':'lplay'}" data-n="${s}" ${now(m.s+p3(s)+'.mp3')?'aria-current="true"':''}><small>${s}</small>${SU[s-1]}</button>`).join('')}</div>`}
  const rw=[...new Set((RC||[]).flatMap(x=>x.m.map(m=>rwy(m.n))))].sort((a,b)=>a.localeCompare(b,'ar')),q=nz(Ls.q),F=favs(),L=(RC||[]).filter(x=>(!q||nz(x.n).includes(q))&&(!Ls.rw||x.m.some(m=>rwy(m.n)===Ls.rw))).sort((a,b)=>F.includes(b.id)-F.includes(a.id));
  return `<div class="vt"><label>اسم القارئ<input id="lq" type="search" value="${esc(Ls.q)}" autocomplete="off" placeholder="مثلا: المنشاوي"></label><label>الرواية<select id="lrw"><option value="">كل الروايات</option>${rw.map(x=>`<option ${x===Ls.rw?'selected':''}>${esc(x)}</option>`).join('')}</select></label></div>${wait('rec',RC)}${RC&&!L.length?'<p>مفيش قارئ بالاسم ده في الرواية دي.</p>':''}<ul class="rl">${L.slice(0,Ls.all?999:24).map(x=>`<li><button data-a="lrec" data-n="${x.id}"><b>${esc(x.n)}</b><span>${F.includes(x.id)?'من المفضلة. ':''}${esc(Ls.rw||[...new Set(x.m.map(m=>rwy(m.n)))].slice(0,3).join('، '))}</span></button></li>`).join('')}</ul>${L.length>24&&!Ls.all?`<button class="btn" data-a="lall">اعرض كل القرّاء (${L.length})</button>`:''}`},
 rare(){const it=Ls.item;if(it){const L=ARM[it.id];return `<div class="nh"><h2 tabindex="-1" id="lh">${esc(it.n)}</h2><button class="btn" data-a="lback">كل التسجيلات</button></div>${wait('m'+it.id,L)}${L&&!L.length?'<p>التسجيل ده مفيهوش ملفات تتسمع هنا.</p>':''}<ul class="rl one">${(L||[]).slice(0,300).map((f,i)=>`<li><button data-a="lfile" data-n="${i}" ${now(f.u)?'aria-current="true"':''}><b>${esc(f.n)}</b><span>${durA(f.m)}</span></button></li>`).join('')}</ul>`}
  const L=ARC[Ls.arch];return `<div class="chips" role="group" aria-label="القارئ">${RARE.map(n=>`<button data-a="larch" data-n="${n}" aria-pressed="${n===Ls.arch}">${n}</button>`).join('')}</div>${wait('a'+Ls.arch,L)}${L&&!L.length?'<p>مفيش تسجيلات بالاسم ده دلوقتي.</p>':''}<ul class="rl one">${(L||[]).map((x,i)=>`<li><button data-a="litem" data-n="${i}"><b>${esc(x.n)}</b>${x.y?`<span>${esc(x.y)}</span>`:''}</button></li>`).join('')}</ul><p class="soft">التسجيلات دي رفعها ناس على أرشيف الإنترنت، فالعناوين زي ما كتبوها.</p>`},
 radio(){return `${wait('radio',RD)}<ul class="rl">${(RD||[]).map((x,i)=>`<li><button data-a="lradio" data-n="${i}" ${now(x.u)?'aria-current="true"':''}><b>${esc(x.n)}</b></button></li>`).join('')}</ul>`}};
V.listen=()=>{setTimeout(lload,0);return `${dtabs('listen')}<div ${RT}><section class="card ls"><div class="seg3" role="group" aria-label="نوع التلاوات">${[['rec','القرّاء والروايات'],['rare','تلاوات نادرة'],['radio','إذاعات'],['off','من غير نت']].map(([k,x])=>`<button data-a="ltab" data-n="${k}" aria-pressed="${Ls.tab===k}">${x}</button>`).join('')}</div>${Lt[Ls.tab]()}</section></div>`};
const ltop=()=>{render();const h=$('lh');if(h){h.focus({preventScroll:true});h.scrollIntoView({block:'center'})}};

/* ---------- tasbeeh ---------- */
const TB=[37,38,39,27,33,32,28].filter(n=>Z[n]),TG=[33,100,1000];let tbi=0;
const tz=(v=zd(today()))=>v.t||{},tbAll=()=>{let n=0;for(const v of D.values())if(v.k==='zikr')for(const x of Object.values(v.t||{}))n+=x;return n};
const tasb=()=>{const v=tz(),n=TB[tbi],c=v[n]||0,g=D.get('prefs')?.tbg||33,sum=Object.values(v).reduce((a,b)=>a+b,0);return `<section class="card tb"><div class="nh"><h2>التسبيح</h2><span class="soft">النهارده ${sum}، والمجموع ${tbAll()}</span></div><label>الذكر<select id="tbs">${TB.map((x,i)=>`<option value="${i}" ${i===tbi?'selected':''}>${esc(Z[x][0].split(/\s+/).slice(0,9).join(' '))}</option>`).join('')}</select></label><button class="cnt bigc" id="tbc" data-a="tb" style="--p:${c?((c-1)%g+1)/g*360:0}deg" aria-label="سبّح: ${c}"><b>${c}</b><span>${c>=g?`${arN(Math.floor(c/g),['دورة واحدة','دورتين','دورات','دورة'])}`:`من ${g}`}</span></button><div class="act"><div class="seg3" role="group" aria-label="العدد">${TG.map(x=>`<button data-a="tbg" data-n="${x}" aria-pressed="${x===g}">${x}</button>`).join('')}</div>${sayBtn('zsay',n)}<button class="btn" data-a="tbz" ${c?'':'disabled'}>صفّر العداد</button></div></section>`};

/* ---------- fasting ---------- */
const Fn=()=>({log:{},...D.get('fast'),k:'fast'}),FT={r:'رمضان',s:'سُنّة',q:'قضاء'};let fday=0;
const fNo=s=>{const h=hj(s);return h.month===10&&h.day===1||h.month===12&&h.day>=10&&h.day<=13};
const fWhy=s=>{const h=hj(s),d=dow(s);return h.month===9?'رمضان':h.month===12&&h.day===9?'يوم عرفة':h.month===1&&h.day===10?'عاشوراء':h.month===1&&h.day===9?'تاسوعاء':h.month===10&&h.day>1&&h.day<8?'الست من شوال':h.day>12&&h.day<16&&!fNo(s)?'الأيام البيض':d===1?'الاثنين':d===4?'الخميس':''};
const fast=()=>{const f=Fn(),T=today(),s=plus(T,-fday),t=f.log[s],no=fNo(s),R=hj(s).month===9,w=fWhy(s),n=Object.keys(f.log).filter(x=>x.startsWith(T.slice(0,7))).length,yr=Object.keys(f.log).length,q=pt(T),up=[];for(let i=1;i<40&&up.length<4;i++){const x=plus(T,i);if(!fNo(x)&&fWhy(x)&&hj(x).month!==9)up.push(x)}
 const now=Date.now(),left=f.log[T]&&now<q.m&&now>q.f?`<p class="pnx">فاضل على الفطار ${arLeft(Math.ceil((q.m-now)/6e4))}، المغرب ${pclk(q.m,1)}</p>`:'';
 return `<section class="card fs"><div class="prh"><h2>الصيام</h2><div class="seg3" role="group" aria-label="اليوم">${['النهارده','امبارح'].map((x,i)=>`<button data-a="fday" data-n="${i}" aria-pressed="${fday===i}">${x}</button>`).join('')}</div></div>${left}
 ${no?`<p>اليوم ده من أيام العيد والتشريق، ومفيهوش صيام.</p>`:`<p>${w?`اليوم ده ${w}.`:'اليوم ده يوم عادي.'} ${t?`مسجّل: صيام ${FT[t]}. تقبّل الله منك.`:''}</p><div class="chips" role="group" aria-label="نوع الصيام">${(R?['r']:['s','q']).map(k=>`<button data-a="fset" data-n="${k}" aria-pressed="${t===k}">${{r:'صايم رمضان',s:'صايم سُنّة',q:'صايم قضاء'}[k]}</button>`).join('')}</div>`}
 <p>الشهر ده: ${aDay0(n)}. من أول ما بدأت: ${aDay0(yr)}.</p><h3>أيام صيام جاية</h3><ul class="up">${up.map(x=>`<li><b>${fWhy(x)}</b><span>${arD(x).replace(/ \d{4}$/,'')}، ${inD(Math.round((U(x)-U(T))/864e5))}</span></li>`).join('')}</ul></section>`};
const aDay0=n=>n?aDay(n):'مفيش لسه';

/* ---------- make-up days and prayers ---------- */
const Kn=()=>({f:0,p:{},...D.get('qada'),k:'qada'});
const missed=()=>{const s=plus(today(),-1),v=zd(s);if(Kn().asked===s||!Object.keys(plog0()).some(d=>d<s))return[];return Object.keys(PR).filter(k=>!v.pr?.[k])};
const plog0=()=>{const l={};for(const [id,v] of D)if(v.k==='zikr'&&prN(v))l[id.slice(2)]=1;return l};
const qada=()=>{const q=Kn(),m=missed(),sum=Object.keys(PR).reduce((n,k)=>n+(q.p[k]||0),0),row=(k,x,n)=>`<li><label for="kd-${k}">${x}</label><button class="ic" data-a="kd" data-n="${k}" data-d="-1" ${n?'':'disabled'} aria-label="قضيت ${x}">${I.ok}</button><input id="kd-${k}" type="number" inputmode="numeric" min="0" max="99999" value="${n}"><button class="ic" data-a="kd" data-n="${k}" data-d="1" aria-label="زوّد ${x}">+</button></li>`;
 return `<section class="card kd"><h2>القضاء</h2><p>اكتب اللي عليك، ودوس على علامة الصح كل ما تقضي واحد.</p>${m.length?`<div class="ask"><p>امبارح مش متعلّم فيه ${m.map(k=>PR[k]).join(' و')}. أضيفهم للقضاء؟</p><div class="act"><button class="btn" data-a="kmiss">ضيفهم للقضاء</button><button class="btn" data-a="kno">لا، صلّيتهم</button></div></div>`:''}<ul>${row('F','أيام صيام',q.f)}${Object.keys(PR).map(k=>row(k,'صلاة '+PR[k],q.p[k]||0)).join('')}</ul><p class="soft">${q.f||sum?`فاضل عليك ${[q.f&&aDay(q.f)+' صيام',sum&&arN(sum,['صلاة واحدة','صلاتين','صلوات','صلاة'])].filter(Boolean).join(' و')}.`:'مفيش عليك حاجة متسجلة.'}${q.done?` قضيت لحد دلوقتي ${q.done}.`:''}</p></section>`};
function kput(k,d){const q=Kn(),n=k==='F'?q.f:q.p[k]||0,x=Math.max(0,n+d);if(x===n)return;const o={...q,done:(q.done||0)+(d<0?1:0)};k==='F'?o.f=x:o.p={...q.p,[k]:x};put('qada',o)}

/* ---------- charity ---------- */
const cur=()=>({EG:'جنيه',SA:'ريال',KW:'دينار',QA:'ريال',AE:'درهم'}[pcity()[4]]||''),mny=n=>n.toLocaleString('en-US',{maximumFractionDigits:2});
const giveL=()=>of('give').sort((a,b)=>b.d.localeCompare(a.d)||b.id.localeCompare(a.id));
const give=()=>{const L=giveL(),T=today(),m=L.filter(x=>x.d.startsWith(T.slice(0,7))).reduce((n,x)=>n+x.amt,0),y=L.filter(x=>x.d.startsWith(T.slice(0,4))).reduce((n,x)=>n+x.amt,0),g=D.get('prefs')?.giveg||0;return `<section class="card gv"><h2>الصدقة</h2><div><span class="big">${mny(m)}</span> ${g?`من ${mny(g)} `:''}${cur()} الشهر ده</div>${g?`<div class="bar" role="img" aria-label="${Math.round(m/g*100)}%"><i style="width:${Math.min(100,m/g*100)}%"></i></div>`:''}<form id="gvf"><label>المبلغ<input id="gv-a" type="number" inputmode="decimal" min="0.01" step="any" max="999999999" required></label><label>لإيه؟ (اختياري)<input id="gv-n" maxlength="80" autocomplete="off"></label><button class="btn main">سجّل الصدقة</button></form>${L.length?`<ul class="up">${L.slice(0,5).map(x=>`<li><b>${mny(x.amt)} ${cur()}</b><span>${x.note?`<bdi>${esc(x.note)}</bdi>، `:''}${x.d===T?'النهارده':`${dom(x.d)} ${AM[mon(x.d)]}`}</span><button class="ic" data-a="gvdel" data-id="${x.id}" aria-label="احذف ${mny(x.amt)}">${I.bin}</button></li>`).join('')}</ul><p>من أول السنة: ${mny(y)} ${cur()}.</p>`:''}<label class="lb">هدفي كل شهر (اختياري)<input id="gv-g" type="number" inputmode="decimal" min="0" value="${g||''}"></label></section>`};
V.worship=()=>`${dtabs('worship')}<div class="dk eq" ${RT}><div>${fast()}${give()}</div><div>${qada()}${ramadan()}</div></div>`;

Object.assign(A,{
 qopen:()=>qshow(qnext()),qgo:t=>{const p=qp+ +t.n;if(p>0&&p<605)qshow(p)},qclose:()=>$('qr').close(),
 qdone(){const p=qp;qcount(p);qstat();if(p<604)qshow(p+1)},qset(){const q=Qn();put('quran',{...q,page:qp-1});qstat();render();say(`وردك بقى من صفحة ${qp}.`,null,null,3000)},
 async qverse(t){try{await qload()}catch{return say('المصحف ما حمّلش. جرّب تاني.')}const [s,a]=t.n.split(':').map(Number),x=QT.find(x=>x[1]===s&&x[2]===a);if(x)qshow(x[0],s+':'+a)},
 async qsura(t){try{await qload()}catch{return say('المصحف ما حمّلش. جرّب تاني.')}qshow(QS[+t.n])},
 qplay(){Pl.on&&Pl.L[Pl.i]?.ay?ptog():Pl.L[Pl.i]?.ay&&qA(qp).some(x=>x[1]+':'+x[2]===Pl.L[Pl.i].ay)&&!Pl.err?ptog():qplay()},ayp(t){if(getSelection()?.toString())return;qplay(t.n)},
 qsay(t){play(t.n.split(',').map(x=>{const[s,a]=x.split(':').map(Number);return ayT(s,a)}))},hsay(){const h=pick(HD,hdX);play([{say:h.a,t:'حديث اليوم',s:'بصوت جهازك'}])},zsay:t=>play(zsay(+t.n)),
 pltog:()=>ptog(),plnext:()=>pnxt(),plprev(){if(Pl.i){Pl.i--;pstart()}},plstop:()=>pstop(),
 ltab(t){Ls.tab=t.n;Ls.item=null;render()},lrec(t){Ls.id=+t.n;const r=RC.find(x=>x.id===Ls.id);Ls.mo=Math.max(0,r.m.findIndex(m=>rwy(m.n)===Ls.rw));ltop()},lback(){Ls.id=null;Ls.item=null;render();scrollTo(0,0)},lall(){Ls.all=1;render()},lretry(t){delete lerr[t.n];render()},
 lfav(t){const n=+t.n,f=favs();setP({frec:f.includes(n)?f.filter(x=>x!==n):[...f,n]});render()},larch(t){Ls.arch=t.n;render()},litem(t){Ls.item=ARC[Ls.arch][+t.n];ltop()},
 lplay(t){const r=RC.find(x=>x.id===Ls.id),m=r.m[Ls.mo]||r.m[0];play(m.l.map(s=>({u:m.s+p3(s)+'.mp3',t:'سورة '+SU[s-1],s:r.n+'، '+m.n})),m.l.indexOf(+t.n));render()},
 lfile(t){play(ARM[Ls.item.id].map(f=>({u:f.u,t:f.n,s:Ls.item.n})),+t.n);render()},lradio(t){const x=RD[+t.n];play([{u:x.u,t:x.n,s:'بث مباشر'}]);render()},
 tb(){const n=TB[tbi],g=D.get('prefs')?.tbg||33;let c;zput(v=>{v.t={...v.t,[n]:c=(v.t?.[n]||0)+1}});if(c%g===0)navigator.vibrate?.(60);render();$('tbc')?.focus({preventScroll:true})},tbg(t){setP({tbg:+t.n});render()},tbz(){const n=TB[tbi],id='z-'+today(),old=structuredClone(D.get(id));zput(v=>{delete v.t[n]});render();say('العداد رجع لصفر','تراجع',()=>{put(id,old);render()})},
 fday(t){fday=+t.n;render()},fset(t){const f=Fn(),s=plus(today(),-fday),was=f.log[s],l={...f.log};was===t.n?delete l[s]:l[s]=t.n;put('fast',{...f,log:l});const now=l[s];if(now==='q'&&was!=='q')kput('F',-1);else if(was==='q'&&now!=='q'){const q=Kn();put('qada',{...q,f:q.f+1,done:Math.max(0,(q.done||0)-1)})}render();if(now&&!was)party('تقبّل الله صيامك.')},
 kd(t){kput(t.n,+t.d);render();$('kd-'+t.n)?.parentNode.querySelector(`[data-d="${t.d}"]`)?.focus()},kmiss(){const q=Kn(),p={...q.p};for(const k of missed())p[k]=(p[k]||0)+1;put('qada',{...q,p,asked:plus(today(),-1)});render()},
 kno(){const id='z-'+plus(today(),-1),v=structuredClone(D.get(id)||{});v.k='zikr';v.c??={};v.done??={};v.pr=Object.fromEntries(Object.keys(PR).map(k=>[k,1]));put(id,v);render()},gvdel:t=>drop(t.id,'اتحذفت')});
main.addEventListener('submit',e=>{if(e.target.id!=='gvf')return;e.preventDefault();e.stopImmediatePropagation();const a=+$('gv-a').value,n=$('gv-n').value.trim();if(!(a>0))return;put(nid(),{k:'give',d:today(),amt:Math.round(a*100)/100,note:n});$('gv-a').value=$('gv-n').value='';document.activeElement?.blur();render();party('تقبّل الله منك.')},true);
main.addEventListener('change',e=>{const i=e.target.id,v=e.target.value;if(i==='tbs'){tbi=+v;render()}else if(i==='gv-g'){setP({giveg:+v>0?+v:undefined});render()}else if(/^kd-/.test(i)){const k=i.slice(3),n=Math.min(99999,Math.max(0,Math.round(+v)||0)),q=Kn();put('qada',k==='F'?{...q,f:n}:{...q,p:{...q.p,[k]:n}});render()}else if(i==='lrw'){Ls.rw=v;render()}else if(i==='lmo'){Ls.mo=+v;render()}});
main.addEventListener('input',e=>{if(e.target.id==='lq'){Ls.q=e.target.value;render()}});
$('plk').oninput=e=>{if(au.duration)au.currentTime=e.target.value/1000*au.duration};
