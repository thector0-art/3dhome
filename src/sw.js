/* 인터넷이 되면 항상 최신 파일을 받고, 안 되면 저장해 둔 파일로 엽니다 */
const C='home3d-8', F=['./','style.css','skin.css','skin.js','wall.js','house.js','furniture.js','models.js','outside.js','corridor.js','arrange.js','shop.js','photo3d.js','make3d.js','segdata.js','light.js','view3d.js','phone.js','app.js','vendor/three.bundle.js','manifest.webmanifest','icon-192.png','icon-512.png'];
addEventListener('install',e=>{ skipWaiting(); e.waitUntil(caches.open(C).then(c=>c.addAll(F))); });
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('home3d-')&&n!==C).map(n=>caches.delete(n)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{ const r=e.request, u=new URL(r.url); if(r.method!=='GET'||u.origin!==location.origin) return;
  e.respondWith(fetch(r).then(q=>{ if(q.ok){ const k=q.clone(); e.waitUntil(caches.open(C).then(c=>c.put(u.origin+u.pathname,k))); } return q; }).catch(()=>caches.match(u.origin+u.pathname).then(q=>q||Response.error()))); });
