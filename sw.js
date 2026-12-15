// IB Attendance: opens with no internet and sends saved scans later by itself (Background Sync).
importScripts('idb.js');
const C='ib-att-2.21.1',F=['./','./index.html','./idb.js','./jsQR.js','./manifest.webmanifest','./icon-192.png','./icon-512.png','./maskable-512.png'],FACE=['./face-api.js','./models/tiny_face_detector_model-weights_manifest.json','./models/tiny_face_detector_model.bin','./models/face_landmark_68_model-weights_manifest.json','./models/face_landmark_68_model.bin','./models/face_recognition_model-weights_manifest.json','./models/face_recognition_model.bin'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F).then(()=>c.addAll(FACE).catch(()=>{}))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==self.location.origin)return;
 e.respondWith((async()=>{const c=await caches.open(C),hit=await c.match(e.request,{ignoreSearch:true})||(e.request.mode==='navigate'?await c.match('./index.html'):null);
  const net=fetch(e.request).then(r=>{if(r&&r.ok)c.put(e.request,r.clone());return r}).catch(()=>hit);return hit||net})())});
self.addEventListener('sync',e=>{if(e.tag==='ib-send')e.waitUntil(IBA.flush().then(r=>{if(!r)throw new Error('offline')}))});
self.addEventListener('periodicsync',e=>{if(e.tag==='ib-send')e.waitUntil(IBA.flush())});
