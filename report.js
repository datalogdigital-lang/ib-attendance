// Monthly report: the office chooses who must send it. Photos are cropped here, kept on this phone and sent page by page,
// so a weak connection only delays the report. The attendance page tells who is using this phone (last IN / OUT or My leave).
// ---- document crop: find the document in the photo (it differs from the background around the border), let the person adjust
let CR=null;
function loadImg(src){return new Promise((res,rej)=>{const im=new Image();im.onload=()=>res(im);im.onerror=rej;im.src=src})}
function toCanvas(im,max,rot){const k=Math.min(1,max/Math.max(im.width,im.height)),w=Math.round(im.width*k),h=Math.round(im.height*k),c=document.createElement('canvas'),r=((rot||0)%4+4)%4;c.width=r%2?h:w;c.height=r%2?w:h;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.translate(c.width/2,c.height/2);g.rotate(r*Math.PI/2);g.drawImage(im,-w/2,-h/2,w,h);return c}
function docBox(c){const S=260,k=Math.min(1,S/Math.max(c.width,c.height)),w=Math.max(8,Math.round(c.width*k)),h=Math.max(8,Math.round(c.height*k)),t=document.createElement('canvas');t.width=w;t.height=h;const g=t.getContext('2d');g.drawImage(c,0,0,w,h);const d=g.getImageData(0,0,w,h).data,N=w*h;
 // background colour = median of the outer ring
 const bw=Math.max(2,Math.round(Math.min(w,h)*.04)),R=[],G=[],B=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(x>=bw&&x<w-bw&&y>=bw&&y<h-bw)continue;const i=(y*w+x)*4;R.push(d[i]);G.push(d[i+1]);B.push(d[i+2])}
 const med=a=>{a.sort((p,q)=>p-q);return a[a.length>>1]},br=med(R),bg=med(G),bb=med(B);
 const D=new Float32Array(N);let mx=1;for(let j=0;j<N;j++){const i=j*4,v=Math.abs(d[i]-br)+Math.abs(d[i+1]-bg)+Math.abs(d[i+2]-bb);D[j]=v;if(v>mx)mx=v}
 // Otsu threshold on the distance
 const H=new Array(64).fill(0);for(let j=0;j<N;j++)H[Math.min(63,D[j]/mx*64|0)]++;let sum=0;for(let i=0;i<64;i++)sum+=i*H[i];let sB=0,wB=0,best=0,th=16;for(let i=0;i<64;i++){wB+=H[i];if(!wB)continue;const wF=N-wB;if(!wF)break;sB+=i*H[i];const mB=sB/wB,mF=(sum-sB)/wF,v=wB*wF*(mB-mF)*(mB-mF);if(v>best){best=v;th=i}}
 const T=Math.max((th+1)/64*mx,40),M=new Uint8Array(N);for(let j=0;j<N;j++)M[j]=D[j]>T?1:0;
 // close small gaps (text, lines) then take the largest connected part
 const M2=new Uint8Array(N),r=2;for(let y=0;y<h;y++)for(let x=0;x<w;x++){let on=0;for(let dy=-r;dy<=r&&!on;dy++)for(let dx=-r;dx<=r;dx++){const xx=x+dx,yy=y+dy;if(xx>=0&&yy>=0&&xx<w&&yy<h&&M[yy*w+xx]){on=1;break}}M2[y*w+x]=on}
 const L=new Int32Array(N).fill(-1),Q=new Int32Array(N);let bestA=0,bx=null;for(let s0=0;s0<N;s0++){if(!M2[s0]||L[s0]>=0)continue;let qh=0,qt=0;Q[qt++]=s0;L[s0]=s0;let a=0,x0=w,y0=h,x1=0,y1=0;while(qh<qt){const j=Q[qh++],x=j%w,y=j/w|0;a++;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;const nb=[x>0?j-1:-1,x<w-1?j+1:-1,y>0?j-w:-1,y<h-1?j+w:-1];for(const n of nb)if(n>=0&&M2[n]&&L[n]<0){L[n]=s0;Q[qt++]=n}}if(a>bestA){bestA=a;bx=[x0,y0,x1+1,y1+1]}}
 if(!bx)return null;const area=(bx[2]-bx[0])*(bx[3]-bx[1]);if(area<N*.12||area>N*.97)return null;
 // closing the gaps made the paper r wider on each side: take that off again, so no table is left around the report
 return [(bx[0]?bx[0]+r:0)/w,(bx[1]?bx[1]+r:0)/h,(bx[2]<w?bx[2]-r:w)/w,(bx[3]<h?bx[3]-r:h)/h]}
