// Çevrimdışı çalışma. Dosya değiştirirsen V sayısını artır.
const V='zincir-1',FILES=["./", "app.js", "bkamp.jpg", "bulut.jpg", "gol.jpg", "index.html", "kamp.jpg", "kartal.jpg", "manifest.webmanifest", "manrope-ext.woff2", "manrope.woff2", "orman.jpg", "sirt.jpg", "sis.jpg", "son.jpg", "tepe.jpg", "vadi.jpg", "yuksek.jpg", "zirve.jpg", "icon-180.png", "icon-192.png", "icon-512.png"];
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)))});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('zincir-')&&x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true}).then(h=>h||fetch(e.request))))});
