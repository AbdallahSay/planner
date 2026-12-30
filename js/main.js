// a picture that does not load leaves its plain tile, never a broken-image mark
document.addEventListener('error',e=>{if(e.target.tagName==='IMG')e.target.style.visibility='hidden'},true);
/* ---------- start ---------- */
Store.load();ready=true;ulink();Adhan.hash();route();Us.start();new MutationObserver(Us.poke).observe($('qr'),{attributes:true,attributeFilter:['open']});gload();wfresh();Pray.keep();Sync.run();
if(!Store.ok())say('This browser blocks saving for this page. What you write will be lost when you close it.','Got it',null,0);
else navigator.storage?.persist?.().catch(()=>{});
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))navigator.serviceWorker.register('sw.js').then(()=>Off.auto().then(Adhan.keep)).catch(()=>{});