function cropDraw(){const cw=$('cw'),c=CR.c,k=Math.min(cw.clientWidth/c.width,cw.clientHeight/c.height),W=c.width*k,H=c.height*k,cc=$('cc');cc.width=Math.round(W);cc.height=Math.round(H);cc.style.left=((cw.clientWidth-W)/2)+'px';cc.style.top=((cw.clientHeight-H)/2)+'px';cc.getContext('2d').drawImage(c,0,0,cc.width,cc.height);CR.k=k;CR.ox=(cw.clientWidth-W)/2;CR.oy=(cw.clientHeight-H)/2;CR.W=W;CR.H=H;cropBox()}
function cropBox(){const b=CR.b,e=$('cbox');e.style.left=(CR.ox+b[0]*CR.W)+'px';e.style.top=(CR.oy+b[1]*CR.H)+'px';e.style.width=((b[2]-b[0])*CR.W)+'px';e.style.height=((b[3]-b[1])*CR.H)+'px'}
function cropSet(){CR.c=toCanvas(CR.im,1600,CR.rot);const a=docBox(CR.c);CR.auto=!!a;CR.b=a||[0,0,1,1];$('ctt').textContent=a?'The report edges were found. Move the green corners if needed.':'Move the green corners to the edges of the report.';cropDraw()}
function cropAuto(){const a=docBox(CR.c);CR.b=a||[0,0,1,1];if(!a)$('ctt').textContent='Could not find the edges – please move the corners. Tip: put the report on a dark table.';cropBox()}
function cropFull(){CR.b=[0,0,1,1];cropBox()}
function cropRot(){CR.rot=(CR.rot+1)%4;cropSet()}
function cropOpen(src,k){return loadImg(src).then(im=>new Promise(res=>{CR={im,rot:0,k0:k,res};show('crop');document.body.style.overflow='hidden';cropSet()}))}
function cropDone(use){if(!CR)return;hide('crop');document.body.style.overflow='';const C=CR;CR=null;if(!use)return C.res(null);const c=C.c,b=C.b,x=Math.round(b[0]*c.width),y=Math.round(b[1]*c.height),w=Math.max(20,Math.round((b[2]-b[0])*c.width)),h=Math.max(20,Math.round((b[3]-b[1])*c.height)),o=document.createElement('canvas');o.width=w;o.height=h;const g=o.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,w,h);g.drawImage(c,x,y,w,h,0,0,w,h);let u=o.toDataURL('image/jpeg',.72);for(let q=.62;u.length>400000&&q>.3;q-=.1)u=o.toDataURL('image/jpeg',q);C.res(u)}
(function(){let drag=null;const P=e=>{const r=$('cw').getBoundingClientRect();return [(e.clientX-r.left-CR.ox)/CR.W,(e.clientY-r.top-CR.oy)/CR.H]};
 document.addEventListener('pointerdown',e=>{if(!CR)return;const h=e.target.dataset&&e.target.dataset.h;if(h||e.target.id==='cbox'){drag={h:h||'mv',p:P(e),b:CR.b.slice()};e.preventDefault();try{e.target.setPointerCapture(e.pointerId)}catch(x){}}});
 document.addEventListener('pointermove',e=>{if(!CR||!drag)return;const [x,y]=P(e),b=CR.b,m=.05,cl=v=>Math.max(0,Math.min(1,v));
  if(drag.h==='mv'){const dx=x-drag.p[0],dy=y-drag.p[1],o=drag.b,w=o[2]-o[0],hh=o[3]-o[1],nx=Math.max(0,Math.min(1-w,o[0]+dx)),ny=Math.max(0,Math.min(1-hh,o[1]+dy));CR.b=[nx,ny,nx+w,ny+hh]}
  else{if(drag.h[1]==='l')b[0]=Math.min(cl(x),b[2]-m);else b[2]=Math.max(cl(x),b[0]+m);if(drag.h[0]==='t')b[1]=Math.min(cl(y),b[3]-m);else b[3]=Math.max(cl(y),b[1]+m)}cropBox()});
 document.addEventListener('pointerup',()=>{drag=null});addEventListener('resize',()=>{if(CR)cropDraw()})})();

