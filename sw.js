// IB Attendance: opens with no internet and sends saved scans later by itself (Background Sync).
importScripts('idb.js');
const C='ib-att-2.35.0',F=['./','./index.html','./idb.js','./jsQR.js','./report.js','./manifest.webmanifest','./icon-192.png','./icon-512.png','./maskable-512.png'],FACE=['./face-api.js','./models/tiny_face_detector_model-weights_manifest.json','./models/tiny_face_detector_model.bin','./models/face_landmark_68_model-weights_manifest.json','./models/face_landmark_68_model.bin','./models/face_recognition_model-weights_manifest.json','./models/face_recognition_model.bin'];
self.addEventListener('install',e=>{const fresh=L=>L.map(u=>new Request(u,{cache:'reload'}));e.waitUntil(caches.open(C).then(c=>c.addAll(fresh(F)).then(()=>c.addAll(fresh(FACE)).catch(()=>{}))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==self.location.origin)return;
 // the page itself: newest from the internet first (3 s), else the saved copy – so updates show on the next open
 if(e.request.mode==='navigate'||/\/(index\.html)?$/.test(u.pathname)||/\.(js|webmanifest)$/.test(u.pathname)&&!/face-api|jsQR/.test(u.pathname)){e.respondWith((async()=>{const c=await caches.open(C);
  try{const r=await Promise.race([fetch(e.request,{cache:'no-cache'}),new Promise((_,rej)=>setTimeout(()=>rej(0),3000))]);if(r&&r.ok){c.put(e.request.mode==='navigate'&&!/join\.html$/.test(u.pathname)?'./index.html':e.request,r.clone());return r}throw 0}
  catch(x){return (await c.match(e.request,{ignoreSearch:true}))||(await c.match('./index.html'))||fetch(e.request)}})());return}
 e.respondWith((async()=>{const c=await caches.open(C),hit=await c.match(e.request,{ignoreSearch:true});
  const net=fetch(e.request).then(r=>{if(r&&r.ok)c.put(e.request,r.clone());return r}).catch(()=>hit);return hit||net})())});
self.addEventListener('sync',e=>{if(e.tag==='ib-send')e.waitUntil(IBA.flush().then(r=>{if(!r)throw new Error('offline')}))});
self.addEventListener('periodicsync',e=>{if(e.tag==='ib-send')e.waitUntil(IBA.flush())});
