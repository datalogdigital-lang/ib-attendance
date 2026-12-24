// shared by the page and the service worker: offline queue of scans + sending to the office's Google script
const IBA={
 db(){return new Promise((res,rej)=>{const r=indexedDB.open('ibatt',1);r.onupgradeneeded=()=>{r.result.createObjectStore('q',{keyPath:'id'});r.result.createObjectStore('kv')};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})},
 async tx(store,mode,fn){const d=await IBA.db();return new Promise((res,rej)=>{const t=d.transaction(store,mode),s=t.objectStore(store);let out;const r=fn(s);if(r)r.onsuccess=()=>{out=r.result};t.oncomplete=()=>res(out);t.onerror=()=>rej(t.error)})},
 all(){return IBA.tx('q','readonly',s=>s.getAll())},
 put(p){return IBA.tx('q','readwrite',s=>s.put(p))},
 del(id){return IBA.tx('q','readwrite',s=>s.delete(id))},
 get(k){return IBA.tx('kv','readonly',s=>s.get(k))},
 set(k,v){return IBA.tx('kv','readwrite',s=>s.put(v,k))},
 url(sid){return 'https://script.google.com/macros/s/'+sid+'/exec'},
 sending:false,
 // send every waiting scan; returns the office answers (or null when there is no internet)
 async flush(){if(IBA.sending)return null;IBA.sending=true;try{const sid=await IBA.get('sid'),L=await IBA.all();if(!sid||!L.length)return {res:[]};
  const r=await fetch(IBA.url(sid),{method:'POST',body:JSON.stringify({a:'scan',list:L.slice(0,40)})}).then(x=>x.json());if(!r||!r.ok)return null;
  const done=[];for(const x of r.res||[]){if(x.rp&&x.e){const s=L.find(q=>q.id===x.id);if(s)await IBA.set('mr',{tok:s.t,id:x.e.id,name:x.e.name,rp:x.rp})}
   if(x.e&&(x.ok||x.dup)){const s=L.find(q=>q.id===x.id),o=await IBA.get('me');if(s)await IBA.set('me',{...(o&&o.id===x.e.id?o:{}),tok:s.t,id:x.e.id,name:x.e.name,bal:x.bal||(o&&o.id===x.e.id?o.bal:'')||'',bad:'',seen:Date.now()})}
   if(x.ok||x.t!=='ERROR'){await IBA.del(x.id);done.push(x)}}if(r.cfg)await IBA.set('cfg',r.cfg);
  const H=(await IBA.get('hist'))||[];done.forEach(x=>{const i=H.findIndex(h=>h.id===x.id);if(i>=0)H[i]={...H[i],...x,sent:1}});await IBA.set('hist',H.slice(-30));
  if(L.length>40)setTimeout(()=>IBA.flush(),100);return r}catch(e){return null}finally{IBA.sending=false}}
};