const MPM=['January','February','March','April','May','June','July','August','September','October','November','December'];
const mrN=ym=>MPM[+ym.slice(5,7)-1]+' '+ym.slice(0,4),mrTodo=x=>x.st===''||x.st==='more';
let MR=null,MD=null,mrBusy=false,mrMsg=null;
// MR = {tok,id,name,rp:{today,l:[{ym,due,st,note}]}} (who and what is due); MD = the report being made {id,tok,name,ym,up,pages:[{img,f,s}],go}
async function mrLoad(){MR=(await IBA.get('mr'))||null;MD=(await IBA.get('mrd'))||null;mrDraw()}
async function mrGot(x,tok){if(!x||!x.rp||!x.e)return;mrMsg=null;MR={tok,id:x.e.id,name:x.e.name,rp:x.rp};await IBA.set('mr',MR);mrDraw()}
async function mrKeep(){if(MD)await IBA.set('mrd',MD);else await IBA.set('mrd',null)}
async function mrPost(b){return fetch(IBA.url(SID),{method:'POST',body:JSON.stringify(b)}).then(x=>x.json())}
async function mrRefresh(){if(!MR||!SID||!navigator.onLine||(CFG.v||0)<13)return;try{const r=await mrPost({a:'repst',t:MR.tok,dev});if(r&&r.ok)await mrGot(r,MR.tok)}catch(e){}}
const mrDay=d=>+d.slice(8)+' '+MPM[+d.slice(5,7)-1];
function mrDraw(){const box=$('mr');let h='';const td=today(),mine=x=>MD&&MD.id===MR.id&&MD.ym===x.ym&&MD.pages.length;
 if(mrMsg)h+=`<div class="mrm ${mrMsg[0]}"><b>${esc(mrMsg[1])}</b>${mrMsg[2]?'<br>'+esc(mrMsg[2]):''}</div>`;
 if(MD&&MD.go){const n=MD.pages.filter(p=>p.f).length;h+=`<div class="card"><b>${esc(mrN(MD.ym))} report: ${mrBusy?'sending page '+Math.min(n+1,MD.pages.length)+' of '+MD.pages.length+'…':n+' of '+MD.pages.length+' pages sent'}</b><div class="muted">${mrBusy?'Keep this page open.':'It is saved on this phone. It is sent when there is internet and this page is open.'}</div>${mrBusy?'':'<button onclick="mrSend()">Send now</button><button class="g" onclick="mrEdit()">Change the photos</button>'}</div>`}
 else if(MR&&MR.rp){const T=MR.rp.l.filter(mrTodo);
  for(const x of T){const late=td>x.due,open=mrShow&&MD&&MD.ym===x.ym;
   h+=`<div class="card"><b>${esc(mrN(x.ym))} report</b><div class="muted">${late?'The last date was ':'Last date: '}${mrDay(x.due)}</div><span class="pill ${late||x.st==='more'?'x':'w'}" style="margin-top:8px">${x.st==='more'?'Please send it again':late?'Not submitted':'Not sent yet'}</span>${x.st==='more'&&x.note?'<div style="margin-top:8px">Office: '+esc(x.note)+'</div>':''}</div>`;
   if(!open)h+=mine(x)?`<button style="margin:0 0 12px" onclick="mrOpen('${x.ym}')">Continue with the photos</button>`:`<button style="margin:0" onclick="mrGo('${x.ym}',1)">Take photo of report</button><button class="g" style="margin:10px 0 12px" onclick="mrGo('${x.ym}')">Choose photo</button>`}
  // nothing to send now: say which report comes next (script v14 tells who must send)
  if(!T.length&&MR.rp.on){const c=td.slice(0,7),ym=MR.rp.on>c?MR.rp.on:c,k=+ym.slice(0,4)*12+ +ym.slice(5,7),m=MPM[k%12];h+=`<div class="card"><b>Nothing to send now</b><div class="muted">Next: ${esc(mrN(ym))} report, from 1 to ${+MR.rp.day||7} ${m}.</div></div>`}}
 const E=MR&&MR.rp&&!(MD&&MD.go)?MR.rp.l.filter(x=>!mrTodo(x)).reverse():[];$('mrl').innerHTML=(h&&(MR||MD)?`<div class="who"><span>${esc((MD&&MD.go?MD:MR||MD).name||'')}</span></div>`:'')+h+
  (E.length?`<div class="card"><b>Earlier reports</b>${E.map(x=>`<div class="rq"><span>${esc(mrN(x.ym))}${x.st==='new'?`<br><a href="#" onclick="mrOpen('${x.ym}');return false">Send again</a>`:''}</span><b class="${x.st==='ok'?'ok':'wait'}">${x.st==='ok'?'Accepted':'Sent'}</b></div>`).join('')}</div>`:'');
 h||E.length?show('mr'):hide('mr');mrForm();if(typeof drawTabs==='function')drawTabs()}
// the camera / photo list must open in the same tap, so nothing is awaited here
function mrGo(ym,cam){mrOpen(ym);if(!MD||MD.go||MD.ym!==ym)return;if(cam)mrTake();else $('mrg').click()}
async function mrOpen(ym){if(!MR)return;mrMsg=null;if(!MD||MD.id!==MR.id||MD.ym!==ym){if(MD&&MD.go)return;MD={id:MR.id,tok:MR.tok,name:MR.name,ym,up:uid(),pages:[],go:0}}MD.tok=MR.tok;mrShow=true;mrDraw();$('mrf').scrollIntoView({block:'start'})}
function mrEdit(){if(!MD||mrBusy)return;MD.go=0;mrShow=true;mrKeep();mrDraw()}
let mrShow=false;
function mrForm(){if(!mrShow||!MD||MD.go){hide('mrf');return}show('mrf');$('mrt').textContent=mrN(MD.ym)+' report';const n=MD.pages.length;
 $('mrp').innerHTML=MD.pages.map((p,i)=>`<div class="mrg"><img src="${p.img}" alt="Page ${i+1}" onclick="mrCrop(${i})"><span>Page ${i+1}</span><button class="g s" onclick="mrDel(${i})">✕ Remove</button></div>`).join('');
 $('mrh').textContent=n?'Tap a photo to crop it again.':'Put the report flat on a dark table in good light. The photo is cropped by itself.';
 $('mrs').disabled=!n;$('mrs').textContent=n?'Send '+n+' page'+(n>1?'s':'')+' to the office':'Send to the office';n<10?show('mra'):hide('mra')}
function mrDel(i){MD.pages.splice(i,1);mrNew()}
// any change makes it a new sending, so pages already at the office are not mixed up
function mrNew(){MD.up=uid();MD.pages.forEach(p=>{delete p.f;delete p.s});mrKeep();mrDraw()}
async function mrPick(el){const f=el.files[0];el.value='';if(f)await mrAdd(URL.createObjectURL(f))}
async function mrAdd(u){$('mre').textContent='';try{const r=await cropOpen(u);if(r&&MD){MD.pages.push({img:r});mrNew()}}catch(e){$('mre').textContent='This photo could not be read. Try another photo.'}if(/^blob:/.test(u))URL.revokeObjectURL(u)}
async function mrCrop(i){const r=await cropOpen(MD.pages[i].img);if(r){MD.pages[i].img=r;mrNew()}}
// the attendance app (WebView) has no camera in its photo picker, so take the photo inside the page there
const mrWV=/; wv\)/.test(navigator.userAgent);let mrS=null;
async function mrTake(){if(!mrWV)return $('mrc').click();$('mre').textContent='';try{mrS=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:2560},height:{ideal:1920}},audio:false})}catch(e){$('mre').textContent='The camera could not be opened. Use “Choose photo”.';return}
 show('mcam');const v=$('mcv');v.srcObject=mrS;await v.play().catch(()=>{})}
function mrShut(take){if(!mrS)return;const v=$('mcv');let u='';if(take&&v.videoWidth){const c=document.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight;c.getContext('2d').drawImage(v,0,0);u=c.toDataURL('image/jpeg',.92)}mrS.getTracks().forEach(t=>t.stop());mrS=null;v.srcObject=null;hide('mcam');if(u)mrAdd(u)}
async function mrSend(){if(!MD||!MD.pages.length||mrBusy)return;mrBusy=true;MD.go=1;mrShow=false;mrMsg=null;await mrKeep();if(!navigator.onLine||!SID){mrBusy=false;return mrDraw()}mrDraw();
 const b={a:'rep',t:MD.tok,dev,ym:MD.ym,up:MD.up};let bad=null;
 try{for(let i=0;i<MD.pages.length&&!bad;i++){const p=MD.pages[i];if(p.f)continue;const r=await mrPost({...b,p:i+1,img:p.img});if(r&&r.ok&&r.f){p.f=r.f;p.s=r.s;await mrKeep();mrDraw()}else bad=r||{}}
  if(!bad){const r=await mrPost({...b,files:MD.pages.map(p=>({f:p.f,s:p.s}))});if(r&&r.ok){mrMsg=['ok',r.t+' ✔',r.d];if(MR&&MR.id===MD.id&&r.rp)MR.rp=r.rp;MD=null;await mrKeep();if(MR)await IBA.set('mr',MR)}else bad=r||{}}
  if(bad){mrMsg=['bad',bad.t||'NOT SENT',bad.d||'The office did not accept it. Try again later.'];if(bad.rp&&MR){MR.rp=bad.rp;await IBA.set('mr',MR)}
   if(bad.t==='ALREADY ACCEPTED'||bad.t==='NOT NEEDED')MD=null;else{MD.go=0;MD.up=uid();MD.pages.forEach(p=>{delete p.f;delete p.s})}await mrKeep()}}
 catch(e){/* no internet or no answer: stays saved and is tried again */}
 mrBusy=false;mrDraw()}
const mrRetry=()=>{if(MD&&MD.go&&navigator.onLine)mrSend()};
addEventListener('online',()=>setTimeout(mrRetry,1500));setInterval(mrRetry,45000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)mrRetry()});
