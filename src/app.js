{
/* ───────── 상태 ───────── */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#'+c.charCodeAt(0)+';');
const clamp = (v,a,b) => Math.min(b,Math.max(a,v)), RAD = Math.PI/180, KEY = 'home3d-v1';
const uid = () => Math.random().toString(36).slice(2,9);
const clone = o => JSON.parse(JSON.stringify(o));
const NATIVE = window.HomeApp||null; // 안드로이드 설치 앱 안에서만 있음
const isLocalFile = location.protocol === 'file:' || location.hostname === 'localhost';
const defaultHouse = () => ({ scale:HOUSE.scale, height:HOUSE.height, floor:'oak', wall:'#f7f5f1', accent:'#b9ac98', wp:null, updated:0 });
// 내부 저장 단위: 위치 m, 크기 cm
const fromPreset = p => ({ id:p.id, name:p.name, scale:HOUSE.scale, v:13, updated:0, items:splitProps(p.items.map(i=>({...i,id:uid(),x:i.x*HOUSE.scale,z:i.z*HOUSE.scale})),uid) });
let house = defaultHouse(), plans = PRESETS.map(fromPreset), curId = 'now', opts = { snap:true, walls:'auto', night:false, names:true, eye:1.6 };
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s?.plans?.length) { house = {...house,...s.house}; plans = s.plans; curId = s.cur; opts = {...opts,...s.opts}; } } catch {}
const plan = () => plans.find(p=>p.id===curId) || plans[0];
/* 저장된 배치안에 남은 옛 '추정' 안방 가구를 사진 기준 가구로 바꿈. 사용자가 옮긴 경우는 그대로 둠 */
const VER = 13;
const swapItems=(p,olds,add)=>{ const k=p.scale||HOUSE.scale, hit=olds.map(([n,x,z,r])=>p.items.find(i=>i.n===n&&i.r===r&&Math.hypot(i.x/k-x,i.z/k-z)<14)); if(hit.some(i=>!i)) return false;
  const q=fromPreset({items:add}).items; q.forEach(i=>{ i.x*=k/HOUSE.scale; i.z*=k/HOUSE.scale; if(i.fx) i.w=Math.round(i.w*k/HOUSE.scale*10)/10; }); p.items=[...p.items.filter(i=>!hit.includes(i)),...q]; if(p.updated) p.updated=Date.now(); return true; };
const rescaled=(add,p)=>{ const t={scale:p.scale,items:[]}; swapItems(t,[],add); return t.items; };
// 구조를 바꾸기 전 배치를 고친 안이 '현재 배치'라는 이름으로 남지 않게 함
const oldName=n=>n.replace('이전 배치 (12월 26일까지)','이전 배치 (처음 버전)').replace(/현재 배치(?: \((?:12\/26 구조변경|최종)\))?/,'이전 배치 (처음 버전)');
function migrate(p) {
  if ((p.v||1)>=VER) return p; const k=p.scale||HOUSE.scale, old={'안방 침대 (추정)':[1390,965],'협탁 (추정)':[1294,825],'화장대 (추정)':[1504,470]};
  const mine=p.items.filter(i=>i.est&&old[i.n]), same=mine.length===3&&mine.every(i=>Math.hypot(i.x/k-old[i.n][0],i.z/k-old[i.n][1])<14&&i.r===90);
  if (same&&(p.v||1)<2) { const add=fromPreset({items:MAIN_REAL}); add.items.forEach(i=>{ i.x*=k/HOUSE.scale; i.z*=k/HOUSE.scale; if(i.fx) i.w=Math.round(i.w*k/HOUSE.scale*10)/10; }); p.items=[...p.items.filter(i=>!mine.includes(i)),...add.items]; if(p.updated) p.updated=Date.now(); }
  swapItems(p,[['침대 (패밀리)',185,1093,90],['책상',386,1105,270],['낮은 서랍장',391,1000,270]],(p.base||p.id)==='tidy'?KID2_CLEAN:KID2_NOW)||swapItems(p,[['둘째 침대',183,1121,90],['셋째 침대',125,943,0],['2인 책상',386,1072,270],['서랍장',250,846,0],['둘째 의자',335,1025,90],['셋째 의자',335,1110,90]],kid2New);
  swapItems(p,[['현관 선반',185,789,180]],(p.base||p.id)==='tidy'?ENTRY_CLEAN:ENTRY_NOW)&&p.items.push(...rescaled(HALL_WALL,p));
  swapItems(p,[['서랍장',612,701,0]],HALL_NOW.filter(i=>/서랍장|손세정제/.test(i.n)));
  swapItems(p,[['흰색 수납장',728,985,270],['흰색 책장',705,1156,180],['주방놀이',588,1155,180],['트램펄린',640,970,0],['원형 러그',590,1070,0]],LIVING_PREV.filter(i=>/흰색 책장|꽃병|주방놀이|트램펄린|러그|인형 바구니|놀이 책상|블록|장난감|수레|스툴|외투|올리브|벽등/.test(i.n)));
  for (const i of p.items) if (i.fx) { const f=FIXED.find(q=>q.n===i.n&&q.y===-6); if (f) { i.y=f.y; i.h=f.h; i.c=f.c; delete i.mirror; if(f.float) i.float=1; if(f.mirrorEnd) i.mirrorEnd=1; } }
  swapItems(p,[['아이방 붙박이장',447,258,90],['벙커 침대 + 책상',709,214,270],['디지털 피아노',498,449,180],['이동식 카트',613,116,0],['학생 의자',675,170,90]],(p.base||p.id)==='tidy'?KID1_CLEAN:KID1_NOW);
  if ((p.v||1)<5) { const tidy=(p.base||p.id)==='tidy', pen=swapItems(p,[['ㄷ자 조리대',904,451.5,0]],FIXED.filter(i=>i.penin));
    for (const i of p.items) if (i.fx) { const f=FIXED.find(q=>q.n===i.n&&(q.k==='counter'||q.k==='upper')); if (f) for (const q of ['c','top','hood','rail']) if (f[q]) i[q]=f[q]; }
    swapItems(p,[['세탁·건조 타워 (추정)',1418,263,0]],tidy?UTIL_CLEAN:UTIL_NOW); if (pen) p.items.push(...rescaled(tidy?KITCHEN_PROPS.slice(1):KITCHEN_PROPS,p)); swapItems(p,[['모니터',880,514,0]],PENIN_PROPS); }
  if ((p.v||1)<6) { for (const i of p.items) if (i.fx) { const f=FIXED.find(q=>q.n===i.n&&q.real); if (f) { i.real=1; i.d=f.d; i.x=f.x*k; i.z=f.z*k; } }
    p.items.push(...rescaled([...FIXED.filter(i=>i.k==='bathwall'),...((p.base||p.id)==='tidy'?BATH_CLEAN:BATH_NOW)],p)); }
  if ((p.v||1)<7) { for (const i of p.items) if (i.n==='드레스룸 행거'&&Math.hypot(i.x/k-1583.5,i.z/k-384)<3) { i.x=1587*k; i.w=105; } else if (i.n==='드레스룸 장'&&i.fx) { i.k='dressbuilt'; i.n='드레스룸 화장대'; i.d=45; i.x+=3*k; } // 이날 거실·안방을 새로 배치해, 그 전에 고친 안은 '이전 배치'를 기준으로 삼음
    swapItems(p,[['행거 (추정)',1757,522,270]],WARD_REAL); p.items.push(...rescaled(SAFE_REAL,p)); if((p.base||p.id)==='now') p.base='prev'; }
  if ((p.v||1)<8) { if((p.base||p.id)!=='tidy'&&swapItems(p,[['검은 책가방',612,236,270],['베이지 백팩',700,337.5,0]],KID1_BAGS)) p.items.push(...rescaled(KID1_WALL,p)); p.items.push(...rescaled(OUT_NOW,p)); const f=i=>i.n!=='장난감 놀이집'||Math.hypot(i.x/k-1345,i.z/k-1164)>14; p.items=p.items.filter(f); if(p.hid) p.hid=p.hid.filter(f); } // 집 앞 물건을 옮길 수 있게 가구로 바꿈, 발코니에 잘못 넣은 놀이집은 뺌
  if ((p.v||1)<9) { for (const i of [...p.items,...(p.hid||[])]) { if(i.k==='oventower'){ i.n='유리문 수납장·전자레인지'; i.toys=1; } else if(i.k==='minifridge'){ i.k='graycab'; i.n='회색 수납장 (세탁망)'; } else if(i.k==='fridge'&&i.n==='냉장고'&&i.c==='#8f9498'){ i.c='#bfc2c4'; i.deco=1; } }
    p.items.push(...rescaled(FIXK,p)); swapItems(p,[['문에 건 앞치마·빨간 가방',1212,385,180]],[APRON]); // 주방 PC는 12월 27일에 거실로 옮김
    if(['now','p-kids'].includes(p.base||p.id)){ swapItems(p,[['모니터',860,452,125],['선풍기·간식·병',940,450,180]],PENIN_NOW); if(swapItems(p,[['흰색 수납 책상',904,517,0],['버섯 램프',940,517,0],['코너 선반',811,451,90]],DESK_NOW)) p.items.push(...rescaled(AROUND_NOW,p)); if(p.items.some(i=>i.n==='원목 식탁'&&i.r===0&&Math.hypot(i.x/k-985,i.z/k-665)<3)) p.items.push(...rescaled(TABLE_NOW,p)); } }
  if ((p.v||1)<10&&['now','p-kids'].includes(p.base||p.id)&&[['월넛 낮은 책장',1637,898],['월넛 책장',1687,754],['책 더미',1688,829]].every(([n,x,z])=>p.items.some(i=>i.n===n&&Math.hypot(i.x/k-x,i.z/k-z)<3))) p.items.push(...rescaled(MAIN_LAMP,p)); // 안방 책장 사이 조명
  const dry=i=>!(i.k==='dryrack'&&i.n==='빨래 건조대'&&!i.add); p.items=splitProps(p.items.filter(dry),uid); if(p.hid) p.hid=splitProps(p.hid.filter(dry),uid); // 13: 건조대를 빼고, 가구에 붙어 있던 소품을 따로 떼어 냄
  for (const i of p.items) if (i.n==='거울'&&Math.hypot(i.x/k-776,i.z/k-1176)<6) i.x=784*k;
  if(p.id==='e-now') p.base='prev'; // 맨 처음 버전에서 기본 배치를 직접 고친 안
  if(!p.base&&p.id==='now'&&/^현재 배치( \(12\/26 구조변경\))?$/.test(p.name)) p.name=PRESETS[0].name; if((p.base||p.id)==='prev') p.name=oldName(p.name);
  p.v=VER; return p;
}
plans=plans.map(migrate);
let sel = null, view = '3d', tab = 'move', zoneId = 'living', sug = null, swapping = null, cat = '거실', undoS = [], redoS = [], comparing = false, measuring = null, issues = [];
let shown = () => comparing ? (plans.find(p=>p.id==='now') || plans[0]) : plan();
const S = () => house.scale;

/* ───────── 집 기하 ───────── */
let wallRects = [], doorZones = [], wallsM = [];
const ext = t => t>=.2 ? .1 : .06; // 모서리를 메우는 길이
const inRoom = (px,pz) => HOUSE.rooms.find(r=>r.rects.some(([a,b,c,d])=>px>a&&px<c&&pz>b&&pz<d));
function calcHouse() {
  const s=S(); wallRects=[]; doorZones=[]; wallsM=[];
  for (const [x1,y1,x2,y2,t,ops] of HOUSE.walls) {
    const hz = y1===y2, mid=[(x1+x2)/2,(y1+y2)/2], len=hz?x2-x1:y2-y1, start=hz?x1:y1;
    // 바깥벽 판정: 벽을 따라 여러 점에서 양쪽에 방이 있는지 확인
    let A=0,B=0; for (let i=1;i<20;i++){ const u=start+len*i/20; if(hz?inRoom(u,y1-14):inRoom(x1-14,u))A++; if(hz?inRoom(u,y1+14):inRoom(x1+14,u))B++; }
    const out = A<4?-1:B<4?1:0;
    const w = {hz,fixed:(hz?y1:x1)*s,a:start*s,b:(start+len)*s,t,out,ops:ops.map(o=>{ const key=[x1,y1,x2,y2,o.a].join('_'); return {...o,key,shut:o.t==='door'&&!o.entry&&!!(house.doors?.[key]??o.shut),a:o.a*s,b:o.b*s}; }),px:[x1,y1,x2,y2]};
    wallsM.push(w);
    let p=w.a-ext(t); const push=(a,b)=>{ if(b-a>.01) wallRects.push(hz?{x0:a,x1:b,z0:w.fixed-t/2,z1:w.fixed+t/2}:{x0:w.fixed-t/2,x1:w.fixed+t/2,z0:a,z1:b}); };
    for (const o of w.ops) if (o.t==='door'||o.t==='slide'||o.t==='glass') { push(p,o.a); p=o.b;
      if (o.t==='door') { const L=o.b-o.a, f=w.fixed; doorZones.push(hz?{x0:o.a,x1:o.b,z0:o.dir>0?f:f-L,z1:o.dir>0?f+L:f}:{z0:o.a,z1:o.b,x0:o.dir>0?f:f-L,x1:o.dir>0?f+L:f}); } }
    push(p,w.b+ext(t));
  }
  for (const [a,b,c,d] of HOUSE.blocks) wallRects.push({x0:a*s,x1:c*s,z0:b*s,z1:d*s,block:1});
  for (const [a,b,c,d] of CORRIDOR.solids) wallRects.push({x0:a*s,x1:c*s,z0:b*s,z1:d*s});
}
const half = i => { const c=Math.abs(Math.cos(i.r*RAD)), n=Math.abs(Math.sin(i.r*RAD)); return [(i.w*c+i.d*n)/200,(i.w*n+i.d*c)/200]; };
const aabb = i => { const [a,b]=half(i); return {x0:i.x-a,x1:i.x+a,z0:i.z-b,z1:i.z+b}; };
const corners = i => { const c=Math.cos(i.r*RAD),n=Math.sin(i.r*RAD),w=i.w/200,d=i.d/200; return [[-w,-d],[w,-d],[w,d],[-w,d]].map(([x,z])=>[i.x+x*c+z*n,i.z-x*n+z*c]); };
const rectC = r => [[r.x0,r.z0],[r.x1,r.z0],[r.x1,r.z1],[r.x0,r.z1]];
function overlap(A,B,eps=.02) { // 분리축 검사: 겹친 깊이가 eps보다 크면 충돌
  for (const P of [A,B]) for (let i=0;i<2;i++) { const [a,b]=[P[i],P[i+1]], L=Math.hypot(b[0]-a[0],b[1]-a[1])||1, n=[(b[1]-a[1])/L,(a[0]-b[0])/L];
    const pr=Q=>{const v=Q.map(q=>q[0]*n[0]+q[1]*n[1]);return[Math.min(...v),Math.max(...v)]}, [a0,a1]=pr(A),[b0,b1]=pr(B); if (Math.min(a1,b1)-Math.max(a0,b0)<eps) return false; }
  return true;
}
const FLAT = ['rug','orug','hrug'], isFlat = i => FLAT.includes(i.k), SEAT=['chair','high','achair','task','kchair','bench','ottoman'], TABLE=['table','otable','desk','ktable','deskhutch','loft','dresserdesk'];
const NOHIT=['walllamp','apron','slippers','doorhook','prop']; // 벽·문에 붙거나 납작해서 겹침을 따지지 않음
const SOFT=['plant','tree']; // 잎·가지는 살짝 겹쳐도 되므로 줄기 주변만 검사
// 현관 밖: 복도 바닥이 없는 곳, 그리고 바닥 높이(집 안 0, 현관 -6, 복도 -5cm)
const offFloor = i => { const x=i.x/S(), z=i.z/S(); return x<402&&z<560&&!inRoom(x,z)&&!CORRIDOR.floors.some(([a,b,c,d])=>x>=a&&x<=c&&z>=b&&z<=d); };
const settle = i => { if(!i||i.fx||(i.y||0)>0||![0,-5,-6].includes(i.y||0)) return; const x=i.x/S(), z=i.z/S(), r=inRoom(x,z); i.y=r?(r.drop?-6:0):inCorridor(x,z)?-5:i.y||0; };
const yR = i => [(i.y||0),(i.y||0)+i.h];
function check(items) {
  const out=[], c=new Map(items.map(i=>[i,corners(SOFT.includes(i.k)?{...i,w:i.w*.45,d:i.d*.45}:i)]));
  items.forEach((i,n)=>{ if (isFlat(i)||NOHIT.includes(i.k)) return;
    if (!i.fx && (i.y||0)<200 && wallRects.some(r=>overlap(c.get(i),rectC(r),.035))) out.push({a:i,t:'벽과 겹침'});
    if (!i.fx && offFloor(i)) out.push({a:i,t:'집 밖 허공에 있음'});
    if ((i.y||0)<200) for (const z of doorZones) if (overlap(c.get(i),rectC(z),.04)) { out.push({a:i,t:'문 여닫는 자리에 걸림'}); break; }
    if (yR(i)[1]>house.height*100+1) out.push({a:i,t:`천장(${Math.round(house.height*100)}cm)보다 높음`});
    for (const j of items.slice(n+1)) { if (isFlat(j)||NOHIT.includes(j.k)||(i.fx&&j.fx)) continue; const [a0,a1]=yR(i),[b0,b1]=yR(j); if (Math.min(a1,b1)-Math.max(a0,b0)<2) continue;
      if ((SEAT.includes(i.k)&&TABLE.includes(j.k))||(SEAT.includes(j.k)&&TABLE.includes(i.k))) continue; // 의자는 책상 밑에 들어갈 수 있음
      if (overlap(c.get(i),c.get(j))) out.push({a:i,b:j,t:`'${j.n}'와(과) 겹침`}); }
  });
  return out;
}
// 상하좌우로 가장 가까운 벽·가구까지 거리
function clearance(it, items) {
  const me=aabb(it), res=[]; const obs=[...wallRects, ...(items||[]).filter(j=>j!==it&&!isFlat(j)&&Math.min(yR(it)[1],yR(j)[1])-Math.max(yR(it)[0],yR(j)[0])>2).map(aabb)];
  for (const [ax,s] of [['x',-1],['x',1],['z',-1],['z',1]]) { const o=ax==='x'?'z':'x', e=me[ax+(s<0?0:1)]; let best=1e9, n=-1;
    for (const [k,r] of obs.entries()) if (r[o+1]>me[o+0]+.02&&r[o+0]<me[o+1]-.02) { const g=s<0?e-r[ax+1]:r[ax+0]-e; if (g>-.05&&g<best) { best=Math.max(0,g); n=k; } }
    if (best<20) res.push({ax,s,g:best,e,n}); }
  return res;
}
function rescale(p, ns, hist) { // 집 크기를 바꿀 때 벽에 붙은 가구는 계속 벽에 붙어 있게 함
  if (Math.abs(p.scale-ns)<1e-9) return; const keep=house.scale; house.scale=p.scale; calcHouse(); const all=[...p.items,...(p.hid||[])], g=all.map(i=>clearance(i)); const k=ns/p.scale;
  house.scale=ns; calcHouse(); all.forEach((i,n)=>{ i.x*=k; i.z*=k; if(i.fx&&i.k!=='tv') i.w=Math.round(i.w*k*10)/10; for (const ax of ['x','z']) { const near=g[n].filter(q=>q.ax===ax&&q.g<.12).sort((a,b)=>a.g-b.g)[0]; if(!near) continue;
    const q=wallRects[near.n]; i[ax]=near.s<0?q[ax+1]+near.g+half(i)[ax==='x'?0:1]:q[ax+0]-near.g-half(i)[ax==='x'?0:1]; } }); p.scale=ns; house.scale=keep; calcHouse();
}

/* ───────── 3D 장면 ───────── */
let renderer;
try { renderer = new T.WebGLRenderer({ antialias:true, preserveDrawingBuffer:true }); } catch { $('#load').textContent='이 브라우저에서는 3D(WebGL)를 켤 수 없습니다. 크롬이나 엣지 최신 버전에서 열어 주세요.'; throw new Error('no webgl'); }
$('#load').remove(); const stage=$('#stage'); stage.prepend(renderer.domElement); const cv=renderer.domElement;
renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.shadowMap.enabled=true; renderer.shadowMap.type=T.PCFSoftShadowMap; renderer.toneMapping=T.NeutralToneMapping; renderer.toneMappingExposure=.88;
const scene=new T.Scene(); scene.background=new T.Color('#eef0f1');
scene.environment=new T.PMREMGenerator(renderer).fromScene(new T.RoomEnvironment(),.04).texture;
const sun=new T.DirectionalLight('#fff3e0',2.4), hemi=new T.HemisphereLight('#ffffff','#d9d2c6',.7); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); sun.shadow.bias=-.0004; sun.shadow.normalBias=.03; scene.add(sun,sun.target,hemi);
const lamps=new T.Group(), houseG=new T.Group(), planG=new T.Group(), itemsG=new T.Group(), helpG=new T.Group(); scene.add(lamps,houseG,planG,itemsG,helpG);
const persp=new T.PerspectiveCamera(42,1,.05,400), ortho=new T.OrthographicCamera(-1,1,1,-1,.1,60), walk=new T.PerspectiveCamera(68,1,.05,140);
ortho.up.set(0,0,-1); walk.rotation.order='YXZ';
const orb=new T.OrbitControls(persp,cv), pan2=new T.OrbitControls(ortho,cv);
orb.maxPolarAngle=1.5; orb.minDistance=1.5; orb.maxDistance=40; orb.enableDamping=true; orb.dampingFactor=.12;
pan2.enableRotate=false; pan2.screenSpacePanning=true; pan2.mouseButtons={LEFT:T.MOUSE.PAN,MIDDLE:T.MOUSE.DOLLY,RIGHT:T.MOUSE.PAN}; pan2.touches={ONE:T.TOUCH.PAN,TWO:T.TOUCH.DOLLY_PAN}; pan2.zoomToCursor=true;
let need=true; const draw=()=>{need=true}; window.__redraw=draw; orb.addEventListener('change',draw); pan2.addEventListener('change',draw);
const cam=()=>view==='2d'?ortho:view==='walk'?walk:VW.cam();
const clear=g=>{ g.traverse(o=>{ if(o.geometry&&![UB,UC,US].includes(o.geometry)) o.geometry.dispose(); }); g.clear(); };
let ceilG=new T.Group(), wallGs=[], box={}, cor=null, wallM=null, stoneG=null, blockG=null, blockP=null;

function buildHouse() {
  calcHouse(); clear(houseG); houseG.userData.lx=undefined; clear(planG); wallGs=[]; lamps.clear(); window.__ceil=house.height; const s=S(), H=house.height;
  const wm=wallM=new T.MeshStandardMaterial({color:house.wall,emissive:house.wall,emissiveIntensity:0,roughness:.95}), am=new T.MeshStandardMaterial({color:house.accent,roughness:.9}), white=mat('#f4f4f2',{roughness:.5});
  const glass=new T.MeshPhysicalMaterial({color:'#cfe3ea',transparent:true,opacity:.28,roughness:.05,metalness:0});
  const bx=(g,m,x0,x1,y0,y1,z0,z1,sh=true)=>{ const o=new T.Mesh(UB,m); o.scale.set(x1-x0,y1-y0,z1-z0); o.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2); o.castShadow=o.receiveShadow=sh; g.add(o); return o; };
  // 바닥
  const floors={wood:FLOORS[house.floor]||FLOORS.oak,tile:FLOORS.marble}; const fm={};
  for (const k of ['wood','tile','dark','deck','deckd','mat','batht']) { const f=k==='batht'?BATHFLOOR:k==='mat'?(house.floor==='oak'?FLOORS.mat:floors.wood):k==='deck'||k==='deckd'?FLOORS[k]:k==='dark'?{m:.6,draw:(x,q)=>{x.fillStyle='#a3a7aa';x.fillRect(0,0,q,q);x.strokeStyle='#8a8f92';x.lineWidth=4;x.strokeRect(0,0,q,q);x.strokeRect(0,0,q/2,q/2);x.strokeRect(q/2,q/2,q/2,q/2)}}:floors[k]; f.tex||=canvasTex(1024,f.draw); fm[k]=new T.MeshStandardMaterial({map:f.tex,roughness:k==='wood'?.55:.4}); fm[k].userData.m=f.m; }
  let X0=1e9,X1=-1e9,Z0=1e9,Z1=-1e9;
  for (const r of HOUSE.rooms) for (const [a,b,c,d] of r.rects) { const w=(c-a)*s,h=(d-b)*s, g=new T.PlaneGeometry(w,h), m=fm[r.floor], uv=g.attributes.uv, ps=g.attributes.position; for(let i=0;i<uv.count;i++) uv.setXY(i,(ps.getX(i)+(a+c)/2*s)/m.userData.m,(ps.getY(i)-(b+d)/2*s)/m.userData.m);
    const o=new T.Mesh(g,m); o.rotation.x=-Math.PI/2; o.position.set((a+c)/2*s,-(r.drop||0),(b+d)/2*s); o.receiveShadow=true; houseG.add(o); X0=Math.min(X0,a*s);X1=Math.max(X1,c*s);Z0=Math.min(Z0,b*s);Z1=Math.max(Z1,d*s); }
  box={X0,X1,Z0,Z1,cx:(X0+X1)/2,cz:(Z0+Z1)/2};
  // 벽
  const dark=new T.MeshBasicMaterial({color:'#2a2f33'}), lineM=new T.LineBasicMaterial({color:'#6b747a'}), winM=new T.MeshBasicMaterial({color:'#8fb4c4'});
  const rollM=new T.MeshStandardMaterial({color:'#cfd0d2',transparent:true,opacity:.86,roughness:1});
  for (const w of wallsM) {
    const full=new T.Group(), low=new T.Group(); const seg=(g,m,a,b,y0,y1,t=w.t,off=0)=>w.hz?bx(g,m,a,b,y0,y1,w.fixed+off-t/2,w.fixed+off+t/2):bx(g,m,w.fixed+off-t/2,w.fixed+off+t/2,y0,y1,a,b);
    let p=w.a-ext(w.t)+.001; const e=w.b+ext(w.t)-.001;
    const solid=(a,b)=>{ if(b-a<.005)return; seg(full,wm,a,b,0,H); seg(low,wm,a,b,0,.12); seg(planG,dark,a,b,2.6,2.61).castShadow=false; };
    for (const o of w.ops) { solid(p,o.a); p=o.b; const head=o.head||2.1, sill=o.t==='win'?o.sill:0, fr=.05; const inn=w.out? -w.out:1;
      if (o.t!=='glass') seg(full,wm,o.a,o.b,head,H);
      if (o.t==='win') { seg(full,wm,o.a,o.b,0,sill); seg(low,wm,o.a,o.b,0,.12); const n=o.panes||2; for(const g of [full]) { seg(g,white,o.a,o.b,sill,sill+fr,.12); seg(g,white,o.a,o.b,head-fr,head,.12); for(let i=0;i<=n;i++){ const x=clamp(o.a+(o.b-o.a)*i/n,o.a+fr/2,o.b-fr/2); seg(g,white,x-fr/2,x+fr/2,sill,head,.12);} seg(g,glass,o.a,o.b,sill,head,.02).castShadow=false;
          if(o.roller) o.roller.forEach((q,i)=>{ const n=o.roller.length,L=(o.b-o.a)/n,x0=o.a+L*i+.005,x1=x0+L-.01,y0=head-(head-sill)*q,z=inn*(w.t/2-.02); seg(g,rollM,x0,x1,y0,head,.004,z).castShadow=false; seg(g,white,x0,x1,y0-.02,y0+.005,.014,z); seg(g,white,x0,x1,head-.05,head+.01,.05,z); });
          if(o.blinds) o.blinds.forEach((q,i)=>{ const L=(o.b-o.a)/o.blinds.length,x0=o.a+L*i+.01,x1=x0+L-.02,y0=head-(head-sill)*q,z=inn*(w.t/2-.03); for(let y=y0+.03;y<head-.02;y+=.05){ const e=seg(g,white,x0,x1,y,y+.006,.045,z); e.rotation.x=.7; } seg(g,white,x0,x1,y0-.01,y0+.02,.05,z); });
          if(o.blind){ const y0=head-(head-sill)*o.blind; for(let y=y0;y<head-.02;y+=.05){ const q=seg(g,o.blindc?mat(o.blindc):white,o.a+.01,o.b-.01,y,y+.006,.045,inn*(w.t/2-.03)); q.rotation[w.hz?'x':'z']=.7; } } }
        seg(planG,winM,o.a,o.b,2.6,2.605,w.t*.5); }
      if(o.rail) for(let x=o.a;x<=o.b;x+=.12) seg(full,white,x-.01,x+.01,.1,1.1,.02,w.out*(w.t/2+.03));
      if (o.t==='win') {}
      else if (o.t==='panel') { seg(full,white,o.a,o.b,0,head,.05,.035); seg(low,white,o.a,o.b,0,.12); for(let i=1;i<3;i++){const x=o.a+(o.b-o.a)*i/3; seg(full,mat('#b9b5ac'),x-.004,x+.004,.02,head-.02,.052,.036);} seg(planG,winM,o.a,o.b,2.6,2.605,.04); }
      else if (o.t==='slide'||o.t==='glass') { seg(full,glass,o.a,(o.a+o.b)/2,0,head,.02); if(o.blind) for(let y=head*(1-o.blind)+.1;y<head-.02;y+=.05){ const q=seg(full,white,o.a,o.b,y,y+.006,.045,-(w.t/2+.03)); q.rotation.x=.7; } for(const x of[o.a+.02,(o.a+o.b)/2,o.b-.02]) seg(full,o.t==='glass'?metal():white,x-.02,x+.02,0,head,.05); seg(planG,winM,o.a,(o.a+o.b)/2,2.6,2.605,.04); }
      else if (o.entry) { // 현관문: 닫힌 상태, 안쪽에 도어락·우산걸이 (사진 기준)
        const n=-o.dir, dk=mat('#3b332e',{roughness:.8}), fr='#2e2825', z=n*w.t/2-n*.12, at=t=>z+n*t, L=o.b-o.a; const E=new T.Group(), PV=new T.Group(), HX=o.b-.03, HZ=w.fixed+z; PV.position.set(HX,0,HZ); PV.rotation.y=-Math.PI*.49; E.position.set(-HX,0,-HZ); PV.add(E); full.add(PV); seg(E,dk,o.a+.04,o.b-.04,-.05,head-.04,.05,z); for(const x of[o.a+.02,o.b-.02]) seg(full,mat(fr),x-.02,x+.02,-.06,head,.07,z); seg(full,mat(fr),o.a,o.b,head-.04,head,.07,z);
        seg(E,mat('#1b1c1e',{roughness:.3}),o.a+.08,o.a+.15,.95,1.15,.04,at(.045)); seg(E,metal(),o.b-.28,o.b-.08,1.93,1.99,.05,at(.05)); seg(E,metal(),o.b-.42,o.b-.1,2.02,2.035,.02,at(.06));
        const u=o.a+L*.6; seg(E,mat('#17181a'),u-.15,u+.15,1.32,1.42,.05,at(.05)); [['#c9a06a','#dcb9bd',.52],['#8fc31f','#4a6f9c',.54],['#7a5434','#8a6238',.62]].forEach(([a,b,l],i)=>{ const x=u-.1+i*.1; seg(E,mat(a),x-.008,x+.008,1.2,1.32,.016,at(.06)); const c=new T.Mesh(new T.CylinderGeometry(.03,.008,l,12),mat(b)); c.position.set(x,1.2-l/2,w.fixed+at(.065)); E.add(c); });
        const hp=o.b-.02, R=L-.04, pts=[]; for(let i=0;i<=16;i++){ const t=i/16*Math.PI/2; pts.push(new T.Vector3(hp-Math.cos(t)*R,2.6,w.fixed+o.dir*Math.sin(t)*R)); } pts.push(new T.Vector3(hp,2.6,w.fixed)); planG.add(new T.Line(new T.BufferGeometry().setFromPoints(pts),lineM)); seg(planG,mat('#3b332e'),o.a,o.b,2.6,2.605,.05); }
      else if(o.shut){ // 닫아 둔 문
        for(const x of[o.a+.02,o.b-.02]) seg(full,white,x-.02,x+.02,0,head,w.t+.02); const m=o.leaf?mat(o.leaf):white, st=mat('#8f9498',{metalness:.7,roughness:.4}), x=o.hinge==='a'?o.b-.1:o.a+.1; const L=[seg(full,m,o.a+.04,o.b-.04,.005,head-.01,.04),seg(full,st,x-.06,x+.06,.99,1.01,.12)]; for(const q of L) q.userData.door=o.key; seg(planG,winM,o.a,o.b,2.6,2.605,.05).material=mat('#b98a5e'); }
      else { // 여닫이문
        for(const x of[o.a+.02,o.b-.02]) seg(full,white,x-.02,x+.02,0,head,w.t+.02); const L=o.b-o.a-.04, hp=o.hinge==='a'?o.a+.02:o.b-.02, f=w.fixed+o.dir*w.t/2; const leaf=o.leaf?mat(o.leaf):white, n0=full.children.length;
        if(o.ang){ // 살짝 열어 둔 문 (경첩을 축으로 돌림, 안쪽 면은 +x)
          const G=new T.Group(), ln=mat('#d5d4cf'), st=mat('#8f9498',{metalness:.7,roughness:.4}), bb=(bw,bh,bd,x,y,z,m)=>{ const e=new T.Mesh(UB,m); e.scale.set(bw,bh,bd); e.position.set(x,y+bh/2,z); e.castShadow=e.receiveShadow=true; G.add(e); }; const e=o.hinge==='a'?1:-1, sn=Math.sin(o.ang*RAD), cs=Math.cos(o.ang*RAD), [vx,vz]=w.hz?[e*cs,o.dir*sn]:[o.dir*sn,e*cs]; G.position.set(w.hz?hp:f,0,w.hz?f:hp); G.rotation.y=Math.atan2(-vx,-vz); full.add(G); bb(.04,head-.015,L,0,.005,-L/2,leaf);
          for(const e of[-1,1]){ for(const z of[.13,L-.13]) bb(.004,head-.4,.008,e*.021,.2,-z,ln); for(const y of[.2,head-.2]) bb(.004,.008,L-.26,e*.021,y,-L/2,ln); bb(.02,.055,.055,e*.028,.97,-(L-.06),st); bb(.016,.018,.13,e*.055,.99,-(L-.11),st); } bb(.07,.02,.02,.05,head-.14,-(L-.12),st); }
        else { const q=w.hz?bx(full,leaf,hp-.02,hp+.02,.005,head-.01,Math.min(f,f+o.dir*L),Math.max(f,f+o.dir*L)):bx(full,leaf,Math.min(f,f+o.dir*L),Math.max(f,f+o.dir*L),.005,head-.01,hp-.02,hp+.02); }
        if(o.mold&&w.hz){ const ln=mat('#c9c7c1'),st=mat('#8f9498',{metalness:.7,roughness:.4}),gd=mat('#d9d3bd'), Z=q=>f+o.dir*q; for(const e of[-1,1]){ const x=hp+e*.021, v=(z,y0,y1)=>bx(full,ln,x-.002,x+.002,y0,y1,z-.004,z+.004,false), h=y=>bx(full,ln,x-.002,x+.002,y,y+.008,Math.min(Z(.13),Z(L-.13)),Math.max(Z(.13),Z(L-.13)),false); v(Z(.13),.2,head-.17); v(Z(L-.13),.2,head-.17); h(.2); h(head-.17); }
          for(const y of[.2,1.4,1.75]) bx(full,st,hp-.024,hp+.024,y,y+.1,Math.min(f,Z(.03)),Math.max(f,Z(.03)),false); for(const x of[o.a,o.b]) bx(full,gd,x-.014,x+.014,0,1,w.fixed-o.dir*(w.t/2+.03),w.fixed-o.dir*(w.t/2+.005),false); }
        const pts=[],sg=o.hinge==='a'?1:-1; for(let i=0;i<=16;i++){ const t=i/16*Math.PI/2,u=hp+sg*Math.cos(t)*L,v=w.fixed+o.dir*Math.sin(t)*L; pts.push(w.hz?new T.Vector3(u,2.6,v):new T.Vector3(v,2.6,u)); } pts.push(w.hz?new T.Vector3(hp,2.6,w.fixed):new T.Vector3(w.fixed,2.6,hp)); planG.add(new T.Line(new T.BufferGeometry().setFromPoints(pts),lineM)); full.children.slice(n0).forEach(q=>q.traverse(m=>{ m.userData.door=o.key; })); } }
    solid(p,e);
    for (const [px,side,a,b,col,top] of HOUSE.paint) { if(px.join()!==w.px.join()) continue; const tl=/^tile/.test(col), M=tl?mat('#ffffff',{map:tileTex(col==='tilegrid'),roughness:.35}):mat(col,{roughness:.92}), y1=top||H, off=side*(w.t/2+.003); let u=a*s; const put=(x0,x1,h0,h1)=>{ if(x1-x0>.005&&h1-h0>.005&&tl){ const g=new T.PlaneGeometry(x1-x0,h1-h0), v=g.attributes.uv; for(let i=0;i<4;i++) v.setXY(i,(x0-a*s+v.getX(i)*(x1-x0))/.6,(h0+v.getY(i)*(h1-h0))/.6); const o=new T.Mesh(g,M), c=(x0+x1)/2, f=w.fixed+side*(w.t/2+.004); o.position.set(w.hz?c:f,(h0+h1)/2,w.hz?f:c); o.rotation.y=w.hz?(side>0?0:Math.PI):side*Math.PI/2; o.receiveShadow=true; full.add(o); } else if(x1-x0>.005&&h1-h0>.005) seg(full,M,x0-.002,x1+.002,h0,h1,.004,off).castShadow=false; };
      for(const o of w.ops){ if(o.b<a*s||o.a>b*s) continue; put(u,o.a,0,y1); put(o.a,o.b,o.head||2.1,y1); if(o.t==='win') put(o.a,o.b,0,Math.min(o.sill,y1)); u=o.b; } put(u,b*s,0,y1); }
    for (const [px,side,a,b,ln] of HOUSE.trims) if(px.join()===w.px.join()) { const m=mat('#f3f0ea'); seg(full,m,a*s,b*s,H-.2,H-.03,.02,side*(w.t/2+.01)); seg(full,m,a*s,b*s+.02,H-.05,H-.01,.05,side*(w.t/2+.025)); for(const x of ln) seg(full,mat('#cfcbc3'),x*s-.003,x*s+.003,.02,H-.2,.003,side*(w.t/2+.0015)).castShadow=false; }
    houseG.add(full,low); wallGs.push({w,full,low});
  }
  for (const [a,b,c,d] of HOUSE.sills) bx(houseG,mat('#3a3d3c',{roughness:.35}),a*s,c*s,-.06,.006,b*s,d*s);
  houseG.add(blockG=new T.Group(),blockP=new T.Group(),stoneG=new T.Group());
  for (const [a,b,c,d] of HOUSE.blocks) { bx(blockG,wm,a*s,c*s,0,H,b*s,d*s); bx(planG,dark,a*s,c*s,2.6,2.61,b*s,d*s,false); }
  // TV 벽 마감 (사진의 베이지 석재 타일)
  { const x=1262*s-.07, z0=805*s, z1=1178*s; bx(stoneG,am,x-.024,x,0,H-.1,z0,z1); for(const y of[.6,1.2,1.8]) bx(stoneG,mat('#a3967f'),x-.0255,x-.024,y,y+.004,z0,z1,false); }
  // 천장·조명
  ceilG=new T.Group(); const cm=new T.MeshStandardMaterial({color:'#fbfaf7',roughness:1,side:T.DoubleSide});
  for (const r of HOUSE.rooms) for (const [a,b,c,d] of r.rects) bx(ceilG,cm,a*s,c*s,H,H+.02,b*s,d*s,false);
  { const a=500*s,b=1225*s,c=850*s,d=1150*s, m=mat('#f3efe7',{roughness:.9}); for(const[i,t,y]of[[0,.1,.05],[.1,.05,.08]]){ bx(ceilG,m,a+i,b-i,H-y,H,c+i,c+i+t,false);bx(ceilG,m,a+i,b-i,H-y,H,d-i-t,d-i,false);bx(ceilG,m,a+i,a+i+t,H-y,H,c+i,d-i,false);bx(ceilG,m,b-i-t,b-i,H-y,H,c+i,d-i,false);}
    const L=mat('#ffffff',{emissive:'#fff4e2',emissiveIntensity:.7}); for(const x of[930,1000,1070]) bx(ceilG,L,x*s-.28,x*s+.28,H-.1,H-.005,1000*s-.28,1000*s+.28,false); bx(ceilG,L,640*s-.35,640*s+.35,H-.1,H-.005,1000*s-.35,1000*s+.35,false); }
  { const m=mat('#f4f4f2'),v=mat('#c9ccce'); for(const [x,z] of [[1090,1140],[1440,1055]]){ bx(ceilG,m,x*s-.6,x*s+.6,H-.035,H,z*s-.23,z*s+.23,false); bx(ceilG,v,x*s-.52,x*s+.52,H-.04,H-.034,z*s+.1,z*s+.15,false); } }
  { // 현관 쪽 욕실: 매입등, 긴 등, 환풍기
    const L=mat('#ffffff',{emissive:'#ffffff',emissiveIntensity:.8}),w=mat('#f1f1ef'),X=345*s,o=new T.Mesh(new T.CylinderGeometry(.1,.1,.012,28),w),q=new T.Mesh(new T.CylinderGeometry(.08,.08,.016,28),L); o.position.set(X,H-.006,575*s); q.position.set(X,H-.008,575*s); ceilG.add(o,q);
    bx(ceilG,w,440*s,520*s,H-.012,H,512*s,528*s,false); bx(ceilG,L,443*s,517*s,H-.016,H-.01,515*s,525*s,false); bx(ceilG,w,330*s,362*s,H-.025,H,494*s,522*s,false); }
  { // 주방 매입등, 다용도실 천장등·환기장치·배관
    const L=mat('#ffffff',{emissive:'#ffffff',emissiveIntensity:.8}),f=mat('#e9e9e6'),w=mat('#f6f6f4'),g=mat('#c3c9cd',{roughness:.6});
    for(const [x,z,a,b] of [[880,335,.16,.6],[1000,285,.6,.16]]){ bx(ceilG,f,x*s-a-.03,x*s+a+.03,H-.012,H,z*s-b-.03,z*s+b+.03,false); bx(ceilG,L,x*s-a,x*s+a,H-.016,H-.01,z*s-b,z*s+b,false); }
    const cyl=(m,r,l,x,y,z,ax)=>{ const o=new T.Mesh(new T.CylinderGeometry(r,r,l,20),m); o.position.set(x,y,z); if(ax==='x')o.rotation.z=Math.PI/2; if(ax==='z')o.rotation.x=Math.PI/2; ceilG.add(o); };
    cyl(L,.15,.05,1245*s,H-.025,300*s); const X=1335*s,Z=285*s,z0=214*s,z1=398*s,x0=1184*s,x1=1463*s;
    const u=new T.Mesh(new T.RoundedBoxGeometry(.56,.32,.52,3,.07),w); u.position.set(X,H-.22,Z); ceilG.add(u); cyl(w,.19,.02,X,H-.385,Z); for(const a of[-1,1])for(const b of[-1,1]) cyl(w,.008,.2,X+a*.29,H-.1,Z+b*.2);
    for(const a of[-.15,.15]){ for(let q=Z-.26;q>z0;q-=.03) cyl(g,.082+(Math.round(q*100)%2)*.006,.022,X+a,H-.2,q,'z'); for(let q=Z+.26;q<Z+.5;q+=.03) cyl(g,.082,.022,X+a,H-.2,q,'z'); bx(ceilG,w,X+a-.1,X+a+.1,H-.25,H-.15,Z+.5,z1,false); }
    cyl(w,.07,1319*s-x0,(1319*s+x0)/2,H-.09,z0+.08,'x'); cyl(w,.07,H,1319*s,H/2,z0+.07); cyl(w,.02,z1-z0,x1-.03,2.02,(z0+z1)/2,'z'); cyl(w,.022,x1-x0-.3,(x1+x0+.3)/2,2.08,z1-.03,'x'); for(const a of[.05,.13]) cyl(w,.022,.75,x1-a,1.7,z1-.03); }
  houseG.add(ceilG);
  cor=makeCorridor(s,H); houseG.add(cor.base,cor.full,cor.low); planG.add(cor.plan);
  for (const [x,z,p] of [[985,665,9],[1000,1000,10],[620,1000,8],[590,280,8],[240,1000,8],[1490,900,8],[430,740,4],[1560,520,4],[200,430,5],[-350,220,7]]) { const l=new T.PointLight('#ffe8cd',p*.8,8,1.8); l.position.set(x*s,H-.35,z*s); lamps.add(l); }
  upL=new T.PointLight('#fff1dc',0,7,1.6); lamps.add(upL); // 상향등 스탠드 불빛
  const LP=(id,n,x,z,p)=>({id,n,x:x*s,z:z*s,p:p*.8}), AR=(name,...r)=>({name,rects:[r.map(v=>v*s)]});
  LX.build({walls:wallsM,H,box,rooms:HOUSE.rooms.map(r=>({name:r.name,rects:r.rects.map(q=>q.map(v=>v*s))})),areas:[AR('거실',785,815,1262,1188),AR('확장 거실',428,815,785,1188),AR('주방·식탁',785,203,1160,815),AR('안방',1262,690,1715,1102),AR('아이방 1',402,82,785,482),AR('아이방 2',57,815,428,1188)],
    lamps:[LP('living','거실',1000,1000,10),LP('play','확장 거실',620,1000,8),LP('dining','식탁',985,665,9),LP('kitchen','주방',960,340,7),LP('main','안방',1490,900,8),LP('kid1','아이방 1',590,280,8),LP('kid2','아이방 2',240,1000,8),LP('hall','복도',470,740,5),LP('dress','드레스룸',1560,560,5),LP('bath','욕실',430,575,5),LP('util','다용도실',1290,310,5)]});
  WP.build(); baseSun(); buildLabels(); applyLight(); draw();
}
function baseSun(){ const {X0,X1,Z0,Z1}=box; sun.position.set(box.cx+5,13,box.cz+9); sun.target.position.set(box.cx,0,box.cz); const c=sun.shadow.camera,q=Math.max(X1-X0,Z1-Z0)*.62; c.left=c.bottom=-q; c.right=c.top=q; c.near=1; c.far=40; c.updateProjectionMatrix(); }
let upL;
const outs={};
const bgC=scene.background;
function applyLight(){ scene.background=bgC; const lx=LX.apply(), n=lx?lx.night:false; if(view==='walk'&&!outs[n]){ outs[n]=makeOutside(n); outs[n].position.x=box.cx; outs[n].position.z=box.cz; scene.add(outs[n]); } for(const k in outs){ outs[k].visible=view==='walk'&&k===String(n); if(k==='false') outs[k].traverse(o=>{ if(o.isMesh){ o.userData.c0||=o.material.color.getHexString(); o.material.color.set('#'+o.userData.c0); if(lx) o.material.color.multiply(new T.Color(lx.tint)); } }); }
  if(houseG.userData.lx!==!!lx){ houseG.userData.lx=!!lx; for(const w of wallGs) for(const g of [w.full,w.low]) g.traverse(o=>{ if(o.isMesh){ o.userData.cs??=o.castShadow; o.castShadow=lx?false:o.userData.cs; } }); } // 햇빛 보기에서는 벽 그림자를 light.js가 맡음
  const air=view==='3d'; SKIN.showGround(air); if(air) SKIN.ground(scene,box);
  if(lx){ lamps.visible=false; if(air) scene.background=SKIN.back(stage.clientWidth/Math.max(1,stage.clientHeight),bgC.getHexString().match(/../g).map(h=>parseInt(h,16)),n?0:.6); draw(); return; } baseSun(); hemi.color.set('#ffffff'); sun.intensity=n?0.12:view==='walk'?1.1:view==='2d'?1:1.7; sun.castShadow=view!=='2d'; sun.color.set(n?'#8fa6d6':'#fff3e0'); hemi.intensity=n?.15:view==='walk'?1.3:.6; scene.environmentIntensity=n?.12:view==='walk'?.5:.42; lamps.visible=n; hemi.groundColor.set(view==='walk'?'#fbf6ee':'#d9d2c6'); if(air) scene.background=SKIN.back(stage.clientWidth/Math.max(1,stage.clientHeight)); else if(view==='2d') scene.background=SKIN.back(stage.clientWidth/Math.max(1,stage.clientHeight),SKIN.pale,.9); else bgC.set('#d5e4ec'); }

/* ───────── 가구 렌더 ───────── */
const shapeOf=i=>i.k==='photo'?'photo':i.parts&&!i.po?'ai':i.face===1?'face':'3d';
const meshes=new Map(), sig=i=>[i.k,i.w,i.d,i.h,i.c,i.k==='pendant'?i.y+'/'+house.height:'',i.cols,i.rows,i.v,i.k==='photo'||i.face===1?i.img:'',i.parts&&!i.po?JSON.stringify(i.parts):''].join();
function syncItems() {
  const list=shown().items, ids=new Set(list.map(i=>i.id));
  for (const [id,g] of meshes) if(!ids.has(id)){ itemsG.remove(g); clear(g); meshes.delete(id); }
  for (const i of list) { let g=meshes.get(i.id); const q=sig(i); if(!g||g.userData.q!==q){ if(g){itemsG.remove(g);clear(g);} g=buildModel(i); g.userData={id:i.id,q}; itemsG.add(g); meshes.set(i.id,g); }
    g.position.set(i.x,(i.y||0)/100+(isFlat(i)?.002+.003*(list.indexOf(i)%4):0),i.z); g.rotation.y=i.r*RAD; g.visible=!(view==='2d'&&(i.y||0)>=120&&i.id!==sel)&&!(view==='3d'&&(i.k==='cassette'||i.k==='ceillamp')&&i.id!==sel); }
  const u=view!=='2d'&&list.find(i=>i.k==='uplight'); if(upL){ upL.intensity=u?4.2:0; if(u) upL.position.set(u.x+Math.sin(u.r*RAD)*.35,Math.min(house.height-.45,((u.y||0)+u.h)/100+.12),u.z+Math.cos(u.r*RAD)*.35); }
  if(upL&&LX.on()) upL.intensity=0; drawHelp(); draw();
}
const selItem=()=>plan().items.find(i=>i.id===sel);
let dims=[];
function drawHelp() {
  clear(helpG); dims=[]; const lm=c=>new T.LineBasicMaterial({color:c,depthTest:false,transparent:true}); const line=(pts,c)=>{ const l=new T.Line(new T.BufferGeometry().setFromPoints(pts.map(p=>new T.Vector3(...p))),lm(c)); l.renderOrder=9; helpG.add(l); };
  const i=!comparing&&selItem(); if (i) { const bad=issues.some(q=>q.a===i||q.b===i), col=bad?'#d2382b':'#0d6b5e', y0=(i.y||0)/100+.01,y1=y0+i.h/100, c=corners(i);
    for(const y of[y0,y1]) line([...c,c[0]].map(p=>[p[0],y,p[1]]),col); for(const p of c) line([[p[0],y0,p[1]],[p[0],y1,p[1]]],col);
    const f=[(c[2][0]+c[3][0])/2,(c[2][1]+c[3][1])/2], r=i.r*RAD, y=y1+.01; line([[f[0]-Math.cos(r)*.1,y,f[1]+Math.sin(r)*.1],[f[0]+Math.sin(r)*.14,y,f[1]+Math.cos(r)*.14],[f[0]+Math.cos(r)*.1,y,f[1]-Math.sin(r)*.1]],col); // 앞 방향
    if(!isFlat(i)) for(const q of clearance(i,plan().items)) { if(q.g<.01) continue; const e=q.e+q.s*q.g, P=v=>q.ax==='x'?[v,y0+.02,i.z]:[i.x,y0+.02,v]; line([P(q.e),P(e)],q.g<.6?'#d2382b':'#0d6b5e'); dims.push({p:P((q.e+e)/2),t:Math.round(q.g*100)+'',bad:q.g<.6}); }
    dims.push({p:[i.x,y1+.06,i.z],t:`${i.w}×${i.d}×${i.h}`,bad}); }
  if (measuring?.length) { const m=measuring; for(const p of m){ const o=new T.Mesh(US,new T.MeshBasicMaterial({color:'#0d6b5e',depthTest:false})); o.scale.setScalar(.04); o.position.set(...p); o.renderOrder=9; helpG.add(o);} if(m.length===2){ line(m,'#0d6b5e'); dims.push({p:m[0].map((v,k)=>(v+m[1][k])/2),t:Math.round(Math.hypot(m[0][0]-m[1][0],m[0][2]-m[1][2])*100)+' cm'}); } }
}

/* ───────── 라벨 ───────── */
let roomL=[]; const lab=$('#labels'), V=new T.Vector3();
function buildLabels(){ const s=S(); roomL=HOUSE.rooms.filter(r=>r.name).map(r=>{ const m2=r.rects.reduce((a,[x,y,c,d])=>a+(c-x)*(d-y),0)*s*s, big=r.rects.reduce((a,b)=>(b[2]-b[0])*(b[3]-b[1])>(a[2]-a[0])*(a[3]-a[1])?b:a); const [lx,lz]=r.label||[(big[0]+big[2])/2,(big[1]+big[3])/2]; return {p:[lx*s,0,lz*s],t:`${r.name}\n${m2.toFixed(1)}㎡`,sub:m2}; }); roomL.push({p:[-355*s,0,250*s],t:'엘리베이터 앞',sub:9.5},{p:[-74*s,0,105*s],t:'엘리베이터',sub:8.5}); }
function drawLabels(){ const W=stage.clientWidth,H=stage.clientHeight,c=cam(),L=[]; const pxm=view==='2d'?W/((ortho.right-ortho.left)/ortho.zoom):0;
  if(view==='2d'){ if(opts.names&&pxm>62) for(const i of shown().items) if(i.w*i.d>2600&&!isFlat(i)&&(i.y||0)<120&&i.id!==sel) { const [a,b]=half(i); if(a*2*pxm>i.n.length*9) L.push({p:[i.x,0,i.z],t:i.n.replace(' (추정)',''),c:'it'}); }
    for(const r of roomL) if(!(opts.names&&pxm>62)||r.sub<9) { if(pxm>34||r.sub>9) L.push({...r}); } }
  else if(view==='3d'&&persp.position.y>7&&opts.names) for(const r of roomL) if(r.sub>8) L.push({p:[r.p[0],.05,r.p[2]],t:r.t.split('\n')[0]});
  for(const d of dims) L.push({...d,c:'dim'+(d.bad?' bad':'')});
  while(lab.children.length<L.length) lab.append(document.createElement('b')); while(lab.children.length>L.length) lab.lastChild.remove();
  L.forEach((l,n)=>{ const e=lab.children[n]; V.set(...l.p).project(c); const vis=V.z<1&&Math.abs(V.x)<1.1&&Math.abs(V.y)<1.1; e.style.display=vis?'':'none'; if(!vis)return; if(e.textContent!==l.t)e.textContent=l.t; e.className=l.c||''; e.style.transform=`translate(-50%,-50%) translate(${(V.x+1)/2*W}px,${(1-V.y)/2*H}px)`; }); }

/* ───────── 보기 전환 ───────── */
function fit() { const W=stage.clientWidth,H=stage.clientHeight,a=W/H; persp.aspect=walk.aspect=a; persp.updateProjectionMatrix(); walk.updateProjectionMatrix(); const w=box.X1-box.X0+1.2,h=box.Z1-box.Z0+1.2,v=Math.max(h,w/a)/2; ortho.top=v; ortho.bottom=-v; ortho.left=-v*a; ortho.right=v*a; ortho.updateProjectionMatrix(); renderer.setSize(W,H); if(view!=='walk') applyLight(); PH.refit(); draw(); }
function homeCam() { const a=stage.clientWidth/stage.clientHeight, k=clamp(1.74/a,1,3); orb.target.set(box.cx,0,box.cz+.1); persp.position.set(box.cx,12.6*k,box.cz+.1+9.2*k); orb.update(); VW.clear(); VW.fix(); ortho.position.set(box.cx,20,box.cz); pan2.target.set(box.cx,0,box.cz); ortho.zoom=1; ortho.updateProjectionMatrix(); pan2.update(); walk.position.set(850*S(),opts.eye,780*S()); walk.rotation.set(-.12,-2.65,0); PH.home(); }
const HINT={ '2d':'가구를 끌면 옮겨지고, 빈 곳을 끌면 화면이 이동합니다. 휠이나 두 손가락으로 확대', '3d':'빈 곳을 끌면 회전, 오른쪽 버튼이나 두 손가락으로 이동. 가구는 눌러서 선택한 뒤 끌기', 'walk':'끌어서 둘러보고 W A S D 또는 화살표로 걷기. 바닥을 두 번 누르면 그 자리로 이동' };
function setView(v){ view=v; document.body.dataset.v=v; $$('[data-view]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===v)); orb.enabled=v==='3d'; pan2.enabled=v==='2d'; planG.visible=v==='2d'; ceilG.visible=v==='walk'; $('#pad').hidden=$('#jump').hidden=v!=='walk'; $('#hint').textContent=measuring?'바닥에서 두 점을 차례로 누르세요':HINT[v]; if(v==='walk') walk.position.y=opts.eye; applyLight(); syncItems(); renderTray(); LX.panel(); VW.panel(); PH.refit(); }
function wallVis(){ const c=persp.position; if(cor){ cor.full.visible=view==='walk'; cor.low.visible=view!=='walk'&&!inHome(); cor.base.visible=!inHome(); for(const i of shown().items) if(i.x<box.X0-.05){ const g=meshes.get(i.id); if(g) g.visible=!inHome(); } } for(const {w,full,low} of wallGs){ let hide=false; if(view==='2d') hide=true; else if(view==='3d'){ if(opts.walls==='low') hide=true; else if(opts.walls==='auto'&&w.out){ const s=w.hz?c.z-w.fixed:c.x-w.fixed; hide=s*w.out>0; } if(opts.walls==='auto'&&VW.cuts(w)) hide=true; } full.visible=!hide; low.visible=hide; } }

/* ───────── 편집 ───────── */
const snapJ=()=>JSON.stringify([plan().items,plan().hid||[]]), putJ=(p,j)=>{ [p.items,p.hid]=JSON.parse(j); };
function pushUndo(j=snapJ()){ undoS.push([curId,j]); if(undoS.length>80)undoS.shift(); redoS=[]; }
// 처음부터 들어 있는 배치안은 바꾸지 않는다. 고치면 복사본('… (수정)')을 만들어 거기에 저장
const isPre=id=>PRESETS.some(p=>p.id===id);
const forkName=n=>{ for(let i=1;;i++){ const q=`${n} (수정${i>1?' '+i:''})`; if(!plans.some(p=>p.name===q)) return q; } };
function fork(){ const p=plan(), u=undoS.at(-1); if(!isPre(p.id)||u?.[0]!==p.id||u[1]===snapJ()) return; const c={...p,id:'u'+uid(),base:p.id,name:forkName(p.name)}; putJ(p,u[1]); plans.push(c); u[0]=c.id; redoS=[]; if(sug?.plan===p.id) sug.plan=c.id; curId=c.id; renderPlans(); setTimeout(()=>toast(`'${c.name}'에 저장합니다. 기존 배치는 그대로 있습니다`)); }
const freshPre=(id,scale)=>{ const f=fromPreset(PRESETS.find(p=>p.id===id)); rescale(f,scale); return f; };
// 이전 버전에서 덮어쓴 배치안: 고친 내용은 복사본으로 옮기고 원래 배치를 되살림
function splitPre(p){ if(!isPre(p.id)||!p.updated) return null; const b=p.base||p.id, f=freshPre(b,p.scale), left=[...f.items]; const same=p.name===f.name&&p.items.length===left.length&&p.items.every(i=>{ const n=left.findIndex(q=>q.n===i.n&&q.r===i.r&&Math.hypot(q.x-i.x,q.z-i.z)<.04&&['w','d','h'].every(k=>Math.abs(q[k]-i[k])<2)&&q.c===i.c&&!q.lock===!i.lock); return n>=0&&left.splice(n,1); });
  return same?null:{...p,id:'e-'+p.id,base:b,name:p.name===f.name?p.name+' (수정)':p.name}; }
function restorePre(){ const add=[]; plans=plans.map(p=>{ if(!isPre(p.id)) return p; const e=splitPre(p); if(e){ const o=plans.find(q=>q.id===e.id); if(!o) add.push(e); else if(o.updated<e.updated) Object.assign(o,e); if(curId===p.id) curId=e.id; } return freshPre(p.id,S()); }); plans.push(...add); if(!opts.pv){ opts.pv=1; if(!plans.some(p=>p.id==='prev')) plans.splice(plans.findIndex(p=>p.id==='now')+1,0,freshPre('prev',S())); } }
function commit(){ fork(); plan().updated=Date.now(); save(); refresh(); }
function refresh(){ issues=check(plan().items); syncItems(); if(LX.on()) applyLight(); renderSide(); renderTray(); renderInsp(); $('#undo').disabled=!undoS.length; $('#redo').disabled=!redoS.length; $('#badge').textContent=issues.length||''; }
function step(from,to){ const e=from.pop(); if(!e)return; const p=plans.find(p=>p.id===e[0]); if(!p) return step(from,to); curId=e[0]; to.push([curId,snapJ()]); putJ(p,e[1]); if(!selItem())sel=null; renderPlans(); commit(); }
// 가구를 옮기면 위에 놓인 소품도 따라감. 소품만 따로 옮길 때는 소품을 눌러 고름
const carryOf=i=>{ if(opts.kids===false||!i) return ()=>{}; const a0=i.r,h0=i.h, K=kidsOf(i,plan().items).map(c=>({c,x:c.x-i.x,z:c.z-i.z,r:c.r,y:c.y})); return ()=>{ const a=(i.r-a0)*RAD; for(const q of K){ q.c.x=i.x+q.x*Math.cos(a)+q.z*Math.sin(a); q.c.z=i.z-q.x*Math.sin(a)+q.z*Math.cos(a); q.c.r=((q.r+i.r-a0)%360+360)%360; q.c.y=Math.max(1,q.y+i.h-h0); } }; };
function edit(fn){ const i=selItem(); if(!i)return; pushUndo(); const go=carryOf(i); fn(i); settle(i); go(); commit(); }
function select(id){ sel=id; $('#insp').classList.remove('more'); if(id&&innerWidth<=900) $('#side').classList.remove('open'); syncItems(); renderInsp(); renderSide(); }
function snapTo(i,items){ if(!opts.snap)return; const th=.09,[hx,hz]=half(i); const obs=[...wallRects,...items.filter(j=>j!==i&&!isFlat(j)&&!isFlat(i)&&Math.min(yR(i)[1],yR(j)[1])-Math.max(yR(i)[0],yR(j)[0])>2).map(aabb)];
  const go=(ax,o,h,ho)=>{ let best=th,v=null; for(const r of obs){ if(r[o+1]<i[o]-ho-.15||r[o+0]>i[o]+ho+.15) continue; for(const [t] of [[r[ax+1]+h+.002],[r[ax+0]-h-.002]]){ const q=Math.abs(i[ax]-t); if(q<best){best=q;v=t;} } } if(v!==null) i[ax]=v; else i[ax]=Math.round(i[ax]*50)/50; };
  if(!(i.r%90)) { go('x','z',hx,hz); go('z','x',hz,hx); } }
function addItem(k){ const [kind,n,w,d,h,c,o]=k; pushUndo(); const p=view==='walk'?new T.Vector3(walk.position.x-Math.sin(walk.rotation.y)*2,0,walk.position.z-Math.cos(walk.rotation.y)*2):centerPoint();
  const it={id:uid(),k:kind,n,x:p.x,z:p.z,r:0,w,d,h,c,add:1,...o}; // 빈자리 찾기
  const its=plan().items; const x=it.x,z=it.z,room=inRoom(x/S(),z/S()); const ok=findSpot(it,its,room,x,z);
  its.push(it); sel=it.id; $('#side').classList.remove('open'); commit(); toast(ok?`${n} 추가됨. 끌어서 옮기세요`:`${n} 추가됨. 빈자리가 없어 가운데에 두었습니다`); }
const ray=new T.Raycaster(), ground=new T.Plane(new T.Vector3(0,1,0),0);
function setRay(e){ const r=cv.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam()); }
function onPlane(y=0){ ground.constant=-y; return ray.ray.intersectPlane(ground,new T.Vector3()); }
function centerPoint(){ ray.setFromCamera(new T.Vector2(0,0),cam()); const p=onPlane(); return p&&inRoom(p.x/S(),p.z/S())?p:new T.Vector3(1000*S(),0,900*S()); }
function pick(e){ setRay(e); const hits=ray.intersectObjects(itemsG.children.filter(g=>g.visible),true); const get=h=>{let o=h.object; while(o&&!o.userData.id)o=o.parent; return o&&{id:o.userData.id,y:h.point.y,d:h.distance};}; const L=hits.map(get).filter(Boolean); return L.find(h=>!isFlat(shown().items.find(i=>i.id===h.id)))||L[0]; }

// 문을 누르면 열고 닫음 (3D와 걸어보기)
function pickDoor(max=1e9){ if(view==='2d') return null; const h=ray.intersectObjects(wallGs.filter(w=>w.full.visible).map(w=>w.full),true)[0]; return h&&h.distance<max&&h.distance<(view==='walk'?4.5:99)?h.object.userData.door||null:null; }
function toggleDoor(k){ const o=wallsM.flatMap(w=>w.ops).find(o=>o.key===k); if(!o) return; house.doors={...house.doors,[k]:o.shut?0:1}; house.updated=Date.now(); buildHouse(); setView(view); save(true); refresh(); toast(o.shut?'문을 열었습니다':'문을 닫았습니다'); }
let drag=null, down=null, look=null; const ptrs=new Set();
cv.addEventListener('pointerdown',e=>{ if(inHome()) return; ptrs.add(e.pointerId); if(ptrs.size>1){ if(drag){ const i=selItem(); if(i){i.x=drag.ox;i.z=drag.oz;drag.carry();} drag=null; syncItems(); orb.enabled=view==='3d'; pan2.enabled=view==='2d'; } down=null; return; }
  if(e.button)return; down={x:e.clientX,y:e.clientY,t:Date.now()}; if(measuring||comparing){ if(view==='walk') look=down; return; }
  const h=pick(e); down.hit=h; const it=h&&plan().items.find(i=>i.id===h.id);
  if(it&&!it.lock&&(e.pointerType==='mouse'||view==='2d'||sel===it.id)&&!swapping&&view!=='walk'){ const p=onPlane(h.y); drag={it,y:h.y,dx:it.x-p.x,dz:it.z-p.z,ox:it.x,oz:it.z,j:snapJ(),moved:false,carry:carryOf(it)}; orb.enabled=pan2.enabled=false; cv.setPointerCapture(e.pointerId); }
  else if(view==='walk'){ look={x:e.clientX,y:e.clientY}; cv.setPointerCapture(e.pointerId); } },true);
cv.addEventListener('pointermove',e=>{ if(drag){ if(!drag.moved&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<4)return; if(!drag.moved){drag.moved=true; sel=drag.it.id;} setRay(e); const p=onPlane(drag.y); if(!p)return; const i=drag.it; i.x=clamp(p.x+drag.dx,-600*S(),box.X1); i.z=clamp(p.z+drag.dz,-260*S(),box.Z1); if(!e.shiftKey)snapTo(i,plan().items); settle(i); drag.carry(); issues=check(plan().items); syncItems(); }
  else if(look){ const k=e.pointerType==='mouse'?.0032:.0055; walk.rotation.y+=(e.clientX-look.x)*k; walk.rotation.x=clamp(walk.rotation.x+(e.clientY-look.y)*k,-1.2,1.2); look.x=e.clientX; look.y=e.clientY; draw(); }
  else if(e.pointerType==='mouse'&&!e.buttons) cv.style.cursor=measuring?'crosshair':pick(e)?'grab':''; });
const ptUp=e=>{ const h=pick(e), i=h&&shown().items.find(i=>i.id===h.id); if(i&&!isFlat(i)) return {i}; const p=onPlane(); return p&&p.x>box.X0&&p.x<box.X1&&p.z>box.Z0&&p.z<box.Z1?{p}:null; };
const up=e=>{ ptrs.delete(e.pointerId); const tap=down&&e.type==='pointerup'&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<6; look=null;
  if(drag){ const d=drag; drag=null; orb.enabled=view==='3d'; pan2.enabled=view==='2d'; if(d.moved){ pushUndo(d.j); commit(); down=null; return; } }
  if(tap){ if(measuring){ setRay(e); const p=onPlane(); if(p){ if(measuring.length===2)measuring=[]; measuring.push([p.x,.02,p.z]); drawHelp(); draw(); } }
    else if(comparing) toast('비교 화면입니다. 편집하려면 비교를 끄세요');
    else { const now=Date.now(); if(view==='walk'&&now-(up.t||0)<350){ setRay(e); const p=onPlane(); if(p&&(inRoom(p.x/S(),p.z/S())||inCorridor(p.x/S(),p.z/S()))&&p.distanceTo(walk.position)<9){ walk.position.x=p.x; walk.position.z=p.z; draw(); } } if(view==='3d'&&!swapping&&now-(up.t||0)<350){ up.t=0; down=null; const q=ptUp(e); if(q) q.i?VW.goItem(q.i):VW.goPoint(q.p); VW.panel(); return; } up.t=now; const dk=!swapping&&(setRay(e),pickDoor(down.hit?.d)); if(swapping) doSwap(down.hit?.id); else if(WP.active()) WP.tap(ray,onPlane()); else if(dk) toggleDoor(dk); else select(down.hit?.id||null); } } down=null; };
cv.addEventListener('pointerup',up); cv.addEventListener('pointercancel',up);

const keys=new Set();
addEventListener('keydown',e=>{ if(inHome()||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return; const m=e.ctrlKey||e.metaKey, c=e.code;
  if(m&&c==='KeyZ'){ e.preventDefault(); e.shiftKey?step(redoS,undoS):step(undoS,redoS); return; } if(m&&c==='KeyY'){ e.preventDefault(); step(redoS,undoS); return; } if(m&&c==='KeyD'&&sel){ e.preventDefault(); act.dup(); return; } if(m)return;
  if(c==='Escape'){ swapping=null; if(measuring)toggleMeasure(); select(null); $('#pop').hidden=true; return; }
  if(view==='walk'&&/^(Key[WASDQE]|Arrow)/.test(c)){ keys.add(c); e.preventDefault(); draw(); return; }
  if(!sel||comparing)return; if(c==='KeyR') act[e.shiftKey?'rotL':'rot'](); else if(c==='Delete'||c==='Backspace') act.del(); else if(c.startsWith('Arrow')&&!selItem().lock){ e.preventDefault(); const s=e.shiftKey?.1:.01; const [x,z]=PH.dir((c==='ArrowRight')-(c==='ArrowLeft'),(c==='ArrowDown')-(c==='ArrowUp')); edit(i=>{ i.x+=x*s; i.z+=z*s; }); } });
addEventListener('keyup',e=>keys.delete(e.code)); addEventListener('blur',()=>keys.clear());
$$('#pad button').forEach(b=>{ b.addEventListener('pointerdown',e=>{ e.preventDefault(); keys.add(b.dataset.k); draw(); }); for(const t of['pointerup','pointerleave','pointercancel']) b.addEventListener(t,()=>keys.delete(b.dataset.k)); b.addEventListener('contextmenu',e=>e.preventDefault()); });
function moveWalk(dt){ if(view!=='walk'||!keys.size)return; const K=(...a)=>a.some(k=>keys.has(k)); const f=(K('KeyW','ArrowUp')?1:0)-(K('KeyS','ArrowDown')?1:0), r=(K('KeyD')?1:0)-(K('KeyA')?1:0), t=(K('ArrowLeft','KeyQ')?1:0)-(K('ArrowRight','KeyE')?1:0); walk.rotation.y+=t*dt*1.8; const a=walk.rotation.y,v=1.9*dt; const nx=(-Math.sin(a)*f+Math.cos(a)*r)*v, nz=(-Math.cos(a)*f-Math.sin(a)*r)*v, R=.18, P=walk.position;
  const out=(x,z)=>inCorridor(x/S(),z/S())||inRoom(x/S(),z/S()), ok=(x,z)=>inRoom(x/S(),z/S())?!wallRects.some(q=>x>q.x0-R&&x<q.x1+R&&z>q.z0-R&&z<q.z1+R):[[-R,-R],[R,-R],[R,R],[-R,R]].every(([a,b])=>out(x+a,z+b))&&inCorridor(x/S(),z/S()); if(ok(P.x+nx,P.z)||!ok(P.x,P.z))P.x+=nx; if(ok(P.x,P.z+nz)||!ok(P.x,P.z))P.z+=nz; draw(); }

const JUMP={living:['거실',[930,930,2.2]],play:['확장 거실',[640,900,2.6]],kitchen:['주방',[985,560,0]],kid1:['아이방 1',[600,430,.2]],kid2:['아이방 2',[340,870,2.5]],main:['안방',[1450,800,3.6]],dress:['드레스룸',[1590,640,.35]],ward:['옷방',[1690,560,2.6]],safe:['대피실',[1590,335,.5]],foyer:['현관',[170,730,0]],out:['현관 밖',CORRIDOR.spots.out],lift:['엘리베이터 앞',CORRIDOR.spots.lift],car:['엘리베이터 안',CORRIDOR.spots.car]};
$('#jump').innerHTML='<option value="">이동할 곳…</option>'+Object.entries(JUMP).map(([k,[n]])=>`<option value="${k}">${n}</option>`).join('');
$('#jump').addEventListener('change',e=>{ const q=JUMP[e.target.value]; e.target.value=''; e.target.blur(); if(!q)return; const [x,z,a]=q[1]; walk.position.set(x*S(),opts.eye,z*S()); walk.rotation.set(-.12,a,0); draw(); });
function findSpot(it,items,room,x,z,far=3.8,zn=null,kids=[],carry=()=>{}){ const me=[it,...kids], hit=()=>{ carry(); return check([...me,...items]).some(q=>me.includes(q.a)||me.includes(q.b)); }, r0=it.r; for(let r=0;r<far;r+=.2) for(const rot of [r0,(r0+90)%360]) for(let a=0;a<16;a++){ it.r=rot; it.x=x+Math.cos(a*.393)*r; it.z=z+Math.sin(a*.393)*r; if(inRoom(it.x/S(),it.z/S())===room&&(!zn||inZone(zn,it,S()))&&!hit()) return true; if(!r)break; } it.x=x; it.z=z; it.r=r0; carry(); return false; }
function doSwap(id){ const a=plan().items.find(i=>i.id===swapping), b=plan().items.find(i=>i.id===id); swapping=null; $('#hint').textContent=HINT[view]; if(!a||!b||a===b) return toast('자리 바꾸기를 취소했습니다'); if(b.lock) return toast('고정된 가구와는 바꿀 수 없습니다'); pushUndo();
  const back=i=>[i.x-Math.sin(i.r*RAD)*i.d/200,i.z-Math.cos(i.r*RAD)*i.d/200,i.r], A=back(a),B=back(b), put=(i,[x,z,r])=>{ i.r=r; i.x=x+Math.sin(r*RAD)*i.d/200; i.z=z+Math.cos(r*RAD)*i.d/200; }; put(a,B); put(b,A); commit(); toast(`${a.n}와(과) ${b.n}의 자리를 바꿨습니다`); }
const zone=()=>ZONES.find(z=>z.id===zoneId);
function focusZone(){ const q=zone(), r=zoneRect({r:q.view||q.r,t:q.t},S()), x=(r.x0+r.x1)/2,z=(r.z0+r.z1)/2,w=r.x1-r.x0+.9,h=r.z1-r.z0+.9; if(view==='walk') setView('2d'); ortho.position.set(x,20,z); pan2.target.set(x,0,z); ortho.zoom=Math.min((ortho.right-ortho.left)/w,(ortho.top-ortho.bottom)/h); ortho.updateProjectionMatrix(); pan2.update(); const a=persp.aspect, D=Math.max(h*1.25,w/a)*1.35+1.4; orb.target.set(x,.3,z); const low=h<3.2; persp.position.set(x,D*(low?1.05:.86),z+D*(low?.16:.55)); /* 좁은 방은 벽에 가리지 않게 위에서 봄 */ orb.update(); VW.clear(); VW.fix(); PH.zone(r); draw(); }
function mini(list){ const z=zone(), s=S(), r=zoneRect(z,s), sh=c=>/^#[0-9a-f]{6}$/i.test(c)?c:'#ccc'; const its=[...plan().items.filter(i=>inZone(z,i,s)&&!list.some(q=>q.id===i.id)&&(i.y||0)<120),...list].sort((a,b)=>(a.y||0)+a.h-(b.y||0)-b.h);
  const op=wallsM.flatMap(w=>w.ops.map(o=>w.hz?[o.a,w.fixed,o.b,w.fixed,o.t]:[w.fixed,o.a,w.fixed,o.b,o.t])).filter(l=>l[0]>r.x0-.3&&l[2]<r.x1+.3&&l[1]>r.z0-.3&&l[3]<r.z1+.3);
  return `<svg viewBox="${r.x0-.15} ${r.z0-.15} ${r.x1-r.x0+.3} ${r.z1-r.z0+.3}"><rect x="${r.x0}" y="${r.z0}" width="${r.x1-r.x0}" height="${r.z1-r.z0}" fill="#fff" stroke="#2a2f33" stroke-width=".07"/>${op.map(l=>`<line x1="${l[0]}" y1="${l[1]}" x2="${l[2]}" y2="${l[3]}" stroke="${l[4]==='win'||l[4]==='slide'?'#7fb0c4':'#e5b97c'}" stroke-width=".13"/>`).join('')}${its.map(i=>`<g transform="translate(${i.x} ${i.z}) rotate(${-i.r})"><rect x="${-i.w/200}" y="${-i.d/200}" width="${i.w/100}" height="${i.d/100}" rx=".04" fill="${sh(i.c)}" stroke="#59626a" stroke-width=".025"/>${/bed|loft|bunk/.test(i.k)?`<rect x="${-i.w/250}" y="${-i.d/200+.12}" width="${i.w/125}" height=".32" rx=".06" fill="#fff"/>`:''}</g>`).join('')}</svg>`; }
async function runSuggest(){ const z=zone(), id=curId, items=clone(plan().items), jitems=JSON.stringify(items); sug={busy:1,z:z.id,plan:id}; renderSide(1); const windows=wallsM.flatMap(w=>w.ops.filter(o=>o.t==='win'||o.t==='slide').map(o=>({...(w.hz?{x0:o.a,x1:o.b,z0:w.fixed-w.t/2,z1:w.fixed+w.t/2}:{x0:w.fixed-w.t/2,x1:w.fixed+w.t/2,z0:o.a,z1:o.b}),sill:o.sill||0,slide:o.t==='slide'})));
  const mine=sug, res=await suggest(z,items,{s:S(),walls:wallRects,doors:doorZones,windows},p=>{ const b=$('#sprog'); if(b&&sug===mine) b.value=p; }); if(sug!==mine) return; sug={z:z.id,plan:id,base:jitems,...res,list:res.list.map(f=>({...f,items:f.items.filter(i=>items.some(q=>q.id===i.id))})),on:-1}; renderSide(1); }
function applySuggest(n){ if(!sug||sug.plan!==curId) return; const its=JSON.parse(sug.base), f=sug.list[n]; pushUndo(); if(f) for(const q of f.items){ const i=its.find(i=>i.id===q.id); i.x=q.x; i.z=q.z; i.r=q.r; } plan().items=its; sug.on=n; sug.last=JSON.stringify(its); sel=null; $('#side').classList.toggle('open',false); commit(); toast(n<0?'원래 배치로 돌렸습니다':`추천 ${n+1}을 적용했습니다. 이어서 직접 옮겨도 됩니다`); }
/* ───────── 숨겨 두고 다시 배치 ─────────
   숨긴 가구는 plan().hid에 원래 자리 그대로 보관한다. 책상 위 모니터처럼 얹힌 물건은 받치는 가구를 따라간다 */
const midOf=z=>(z.mid||[(z.r[0]+z.r[2])/2,(z.r[1]+z.r[3])/2]).map(v=>v*S());
const sits=(c,p)=>{ if(c===p||!(c.y>0)||p.y>0||(p.k!=='loft'&&Math.abs(c.y-p.h)>6)||(p.k==='loft'&&c.y>p.h+6)) return false; const b=boxOf(p); return c.x>b.x0&&c.x<b.x1&&c.z>b.z0&&c.z<b.z1; };
const hidden=()=>plan().hid||[], hidTop=()=>hidden().filter(c=>!hidden().some(p=>sits(c,p))), kidsOf=(p,list)=>list.filter(c=>!c.lock&&sits(c,p));
function stash(list){ const set=new Set(list), p=plan(); if(opts.kids!==false) for(const i of list) kidsOf(i,p.items).forEach(c=>set.add(c)); pushUndo(); p.items=p.items.filter(i=>!set.has(i)); p.hid=[...hidden(),...set]; sel=null; commit(); return set.size; }
function clearRoom(all){ endCompare(); const z=zone(), L=plan().items.filter(i=>!i.lock&&!i.fx&&!(i.y>0)&&(all||inZone(z,i,S()))); if(!L.length) return toast(all?'숨길 가구가 없습니다':`${z.name}에 숨길 가구가 없습니다`);
  const n=stash(L); if(all) homeCam(); else focusZone(); $('#side').classList.remove('open'); draw(); setTimeout(()=>toast(`가구 ${n}개를 숨겼습니다. 목록에서 눌러 하나씩 꺼내세요. 기존 배치는 그대로 있습니다`)); }
function putBack(list){ endCompare(); if(!list.length) return; pushUndo(); const p=plan(), set=new Set(list); list.forEach(i=>kidsOf(i,hidden()).forEach(c=>set.add(c))); p.hid=hidden().filter(i=>!set.has(i)); p.items.push(...set); sel=list.length===1?list[0].id:null; commit(); toast(list.length===1?`${list[0].n}: 원래 자리에 놓았습니다`:`가구 ${set.size}개를 원래 자리에 놓았습니다`); }
function takeOut(id){ const i=hidden().find(q=>q.id===id); if(!i) return; if(i.y>0) return putBack([i]); endCompare(); pushUndo(); const p=plan(), z=zone(), kids=kidsOf(i,hidden()), at=kids.map(c=>({x:c.x-i.x,z:c.z-i.z,r:c.r-i.r})), r0=i.r, carry=()=>{ const a=(i.r-r0)*RAD; kids.forEach((c,n)=>{ const q=at[n]; c.x=i.x+q.x*Math.cos(a)+q.z*Math.sin(a); c.z=i.z-q.x*Math.sin(a)+q.z*Math.cos(a); c.r=(q.r+i.r+360)%360; }); }; p.hid=hidden().filter(q=>q!==i&&!kids.includes(q));
  const [x,y]=midOf(z), r=zoneRect(z,S()), ok=findSpot(i,p.items.filter(q=>q.x>r.x0-1.5&&q.x<r.x1+1.5&&q.z>r.z0-1.5&&q.z<r.z1+1.5),inRoom(x/S(),y/S()),x,y,4.6,z,kids,carry);
  settle(i); p.items.push(i,...kids); sel=i.id; if(view==='walk') focusZone(); commit(); toast(ok?`${i.n}: ${z.name}에 꺼냈습니다. 끌어서 옮기세요`:`${z.name}에 빈자리가 없어 가운데에 두었습니다`); }
function hidGroups(){ const top=hidTop(), out=[]; for(const z of [zone(),...ZONES.filter(z=>z!==zone())]){ const L=top.filter(i=>inZone(z,i,S())); if(L.length) out.push([z,L]); } const rest=top.filter(i=>!ZONES.some(z=>inZone(z,i,S()))); if(rest.length) out.push([null,rest]); return out; }
const plus=i=>{ const n=kidsOf(i,hidden()).length; return n?` 외 ${n}개`:''; };
function hidHTML(){ const n=hidden().length, here=hidTop().filter(i=>inZone(zone(),i,S())); return `<h3>비우고 다시 배치</h3><div class="row"><button id="hzone">이 방 비우기</button><button id="hall">집 전체 비우기</button></div>${n?`<p class="note">숨긴 가구 ${n}개. 이름을 누르면 ${esc(zone().name)} 빈자리에 나옵니다.</p><div class="row">${here.length?'<button id="bzone">이 방 모두 원래대로</button>':''}<button id="ball">전부 원래대로</button></div>${hidGroups().map(([z,L])=>`<h4>${z?esc(z.name):'기타'}에 있던 가구</h4>${L.map(i=>`<div class="hrow"><button class="item txt" data-out="${i.id}"><span>${esc(i.n)}${plus(i)}<small>${i.w} × ${i.d} × ${i.h} cm</small></span></button><button data-back="${i.id}" aria-label="${esc(i.n)} 원래 자리에 놓기">원래 자리</button></div>`).join('')}`).join('')}`:'<p class="note">가구를 지우지 않고 잠시 숨깁니다. 붙박이, 벽·천장 물건, 고정한 가구는 그대로 둡니다.</p>'}`; }
function renderTray(){ const E=$('#tray'), on=hidden().length&&!comparing&&view!=='walk'; E.hidden=!on; if(!on){ E.innerHTML=''; return; } const left=E.querySelector('.chips')?.scrollLeft||0; E.innerHTML=`<select id="tzone" aria-label="가구를 꺼낼 방">${ZONES.map(q=>`<option value="${q.id}" ${q.id===zoneId?'selected':''}>${q.name}</option>`).join('')}</select><div class="chips">${hidGroups().flatMap(g=>g[1]).map(i=>`<button data-out="${i.id}">${esc(i.n)}${plus(i)}</button>`).join('')}</div>`; E.querySelector('.chips').scrollLeft=left; }
$('#tray').addEventListener('click',e=>{ const b=e.target.closest('[data-out]'); if(b) takeOut(b.dataset.out); });
$('#tray').addEventListener('change',e=>{ zoneId=e.target.value; sug=null; focusZone(); renderSide(1); renderTray(); });
const act={ hide:()=>{ const i=selItem(); if(!i)return; if(i.lock) return toast('고정된 가구입니다. 고정을 먼저 푸세요'); stash([i]); toast(`${i.n}: 숨겼습니다. 배치 탭에서 다시 꺼낼 수 있습니다`); }, swap:()=>{ const i=selItem(); if(!i)return; if(i.lock) return toast('고정을 먼저 푸세요'); swapping=i.id; $('#hint').textContent='자리를 맞바꿀 다른 가구를 누르세요'; toast('자리를 맞바꿀 다른 가구를 누르세요'); },
  nudge:b=>edit(i=>{ if(!i.lock){ const [x,z]=PH.dir(+b.dataset.x,+b.dataset.z); i.x+=x*.05; i.z+=z*.05; } }), rot:()=>edit(i=>{ if(!i.lock) i.r=(i.r+90)%360; }), rotL:()=>edit(i=>{ if(!i.lock) i.r=(i.r+345)%360; }), dup:()=>{ const i=selItem(); if(!i)return; pushUndo(); const n={...clone(i),id:uid(),x:i.x+.3,z:i.z+.3,lock:0,add:1}; plan().items.push(n); sel=n.id; commit(); }, del:()=>{ const i=selItem(); if(!i)return; if(i.lock){toast('고정된 가구입니다. 고정을 먼저 푸세요');return;} pushUndo(); plan().items=plan().items.filter(q=>q!==i); sel=null; commit(); toast('삭제했습니다. 되돌리기로 복구할 수 있습니다'); }, lock:()=>edit(i=>{i.lock=i.lock?0:1}), more:()=>$('#insp').classList.toggle('more'), close:()=>select(null) };

/* ───────── 패널 ───────── */
const thumbs={}; let tr;
function thumb(k,key,side){ if(thumbs[key])return thumbs[key]; tr||=(()=>{ const r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true}); r.setSize(156,138); r.toneMapping=T.NeutralToneMapping; const s=new T.Scene(); s.add(new T.HemisphereLight('#fff','#bbb',1.9)); const l=new T.DirectionalLight('#fff',1.6); l.position.set(2,4,3); s.add(l); return {r,s,c:new T.PerspectiveCamera(28,156/138,.1,60)}; })();
  const [kind,n,w,d,h,c,o]=k, g=buildModel({k:kind,n,w,d,h,c,...o,y:0}); if(kind==='pendant') g.children.at(-1).visible=false; tr.s.add(g); const R=Math.hypot(w,d,h)/200, q=R/Math.sin(14*RAD)*(key==='s1'||key==='s2'?1.04:.92); side?tr.c.position.set(q*.86,h/200+q*.34,q*.38):tr.c.position.set(q*.5,h/200+q*.42,q*.76); tr.c.lookAt(0,h/200,0); tr.r.render(tr.s,tr.c); thumbs[key]=tr.r.domElement.toDataURL(); tr.s.remove(g); return thumbs[key]; }
const num=(id,l,v,o='')=>`<label>${l}<input id="${id}" type="number" inputmode="decimal" value="${v}" ${o}></label>`;
let sideKey='';
/* ───────── 화면 아래 방 카드 (휴대폰) ───────── */
let rcKey='', rct;
function renderCard(){ const z=zone(); if(!z) return; const n=plan().items.filter(i=>inZone(z,i,S())).length; $('#rcgo b').textContent=z.name; $('#rcgo small').textContent=`가구 ${n}개`; $('#rcsug').hidden=!!z.manual; const k=[curId,zoneId,n,''].join(); if(k===rcKey||innerWidth>900) return; clearTimeout(rct);
  rct=setTimeout(()=>{ if(view!=='3d'||drag||sel||inHome()) return; rcKey=k; const u=SKIN.photo(()=>zoneView(z)); $('#rcgo img').src=u||'data:,'; },500); }
const openTab=t=>{ tab=t; $('#side').classList.add('open'); renderSide(1); };
$('#rcgo').addEventListener('click',()=>openTab('move')); $('#rcsug').addEventListener('click',()=>{ openTab('move'); if(!sug||(!sug.busy&&!sug.list)) runSuggest(); });
function renderSide(force){ renderCard(); PH.tab(tab); $$('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===tab)); const P=$('#panel'); if(tab==='add'&&sideKey===cat+search&&!force)return; if(tab==='set'&&sideKey==='set'&&!force)return; const top=P.scrollTop, same=sideKey.split(':')[0]===tab;
  if(tab==='move'){ sideKey='move:'; const z=zone(), its=plan().items.filter(i=>inZone(z,i,S())), mv=its.filter(i=>!i.lock); if(sug&&(sug.z!==zoneId||sug.plan!==curId||(!sug.busy&&JSON.stringify(plan().items)!==(sug.last||sug.base)))) sug=null;
    P.innerHTML=`<label style="margin-top:0">배치를 바꿀 방<select id="zone">${ZONES.map(q=>`<option value="${q.id}" ${q.id===zoneId?'selected':''}>${q.name}</option>`).join('')}</select></label><div class="row"><button id="zgo">이 방 크게 보기</button><button id="sendlk">${NATIVE?'배치 보내기':'배치 링크 보내기'}</button></div>${plans.some(p=>p.id===plan().base)?`<div class="row"><button id="gobase">기존 배치로 돌아가기</button></div><p class="note">'${esc(plans.find(p=>p.id===plan().base).name)}'로 바꿔 보여 줍니다. 지금 배치는 '${esc(plan().name)}'에 남아 있습니다.</p>`:''}
    ${hidHTML()}
    <h3>자동 배치 추천</h3>${z.manual?'<p class="note">이 공간은 붙박이와 동선 때문에 자동 추천 없이 직접 옮기기만 됩니다.</p>':sug?.busy?'<p class="note">배치를 계산하고 있습니다…</p><progress id="sprog" max="1" value="0"></progress>':`<button id="sgo" class="${sug?'':'main'}" style="width:100%">${sug?'다른 추천 보기':'추천 배치 만들기'}</button>${sug?(sug.list.length?`<div class="cards">${sug.list.map((f,n)=>`<button class="card" data-sug="${n}" aria-pressed="${sug.on===n}">${mini(f.items)}추천 ${n+1}<small>다닐 수 있는 바닥 ${f.area.toFixed(1)}㎡</small></button>`).join('')}</div><p class="note">바꾸기 전에는 ${sug.now.toFixed(1)}㎡입니다.</p><button data-sug="-1" ${sug.on<0?'disabled':''}>원래 배치로</button>`:`<p class="note">${sug.groups?'지금 가구를 모두 넣을 수 있는 다른 배치를 찾지 못했습니다. 가구를 줄이거나 다른 방으로 보내고 다시 해보세요.':'이 방에 옮길 가구가 없습니다.'}</p>`):'<p class="note">문 열림, 창문, 통로를 지키면서 이 방 가구를 다시 놓아 봅니다. 고정한 가구는 움직이지 않습니다.</p>'}`}
    <h3>이 방 가구 ${mv.length}개</h3><p class="note">눌러서 선택한 뒤 화면에서 끌어 옮기세요.</p>${mv.map(i=>`<button class="item txt" data-sel="${i.id}" aria-pressed="${i.id===sel}"><span>${esc(i.n)}<small>${i.w} × ${i.d} × ${i.h} cm</small></span></button>`).join('')}${its.length>mv.length?`<p class="note">고정된 가구 ${its.length-mv.length}개는 목록 탭에서 볼 수 있습니다.</p>`:''}`; }
  else if(tab==='add'){ sideKey=cat+search; const L=search?Object.entries(CATALOG).flatMap(([c,a])=>a.map((k,n)=>[c,n,k])).filter(x=>x[2][1].includes(search)):CATALOG[cat].map((k,n)=>[cat,n,k]);
    P.innerHTML=`<div class="shoprow"><button id="shop" class="main">링크·사진으로 넣기</button><button id="shopcam" class="cam">${SKIN.icon('cam')}사진 찍기</button></div><input id="q" type="search" placeholder="가구 이름 찾기" value="${esc(search)}" aria-label="가구 이름 찾기"><label>종류<select id="cat">${Object.keys(CATALOG).map(c=>`<option ${c===cat?'selected':''}>${c}</option>`).join('')}</select></label><div style="margin-top:10px">${L.map(([c,n,k])=>`<button class="item" data-add="${c}|${n}"><img alt="" src="${thumb(k,c+n)}"><span>${esc(k[1])}<small>${k[2]} × ${k[3]} × ${k[4]} cm</small></span></button>`).join('')||'<p class="note">찾는 가구가 없습니다. 벽·기타의 직접 입력을 쓰세요.</p>'}</div><p class="note">넣은 뒤 오른쪽 창에서 실제 제품 치수로 바꿀 수 있습니다.</p>`; return; }
  else if(tab==='list'){ sideKey='list:'; const its=plan().items, nw=its.filter(i=>i.add), sum=nw.reduce((a,i)=>a+(+i.p||0),0); const row=i=>`<button class="item txt" data-sel="${i.id}" aria-pressed="${i.id===sel}"><span>${esc(i.n)}<small>${i.w} × ${i.d} × ${i.h} cm${i.p?' · '+(+i.p).toLocaleString()+'원':''}</small></span><i>${i.lock?'고정':''}</i></button>`;
    P.innerHTML=`${hidden().length?`<p class="note">숨긴 가구 ${hidden().length}개는 이 목록과 비용에서 빠져 있습니다. 배치 탭에서 꺼낼 수 있습니다.</p>`:''}<h2>새로 넣은 가구 ${nw.length}개</h2>${nw.map(row).join('')||'<p class="note">아직 없습니다.</p>'}${nw.length?`<p class="note">예상 비용 ${sum.toLocaleString()}원 (가구마다 가격을 적으면 더해집니다)</p><button id="copy-list">구매 목록 복사</button>`:''}<h3>기존 가구 ${its.length-nw.length}개</h3>${its.filter(i=>!i.add).map(row).join('')}`; }
  else if(tab==='check'){ sideKey='check:'; P.innerHTML=`<h2>${issues.length?`확인할 곳 ${issues.length}건`:'겹치거나 걸리는 곳이 없습니다'}</h2>${issues.map(q=>`<button class="item txt" data-sel="${q.a.id}"><span>${esc(q.a.n)}<small class="bad">${esc(q.t)}</small></span></button>`).join('')}<h3>검사 항목</h3><p class="note">가구끼리·벽과의 겹침, 문이 열리는 자리, 천장 높이를 자동으로 봅니다. 의자가 책상 밑에 들어가는 것은 겹침으로 세지 않습니다.</p><p class="note">가구를 선택하면 사방 여유 거리(cm)가 표시되고, 지나다니기 좁은 60cm 미만은 빨간색입니다.</p>`; }
  else if(tab==='wall'){ sideKey='wall:'; const l=P.querySelector('.wpp')?.scrollLeft||0; P.innerHTML=WP.html(esc); P.querySelector('.wpp').scrollLeft=l; }
  else { sideKey='set'; const clr=Math.round((S()*834-.13-.6)*100); P.innerHTML=`<h2>실측 보정</h2><p class="note">도면에 치수가 없어 문과 욕조 크기로 추정했습니다. 거실 붙박이장 문에서 TV 벽까지 줄자로 재서 넣으면 집 전체가 맞춰집니다.</p>${num('cal','붙박이장 문 ~ TV 벽 (cm)',clr,'min="450" max="950"')}<div class="row"><button id="cal-go" class="main">집 크기 맞추기</button></div>${num('ceil','천장 높이 (cm)',Math.round(house.height*100),'min="200" max="320"')}
    <h3>마감</h3><label>바닥<select id="floor">${Object.entries(FLOORS).filter(([k])=>!['deck','deckd','mat'].includes(k)).map(([k,f])=>`<option value="${k}" ${k===house.floor?'selected':''}>${f.name}</option>`).join('')}</select></label><label>TV 벽 석재 색<input id="accc" type="color" value="${house.accent}"></label><div class="row"><button id="gowall">도배·벽 색 바꾸기</button></div>
    <h3>화면</h3><label>3D 벽 표시<select id="walls">${[['auto','앞쪽 벽 자동 숨김'],['full','모두 표시'],['low','바닥 선만']].map(([k,n])=>`<option value="${k}" ${opts.walls===k?'selected':''}>${n}</option>`).join('')}</select></label><label>걸어보기 눈높이<select id="eye">${[[1.6,'어른 (160cm)'],[1.25,'초등학생 (125cm)'],[1,'유아 (100cm)']].map(([k,n])=>`<option value="${k}" ${+opts.eye===k?'selected':''}>${n}</option>`).join('')}</select></label>
    <div class="row"><button id="golx">햇빛·밤 조명 보기</button></div><p class="note">3D나 걸어보기에서 문을 누르면 열고 닫을 수 있습니다.</p><label class="chk"><input id="snap" type="checkbox" ${opts.snap?'checked':''}>벽·가구에 자석처럼 붙이기</label><label class="chk"><input id="names" type="checkbox" ${opts.names?'checked':''}>이름 표시</label><div class="row"><button id="home">화면 처음 위치</button><button id="shot">화면 저장</button></div>
    ${appHTML()}<h3>백업</h3><div class="row"><button id="exp">파일로 저장</button><button id="imp">파일 불러오기</button></div><input id="impf" type="file" accept=".json,application/json" hidden><p class="note" id="syncnote">${syncText}</p><h3>앱 정보</h3><p class="note">우리집 3D 버전 ${APP_VER} (${APP_DAY})</p>`; }
  P.scrollTop=same?top:0; }
const APP_VER='1.6', APP_DAY='2027년 1월 1일'; // 설치 앱 AndroidManifest.xml 의 versionName 과 같아야 함
$('#ver').textContent=`우리집 3D 버전 ${APP_VER}`;
let search='', syncText='배치안은 이 기기에 자동 저장됩니다.';
function renderInsp(){ const i=!comparing&&selItem(), E=$('#insp'); if(!i){ if(!E.hidden){E.hidden=true; fit(); VW.panel();} return; } const was=E.hidden; E.hidden=false; VW.panel(); const my=issues.filter(q=>q.a===i||q.b===i); const L=i.lock?'disabled':'';
  E.innerHTML=`<div class="row" style="margin-top:0;align-items:center;flex-wrap:nowrap"><h2 style="flex:1;margin:0">${esc(i.n)}</h2><button data-act="close" style="flex:0">닫기</button></div>${my.map(q=>`<p class="warn">${esc(q.a===i?q.t:`'${q.a.n}'와(과) 겹침`)}</p>`).join('')}
  <div class="row"><button data-act="rot" ${L} title="R">회전</button><button data-act="dup">복제</button><button data-act="lock" aria-pressed="${!!i.lock}">고정</button><button data-act="hide">숨기기</button><button data-act="del" class="del">삭제</button><button data-act="swap" ${L}>자리 바꾸기</button><button data-act="more" class="mob-only">치수·색</button></div>${i.lock?'':`<div class="nudge">${[[-1,0,'←','왼쪽'],[1,0,'→','오른쪽'],[0,-1,'↑','위'],[0,1,'↓','아래']].map(([x,z,t,n])=>`<button data-act="nudge" data-x="${x}" data-z="${z}" aria-label="${n}으로 5cm">${t}</button>`).join('')}<small class="note" style="grid-column:span 2;margin:auto">5cm씩 이동</small></div>`}${!i.lock&&kidsOf(i,plan().items).length?`<label class="chk"><input id="f-kids" type="checkbox" ${opts.kids===false?'':'checked'}>위에 놓인 소품 ${kidsOf(i,plan().items).length}개도 함께 옮기기</label>`:''}<label class="more-only">다른 방으로 보내기<select id="f-room" ${L}><option value="">방 선택</option>${ZONES.map(z=>`<option value="${z.id}">${z.name}</option>`).join('')}</select></label>
  <div class="more-only"><div class="grid3">${num('f-w','가로',i.w,'min="1" max="600"')}${num('f-d','깊이',i.d,'min="1" max="600"')}${num('f-h','높이',i.h,'min="1" max="300"')}</div><div class="grid3">${num('f-r','각도 (°)',i.r,`step="15" ${L}`)}${num('f-y','바닥에서',i.y||0,'min="0" max="280"')}<label>색<input id="f-c" type="color" value="${i.c}"></label></div><label>이름<input id="f-n" value="${esc(i.n)}" maxlength="40"></label>${num('f-p','가격 (원)',i.p||'','min="0" step="1000"')}<label>메모·제품 링크<input id="f-m" value="${esc(i.m||'')}" maxlength="300"></label>${Shop.link(i.m)?`<p class="note"><a href="${esc(Shop.link(i.m))}" target="_blank" rel="noopener noreferrer">제품 페이지 열기</a></p>`:''}${i.img?`<img class="pic" alt="제품 사진" src="${esc(i.img)}">`:''}${i.img||i.parts?`<label>모양<select id="f-look">${[i.parts&&['ai','AI가 만든 모양'],i.face&&['face','앞면에 사진 입히기'],['3d','비슷한 3D 모양'],i.img&&!i.face&&['photo','사진판으로 세우기']].filter(Boolean).map(([v,t])=>`<option value="${v}" ${v===shapeOf(i)?'selected':''}>${t}</option>`).join('')}</select></label>`:''}<label class="chk"><input id="f-add" type="checkbox" ${i.add?'checked':''}>새로 살 가구</label>${i.est?'<p class="note">사진이 없어 도면만 보고 추정한 가구입니다.</p>':''}</div>`; if(was) fit(); }
$('#insp').addEventListener('click',e=>{ const a=e.target.closest('[data-act]'); if(a) act[a.dataset.act](a); });
$('#insp').addEventListener('change',e=>{ const k=e.target.id.slice(2), v=e.target.value; if(k==='kids'){ opts.kids=e.target.checked; return save(); }
  if(k==='room'){ const z=ZONES.find(z=>z.id===v); if(!z)return; let ok; edit(i=>{ const [x,y]=midOf(z); ok=findSpot(i,plan().items.filter(q=>q!==i),inRoom(x/S(),y/S()),x,y,2.6); }); zoneId=v; focusZone(); renderSide(1); toast(ok?`${z.name}(으)로 옮겼습니다`:`${z.name}에 빈자리가 없어 가운데에 두었습니다`); return; } edit(i=>{ const back=()=>{}; if(k==='add') i.add=e.target.checked?1:0; else if(k==='look'){ if(v==='photo'){ if(i.k!=='photo') i.k3=i.k; i.k='photo'; } else if(i.k==='photo') i.k=KINDS.has(i.k3)&&i.k3!=='photo'?i.k3:'box'; if(i.face) i.face=v==='face'?1:2; if(i.parts) v==='ai'?delete i.po:i.po=1; } else if(k==='n') i.n=v.trim()||i.n; else if(k==='m') i.m=v; else if(k==='c') i.c=v; else if(k==='p') i.p=Math.max(0,+v||0); else if(k==='r') i.r=((+v||0)%360+360)%360; else if(k==='y') i.y=clamp(+v||0,0,280); else { const n=clamp(+v||i[k],1,k==='h'?300:600); if(k==='d'&&!i.lock){ const q=(n-i.d)/200, near=clearance({...i}).some(c=>c.g<.08); if(near){ i.x+=Math.sin(i.r*RAD)*q; i.z+=Math.cos(i.r*RAD)*q; } } i[k]=n; } }); });
const openWall=()=>{ if(view==='2d') setView('3d'); if(sel) select(null); openTab('wall'); draw(); };
$('#wpbtn').addEventListener('click',()=>{ if(!WP.active()) return openWall(); $('#side').classList.remove('open'); if(innerWidth>900) openTab('move'); draw(); });
$('#panel').addEventListener('click',async e=>{ const b=e.target.closest('button'); if(!b)return; if(b.id==='gowall') return openWall(); if(tab==='wall'&&WP.click(b)) return; if(b.dataset.add){ const [c,n]=b.dataset.add.split('|'); endCompare(); addItem(CATALOG[c][n]); } else if(b.dataset.sug!==undefined){ endCompare(); applySuggest(+b.dataset.sug); } else if(b.id==='sgo'){ endCompare(); runSuggest(); } else if(b.id==='zgo'){ focusZone(); $('#side').classList.remove('open'); } else if(b.dataset.sel){ endCompare(); select(b.dataset.sel); const i=selItem(); if(i&&view==='3d'){ const d=persp.position.clone().sub(orb.target); orb.target.set(i.x,0,i.z); persp.position.copy(orb.target).add(d.setLength(Math.min(d.length(),9))); orb.update(); PH.free3(); } }
  else if(b.id==='copy-list') copy(plan().items.filter(i=>i.add).map(i=>[i.n,`${i.w}x${i.d}x${i.h}cm`,i.p?i.p+'원':'',i.m||''].join('\t')).join('\n'),'구매 목록을 복사했습니다');
  else if(b.id==='hzone') clearRoom(); else if(b.id==='hall') clearRoom(1); else if(b.id==='ball') putBack(hidTop()); else if(b.id==='bzone') putBack(hidTop().filter(i=>inZone(zone(),i,S()))); else if(b.dataset.out) takeOut(b.dataset.out); else if(b.dataset.back) putBack(hidden().filter(i=>i.id===b.dataset.back));
  else if(b.id==='sendlk') sendLink(); else if(b.id==='golx'){ $('#side').classList.remove('open'); LX.show(); } else if(b.id==='shop') openShop(); else if(b.id==='shopcam'){ openShop(); $('#s-cam').click(); }
  else if(b.id==='gobase'){ go(plan().base); renderSide(1); toast('기존 배치로 돌아왔습니다'); }
  else if(b.id==='cal-go'){ const v=+$('#cal').value; if(!(v>=450&&v<=950)) return toast('450~950cm 사이로 넣어 주세요'); const ns=(v/100+.73)/834; for(const p of plans){ rescale(p,ns); if(!isPre(p.id)) p.updated=Date.now(); } house.scale=ns; house.updated=Date.now(); undoS=[]; redoS=[]; buildHouse(); fit(); homeCam(); save(true); refresh(); renderSide(1); toast('집 크기를 실측값에 맞췄습니다'); }
  else if(b.id==='home'){ homeCam(); draw(); } else if(b.id==='shot'){ render(); cv.toBlob(x=>saveFile(`우리집 ${plan().name}.png`,x)); } else if(b.id==='exp') saveFile('우리집 배치안.json',new Blob([JSON.stringify({app:KEY,house,plans,cur:curId})],{type:'application/json'})); else if(b.id==='imp') $('#impf').click(); else if(b.id==='inst') installApp(); });
$('#panel').addEventListener('input',e=>{ WP.input(e.target); if(e.target.id==='q'){ search=e.target.value.trim(); const p=e.target.selectionStart; renderSide(1); const q=$('#q'); q.focus(); q.setSelectionRange(p,p); } });
$('#panel').addEventListener('change',e=>{ const t=e.target,v=t.value; WP.change(t); const H=()=>{ house.updated=Date.now(); buildHouse(); setView(view); save(true); refresh(); }; switch(t.id){ case 'zone': zoneId=v; sug=null; focusZone(); renderSide(1); renderTray(); break; case 'cat': cat=v; search=''; renderSide(1); break; case 'ceil': house.height=clamp(+v/100||2.4,2,3.2); H(); break; case 'floor': house.floor=v; H(); break; case 'accc': house.accent=v; H(); break; case 'walls': opts.walls=v; save(); draw(); break; case 'eye': opts.eye=+v; walk.position.y=+v; save(); draw(); break; case 'snap': opts.snap=t.checked; save(); break; case 'names': opts.names=t.checked; save(); draw(); break;
  case 'impf': t.files[0]?.text().then(x=>{ if(takeOne(x)) return; const o=JSON.parse(x); if(o.app!==KEY||!Array.isArray(o.plans)||!o.plans.length||!o.plans.every(p=>typeof p.id==='string'&&!p.id.includes('/')&&Array.isArray(p.items)&&[...p.items,...(p.hid||[])].every(i=>['x','z','r','w','d','h'].every(k=>Number.isFinite(i[k]))&&/^#[0-9a-f]{6}$/i.test(i.c)))) throw 0; o.plans.forEach(p=>{ p.updated=Date.now(); okParts(p); }); house={...defaultHouse(),...o.house,...lookOf(o.house),updated:Date.now()}; plans=o.plans.map(migrate); curId=plans.some(p=>p.id===o.cur)?o.cur:plans[0].id; sel=null; undoS=[]; redoS=[]; buildHouse(); restorePre(); setView(view); renderPlans(); save(true,true); refresh(); toast('배치안을 불러왔습니다'); }).catch(()=>toast('이 프로그램에서 저장한 파일이 아닙니다')); } });

/* ───────── 배치안 ───────── */
function renderPlans(){ $('#plan-select').innerHTML=plans.map(p=>`<option value="${esc(p.id)}" ${p.id===curId?'selected':''}>${esc(p.name)}</option>`).join(''); $('#compare').disabled=curId==='now'||!plans.some(p=>p.id==='now'); }
const go=id=>{ comparing=false; $('#compare').setAttribute('aria-pressed',false); curId=id; sel=null; renderPlans(); save(); refresh(); };
$('#plan-select').addEventListener('change',e=>go(e.target.value));
$('#plan-menu').addEventListener('click',()=>{ if(shop) closeShop(); const P=$('#pop'), pre=isPre(curId), base=plan().base; P.innerHTML=`<h2>배치안 관리</h2><label>이름<input id="pn" value="${esc(plan().name)}" maxlength="40"></label>${pre?'<p class="note">처음부터 있던 배치안이라 바뀌지 않습니다. 가구를 옮기면 복사본이 자동으로 만들어집니다.</p>':''}<div class="row">${pre?'':'<button data-p="ren">이름 저장</button>'}<button data-p="copy" class="main">복사해서 새 안 만들기</button></div><div class="row"><button data-p="link">${NATIVE?'배치 보내기':'배치 링크 보내기'}</button></div><div class="row">${isPre(base)?'<button data-p="reset">처음 상태로</button>':''}<button data-p="del" class="del" ${plans.length<2||curId==='now'?'disabled':''}>이 안 삭제</button><button data-p="x">닫기</button></div>`; P.hidden=!P.hidden; $('#plan-menu').setAttribute('aria-expanded',!P.hidden); });
$('#pop').addEventListener('click',e=>{ const b=e.target.closest('[data-p]'); if(!b)return; if(b.dataset.p==='x'){ $('#pop').hidden=true; $('#plan-menu').setAttribute('aria-expanded',false); return; } if(b.dataset.p==='link'){ $('#pop').hidden=true; sendLink(); return; } const k=b.dataset.p, n=$('#pn').value.trim()||plan().name;
  if((k==='del'||k==='reset')&&!b.dataset.sure){ b.dataset.sure=1; b.textContent=k==='del'?'정말 삭제':'정말 되돌리기'; return; }
  if(k==='ren'){ plan().name=n; plan().updated=Date.now(); renderPlans(); save(); } if(k==='copy'){ const c=clone(plan()); c.id='u'+uid(); c.name=n===plan().name?n+' 복사':n; c.updated=Date.now(); plans.push(c); go(c.id); toast('새 배치안을 만들었습니다'); }
  if(k==='del'){ const id=curId; plans=plans.filter(p=>p.id!==id); gone(id); go(plans[0].id); } if(k==='reset'){ const f=freshPre(plan().base,S()); pushUndo(); plan().items=f.items; plan().hid=[]; sel=null; commit(); } $('#pop').hidden=true; });
function endCompare(){ if(comparing){ comparing=false; $('#compare').setAttribute('aria-pressed',false); syncItems(); renderTray(); } }
$('#compare').addEventListener('click',()=>{ comparing=!comparing; $('#compare').setAttribute('aria-pressed',comparing); syncItems(); renderInsp(); renderTray(); $('#hint').textContent=comparing?'현재 배치를 보는 중입니다. 다시 누르면 편집하던 안으로 돌아갑니다':HINT[view]; });
function toggleMeasure(){ measuring=measuring?null:[]; $('#measure').setAttribute('aria-pressed',!!measuring); $('#hint').textContent=measuring?'바닥에서 두 점을 차례로 누르세요':HINT[view]; drawHelp(); draw(); }
$('#measure').addEventListener('click',toggleMeasure); $('#undo').addEventListener('click',()=>step(undoS,redoS)); $('#redo').addEventListener('click',()=>step(redoS,undoS));
$$('[data-view]').forEach(b=>b.addEventListener('click',()=>setView(b.dataset.view)));
$$('[data-tab]').forEach(b=>b.addEventListener('click',()=>{ const s=$('#side'), again=tab===b.dataset.tab&&s.classList.contains('open'); tab=b.dataset.tab; s.classList.toggle('open',!again); renderSide(1); })); $('#side-close').addEventListener('click',()=>$('#side').classList.remove('open'));

/* ───────── 저장·동기화 ───────── */
const b64=s=>{ let r=''; for(const b of new TextEncoder().encode(s)) r+=String.fromCharCode(b); return btoa(r); };
let tt; function toast(m){ const t=$('#toast'); t.textContent=m; t.hidden=false; clearTimeout(tt); tt=setTimeout(()=>t.hidden=true,2600); }
async function copy(x,ok){ try{ await navigator.clipboard.writeText(x); toast(ok); }catch{ toast('복사하지 못했습니다'); } }
async function saveFile(filename,data){ try{ if(NATIVE) return NATIVE.save(filename,await new Promise(r=>{ const f=new FileReader(); f.onload=()=>r(f.result.split(',')[1]); f.readAsDataURL(data); }),data.type||'application/octet-stream'); if(window.claude?.use){ const d=await window.claude.use('downloads'); if(!d) return toast('이 화면에서는 파일 저장을 쓸 수 없습니다'); await d.save({filename,data}); return; } const a=document.createElement('a'); a.href=URL.createObjectURL(data); a.download=filename; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),4000); }catch{ toast('저장이 취소되었습니다'); } }
let db=null, st, remote=new Map(), writing=false, dirtyGone=new Set();
function save(all){ if(all) plans.forEach(p=>p.updated||=0); try{ localStorage.setItem(KEY,JSON.stringify({house,plans,cur:curId,opts})); $('#status').textContent=db?'저장 중…':'이 기기에 저장됨'; }catch{ $('#status').textContent='이 기기에 저장할 수 없음'; } clearTimeout(st); if(db) st=setTimeout(push,1200); }
function gone(id){ if(remote.has(id)) dirtyGone.add(id); }
async function push(){ if(!db||writing)return; writing=true; try{ 
    if(house.updated>(remote.get('_house')||0)){ const u=house.updated; await db.doc('house/main').set({...house}); remote.set('_house',u); }
    for(const p of plans) if(!isPre(p.id)&&p.updated>(remote.get(p.id)||0)){ const u=p.updated; await db.doc('plans/'+p.id).set(clone(p)); remote.set(p.id,u); }
    for(const id of [...dirtyGone]){ await db.doc('plans/'+id).delete(); dirtyGone.delete(id); remote.delete(id); }
    $('#status').textContent='모든 기기에 저장됨'; }catch{ $('#status').textContent='이 기기에만 저장됨'; } writing=false; if(plans.some(p=>!isPre(p.id)&&p.updated>(remote.get(p.id)||0))&&$('#status').textContent!=='이 기기에만 저장됨') push(); }
async function sync(){ if(isLocalFile||!window.claude?.use)return; try{ db=await window.claude.use('db'); }catch{} if(!db)return; syncText='배치안은 자동 저장되고, 같은 계정으로 연 PC와 휴대폰에 함께 반영됩니다.'; if(tab==='set')renderSide(1); let h0=false,p0=false; const ready=()=>{ if(h0&&p0) push(); };
  const fail=()=>{ $('#status').textContent='이 기기에만 저장됨'; };
  db.doc('house/main').onSnapshot(s=>{ if(drag)return; if(s.exists){ const d=s.data(); remote.set('_house',d.updated||0); if((d.updated||0)>house.updated){ house={...house,...clone(d)}; plans.forEach(p=>rescale(p,house.scale)); buildHouse(); setView(view); refresh(); if(tab==='set'||tab==='wall')renderSide(1); } } if(!s.metadata?.fromCache){h0=true;ready();} },fail);
  db.collection('plans').onSnapshot(s=>{ let ch=false; const ids=new Set(); for(const d of s.docs){ let p=migrate(clone(d.data())); if(isPre(p.id)){ if(!dirtyGone.has(p.id)){ dirtyGone.add(p.id); p=splitPre(p); if(p&&!((plans.find(q=>q.id===p.id)?.updated||0)>=p.updated)){ const n=plans.findIndex(q=>q.id===p.id); n<0?plans.push(p):plans[n]=p; ch=true; } } continue; } const known=remote.get(p.id); ids.add(p.id); if(dirtyGone.has(p.id))continue; remote.set(p.id,Math.max(known||0,d.data().updated||0)); const n=plans.findIndex(q=>q.id===p.id); if(n<0){ plans.push(p); ch=true; } else if((p.updated||0)>plans[n].updated&&!(drag&&p.id===curId)){ plans[n]=p; ch=true; } }
    if(!s.metadata?.fromCache){ for(const id of [...remote.keys()]) if(id!=='_house'&&!ids.has(id)&&!writing){ remote.delete(id); if(!PRESETS.some(p=>p.id===id)&&plans.length>1){ plans=plans.filter(p=>p.id!==id); ch=true; } } p0=true; ready(); }
    if(ch){ plans.forEach(p=>rescale(p,house.scale)); if(!plans.some(p=>p.id===curId))curId=plans[0].id; if(!selItem())sel=null; renderPlans(); refresh(); try{localStorage.setItem(KEY,JSON.stringify({house,plans,cur:curId,opts}));}catch{} } },fail); }

/* ───────── 배치 링크 ─────────
   기본 배치안과 달라진 점만 압축해 주소의 # 뒤에 넣는다. # 뒤는 서버로 전송되지 않는다 */
const SITE='https://thector0-art.github.io/3dhome/src/';
const still=i=>{ const {id,x,z,r,...o}=i; return JSON.stringify(Object.keys(o).sort().filter(k=>o[k]!==undefined&&o[k]!==0).map(k=>[k,o[k]])); };
const squeeze=async(data,S)=>{ const rd=new Blob([data]).stream().pipeThrough(new S('deflate-raw')).getReader(), out=[]; let n=0; for(;;){ const {done,value}=await rd.read(); if(done) break; n+=value.length; if(n>400000) throw 0; out.push(value); } return new Uint8Array(await new Blob(out).arrayBuffer()); };
const occ=list=>{ const c={}; return list.map(i=>[i.n,c[i.n]=(c[i.n]??-1)+1]); };
async function planLink(){ const p=plan(), b=isPre(p.base||p.id)?p.base||p.id:'now', f=freshPre(b,p.scale), key=occ(f.items), hs=new Set(p.hid||[]), left=new Set([...p.items,...hs]), hit=new Map();
  const near=(a,q)=>Math.hypot(a.x-q.x,a.z-q.z)<.002&&a.r===q.r; for(const exact of [1,0]) f.items.forEach((a,n)=>{ if(hit.has(n)) return; for(const q of left) if(q.n===a.n&&still(q)===still(a)&&(!exact||near(a,q))){ hit.set(n,q); left.delete(q); break; } });
  const mm=v=>Math.round(v*1000), m=[], d=[]; f.items.forEach((a,n)=>{ const q=hit.get(n); if(!q) d.push(key[n]); else if(!near(a,q)) m.push([...key[n],mm(q.x),mm(q.z),q.r]); });
  const o={v:2,b,n:p.name,s:p.scale,m,d,a:[...left].map(q=>{ const {id,img,face,...i}=q; return {...i,x:mm(i.x),z:mm(i.z),...(hs.has(q)?{u:1}:{})}; })}; const u=key.filter((_,n)=>hs.has(hit.get(n))); if(u.length) o.u=u; // u: 숨긴 가구
  if(house.updated) o.h={scale:house.scale,height:house.height,floor:house.floor,wall:house.wall,accent:house.accent,...(house.wp?{wp:house.wp}:{})};
  const z=await squeeze(JSON.stringify(o),CompressionStream); return (/github\.io$|^localhost$/.test(location.hostname)?location.origin+location.pathname:SITE)+'#p='+btoa(String.fromCharCode(...z)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); }
async function sendLink(){ if(NATIVE) return NATIVE.share(plan().name.replace(/[\\/:*?"<>|]/g,' ')+'.json',b64(JSON.stringify({app:KEY,one:{...plan(),house}})),'application/json'); let url; try{ url=await planLink(); }catch{ return toast('이 브라우저에서는 링크를 만들 수 없습니다. 설정 > 백업을 쓰세요'); }
  if(matchMedia('(pointer:coarse)').matches&&navigator.share){ try{ await navigator.share({title:plan().name,url}); return; }catch(e){ if(e.name==='AbortError') return; } }
  try{ await navigator.clipboard.writeText(url); toast('링크를 복사했습니다. 카카오톡이나 문자에 붙여넣으세요'); }
  catch{ const P=$('#pop'); P.innerHTML=`<h2>배치 링크</h2><p class="note">아래 주소를 모두 복사해 보내세요.</p><input id="lk" readonly value="${esc(url)}"><div class="row"><button data-p="x">닫기</button></div>`; P.hidden=false; $('#lk').select(); } }
const KINDS=new Set([...Object.values(CATALOG).flat().map(c=>c[0]),...PRESETS.flatMap(p=>p.items.map(i=>i.k)),'photo','prop']);
const PROPV=new Set(PRESETS.flatMap(p=>fromPreset(p).items.filter(i=>i.k==='prop').map(i=>i.v)).concat('box')); // 아는 소품 모양
async function openLink(){ const c=location.hash.match(/^#p=([\w-]{10,40000})$/)?.[1]; if(!c) return; enter(); try{ history.replaceState(null,'',location.pathname+location.search); }catch{}
  try{ const o=JSON.parse(new TextDecoder().decode(await squeeze(Uint8Array.from(atob(c.replace(/-/g,'+').replace(/_/g,'/')),q=>q.charCodeAt(0)),DecompressionStream)));
    const num=(v,a,b)=>{ if(!Number.isFinite(v)||v<a||v>b) throw 0; return v; }, hex=v=>{ if(!/^#[0-9a-f]{6}$/i.test(v)) throw 0; return v; }; if(o.v===1&&o.b==='now') o.b='prev'; if(![1,2].includes(o.v)||!isPre(o.b)||o.a.length>300) throw 0; num(o.s,.004,.02);
    const f=freshPre(o.b,o.s), key=occ(f.items).map(k=>k.join('|')), at=q=>f.items[key.indexOf(q[0]+'|'+q[1])], gone=new Set(o.d.map(at)); let miss=o.d.some(q=>!at(q));
    for(const q of o.m){ const i=at(q); if(!i){ miss=true; continue; } i.x=num(q[2],-5e3,4e4)/1000; i.z=num(q[3],-5e3,4e4)/1000; i.r=num(q[4],-360,720); }
    const add=o.a.map(q=>{ if(!KINDS.has(q.k)) throw 0; const i={id:uid(),k:q.k,n:String(q.n).slice(0,60),x:num(q.x,-5e3,4e4)/1000,z:num(q.z,-5e3,4e4)/1000,r:num(q.r,-360,720),w:num(q.w,1,1500),d:num(q.d,1,1500),h:num(q.h,.1,400),c:hex(q.c)}; for(const [k,v] of Object.entries(q)) if(!(k in i)&&/^[a-zA-Z]{1,12}$/.test(k)){ if(typeof v==='number') i[k]=num(v,-400,k==='cols'||k==='rows'?20:400); else if(/^#[0-9a-f]{6}$/i.test(v)||(k==='v'&&i.k==='prop'&&PROPV.has(v))) i[k]=v; } if(q.parts){ const P=Make3D.clean(q.parts); if(P) i.parts=P; } if(i.k==='prop') i.v??='box'; return i; });
    if(o.h&&!house.updated){ house={...house,scale:num(o.h.scale,.004,.02),height:num(o.h.height,2,3.2),floor:FLOORS[o.h.floor]?o.h.floor:house.floor,wall:hex(o.h.wall),accent:hex(o.h.accent),wp:WP.clean(o.h.wp),updated:Date.now()}; plans.forEach(p=>rescale(p,house.scale)); buildHouse(); }
    const off=new Set([...(o.u||[]).map(at),...add.filter(i=>i.u)]), all=[...f.items.filter(i=>!gone.has(i)),...add]; add.forEach(i=>delete i.u);
    const p={id:'u'+uid(),base:o.b,name:'',scale:o.s,v:VER,updated:Date.now(),items:splitProps(all.filter(i=>!off.has(i)),uid),hid:splitProps(all.filter(i=>off.has(i)),uid)}; rescale(p,house.scale);
    const sg=q=>[q.items,q.hid||[]].map(l=>l.map(i=>[i.n,i.x.toFixed(2),i.z.toFixed(2),i.r,i.w].join()).sort().join('|')).join('#'), nm='받은 배치 · '+(o.b==='prev'?oldName(String(o.n)):String(o.n)).replace(/^(받은 배치 · )+/,'').slice(0,30), same=plans.find(q=>q.name.startsWith('받은 배치')&&sg(q)===sg(p));
    if(same) go(same.id); else { p.name=nm; for(let n=2;plans.some(q=>q.name===p.name);n++) p.name=`${nm} ${n}`; plans.push(p); go(p.id); } setView(view); renderSide(1); toast(miss?'받은 배치를 열었습니다. 버전이 달라 일부 가구는 다를 수 있습니다':'받은 배치를 열었습니다. 고친 뒤 다시 링크로 보낼 수 있습니다'); takeLook(o.h);
  }catch{ toast('링크가 잘렸거나 열 수 없습니다. 다시 받아 주세요'); } }
addEventListener('hashchange',openLink);

/* 배치와 함께 온 벽지·벽 색: 내 것과 다르면 물어보고 바꿈 */
const HEXC=/^#[0-9a-f]{6}$/i, lookOf=h=>{ const d=defaultHouse(); return {wall:HEXC.test(h?.wall)?h.wall:d.wall,accent:HEXC.test(h?.accent)?h.accent:d.accent,wp:WP.clean(h?.wp)}; };
let newLook=null;
function takeLook(h){ if(!h) return; const sg=q=>{ const e=m=>Object.entries(m||{}).sort().map(([k,f])=>k+f.p+f.c); return [q.wall,q.accent,q.wp?.p||'plain',...e(q.wp?.r),'|',...e(q.wp?.w)].join(); }; newLook=lookOf(h); if(sg(newLook)===sg(lookOf(house))) return;
  const P=$('#pop'); P.innerHTML='<h2>벽지와 벽 색도 바꿀까요?</h2><p class="note">받은 배치에 다른 벽지나 벽 색이 들어 있습니다. 벽은 집에 하나라서, 바꾸면 내 배치안에도 모두 같은 벽이 보입니다.</p><div class="row"><button data-look="1" class="main">받은 벽으로 바꾸기</button><button data-look="">내 벽 그대로</button></div>'; P.hidden=false; }
$('#pop').addEventListener('click',e=>{ const b=e.target.closest('[data-look]'); if(!b) return; $('#pop').hidden=true; if(!b.dataset.look||!newLook) return; WP.keep(); Object.assign(house,newLook,{updated:Date.now()}); newLook=null; buildHouse(); setView(view); save(true); refresh(); toast('벽지와 벽 색을 바꿨습니다. 도구의 도배에서 되돌릴 수 있습니다'); });

/* ───────── 받은 배치 파일 (설치 앱에서 배치를 보내면 파일로 감) ───────── */
const goodItem=i=>i&&KINDS.has(i.k)&&(i.k!=='prop'||PROPV.has(i.v))&&typeof i.n==='string'&&['x','z','r','w','d','h'].every(k=>Number.isFinite(i[k]))&&Math.abs(i.x)<60&&Math.abs(i.z)<60&&i.w>0&&i.w<=1500&&i.d>0&&i.d<=1500&&i.h>0&&i.h<=400&&/^#[0-9a-f]{6}$/i.test(i.c)&&(i.img===undefined||(/^data:image\/(webp|jpeg|png);base64,[\w+/=]+$/.test(i.img)&&i.img.length<4e5));
const okParts=p=>[...p.items,...(p.hid||[])].forEach(i=>{ if(i.parts){ const P=Make3D.clean(i.parts); P?i.parts=P:delete i.parts; } }); // AI가 만든 모양 검사
function takeOne(x){ let o; try{ o=JSON.parse(x); }catch{ return false; } if(o?.app!==KEY||!o.one) return false; const q=o.one; if(!Array.isArray(q.items)||q.items.length>500||![...q.items,...(q.hid||[])].every(goodItem)||!(q.scale>.004&&q.scale<.02)){ toast('이 파일은 열 수 없습니다'); return true; }
  okParts(q);
  const nm='받은 배치 · '+String(q.name||'').replace(/^(받은 배치 · )+/,'').slice(0,30), p={id:'u'+uid(),base:isPre(q.base||q.id)?q.base||q.id:'now',name:nm,scale:q.scale,v:VER,updated:Date.now(),items:splitProps(q.items,uid),hid:splitProps(q.hid||[],uid)}; for(let n=2;plans.some(r=>r.name===p.name);n++) p.name=`${nm} ${n}`; rescale(p,house.scale); plans.push(p); go(p.id); setView(view); renderSide(1); toast('받은 배치를 열었습니다'); if(q.house?.updated) takeLook(q.house); return true; }

/* ───────── 인터넷에서 본 가구 넣기: 링크, 사진, 붙여넣기, 공유 버튼 ───────── */
const SHAPES=Object.entries(CATALOG).flatMap(([c,a])=>a.map((k,n)=>[c,n,k])); let shop=null, shopN=0;
const shopK=()=>shop.shape==='box'?['box','가구',100,50,80,'#c9d2d6']:SHAPES.find(s=>s[0]+'|'+s[1]===shop.shape)[2];
const keyOf=k=>{ const s=SHAPES.find(s=>s[2]===k); return s?s[0]+'|'+s[1]:'box'; };
function openShop(){ shop={url:'',name:'',w:'',d:'',h:'',price:'',shape:'box',color:'',pic:null,look:'3d',msg:'',known:false,ai:false,ans:''}; $('#side').classList.remove('open'); $('#pop').classList.add('shop'); $('#pop').hidden=false; drawShop(); }
function closeShop(){ shop=null; shopN++; $('#pop').hidden=true; $('#pop').classList.remove('shop'); }
function readShop(){ if(!shop) return; if($('#m-a')) shop.ans=$('#m-a').value; if(!$('#s-url')) return; for(const k of ['url','name','w','d','h','price']) shop[k]=$('#s-'+k).value.trim(); shop.shape=$('#s-shape').value; if($('#s-look')) shop.look=$('#s-look').value; }
/* 비워 둔 크기: 앞면을 폈으면 사진의 가로세로 비율로 높이(또는 가로)를 어림 */
function shopSize(){ const s=shop, k=shopK(), b=s.look==='ai'&&s.made?[0,0,s.made.w,s.made.d,s.made.h]:k; let [,,w,d,h]=b; if(s.look==='face'&&s.ratio&&!/rug$/.test(k[0])){ if(s.h>0&&!(s.w>0)) w=clamp(Math.round(s.h*s.ratio),1,600); else h=clamp(Math.round((s.w>0?+s.w:w)/s.ratio),1,300); } return [w,d,h]; }
const shopKind=()=>{ const s=shop; return `<label>가구 종류<select id="s-shape"><option value="box">상자</option>${Object.keys(CATALOG).map(c=>`<optgroup label="${c}">${SHAPES.filter(q=>q[0]===c).map(q=>`<option value="${q[0]}|${q[1]}" ${q[0]+'|'+q[1]===s.shape?'selected':''}>${esc(q[2][1])}</option>`).join('')}</optgroup>`).join('')}</select></label>`; };
function drawShop(){ const s=shop, k=shopK(), z=shopSize(), P=$('#pop'), top=P.scrollTop; if(s.ai) return drawMake(); const looks=[s.made&&['ai','AI가 만든 모양'],s.see&&['face','앞면에 사진 입히기'],['3d','비슷한 3D 모양, 색은 사진에 맞춤'],s.pic?.cut&&['photo','사진판으로 세우기 (두께 없음)']].filter(Boolean), face=s.look==='face'&&s.see;
  P.innerHTML=`<h2>사진·링크로 가구 넣기</h2><div class="row"><button data-s="cam" class="cam ${s.pic?'':'main'}">${SKIN.icon('cam')}${s.pic?'다시 찍기':'사진 찍기'}</button><button data-s="pick">${s.pic?'다른 사진 고르기':'사진·캡처 고르기'}</button></div>${s.pic?'':`<p class="note">가구 하나만 크게, 정면에서 조금 비스듬히 찍으면 잘 알아봅니다. ${NATIVE?'쇼핑 앱이나 사진 앱의 공유 버튼에서 우리집 3D를 골라도 됩니다.':'복사한 사진을 여기에 붙여넣어도 됩니다 (Ctrl+V).'}</p>`}
  ${s.seeing?`<p role="status">사진 속 가구를 알아보고 있습니다…</p><progress id="s-pr" max="1" value="${s.t||0}"></progress>`:''}${s.msg?`<p class="${s.bad?'warn':'note'}">${esc(s.msg)}</p>`:''}
  ${s.see?.list.length>1&&s.look!=='ai'?`<div class="guess" role="group" aria-label="알아본 가구">${s.see.list.map(q=>`<button data-s="kind" data-n="${q.n}" aria-pressed="${keyOf(Make3D.row(q.name))===s.shape}">${esc(q.name.replace(/ \d+$/,''))}</button>`).join('')}</div>`:''}
  ${s.pic||s.known?shopKind():''}
  ${face?`<div class="quad" id="s-quad"><img alt="올린 사진" src="${s.see.url}"><svg viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true"><polygon points="${s.see.quad.map(q=>q.join()).join(' ')}"/></svg>${s.see.quad.map((q,n)=>`<button data-q="${n}" style="left:${q[0]*100}%;top:${q[1]*100}%" aria-label="${['왼쪽 위','오른쪽 위','오른쪽 아래','왼쪽 아래'][n]} 귀퉁이"></button>`).join('')}</div><p class="note">둥근 점 네 개를 가구 앞면의 귀퉁이로 끌어 맞추세요.</p>`:''}
  <div class="pair">${s.pic&&!face?`<figure><img alt="올린 사진" src="${esc(s.pic.img)}"><figcaption>사진</figcaption></figure>`:''}<figure><img id="s-prev" alt="집에 놓일 모양"><figcaption>집에 놓일 모양</figcaption></figure>${face||s.look==='ai'||!s.pic?'<figure><img id="s-prev2" alt="옆에서 본 모양"><figcaption>옆에서 본 모양</figcaption></figure>':''}</div>
  ${s.pic?`<label>보이는 방식<select id="s-look">${looks.map(([v,t])=>`<option value="${v}" ${v===s.look?'selected':''}>${t}</option>`).join('')}</select></label><div class="row"><button data-s="ai">${s.made?'AI로 다시 만들기':'AI로 더 비슷하게 만들기'}</button></div>`:''}
  <label>이름<input id="s-name" maxlength="40" value="${esc(s.name)}" placeholder="${esc(s.look==='ai'&&s.made?s.made.n:k[1])}"></label><div class="grid3">${num('s-w','가로 (cm)',s.w,`placeholder="${z[0]}" min="1" max="600" inputmode="decimal"`)}${num('s-d','깊이 (cm)',s.d,`placeholder="${z[1]}" min="1" max="600" inputmode="decimal"`)}${num('s-h','높이 (cm)',s.h,`placeholder="${z[2]}" min="1" max="300" inputmode="decimal"`)}</div>${s.w&&s.d&&s.h?'':`<p class="note">사진만으로는 실제 크기를 알 수 없습니다. 비워 두면 흐린 숫자로 들어가니, 자로 잰 치수나 상품 상세의 치수를 적어 주세요.</p>`}
  ${s.pic||s.known?'':shopKind()}<label>상품 링크<input id="s-url" type="url" inputmode="url" placeholder="https://" value="${esc(s.url)}"></label>${NATIVE?`<div class="row"><button data-s="read" ${s.busy?'disabled':''}>${s.busy?'읽고 있습니다…':'링크에서 정보 읽기'}</button></div>`:''}${num('s-price','가격 (원)',s.price,'min="0" step="1000"')}<div class="row"><button data-s="put" class="main" ${s.seeing?'disabled':''}>집에 놓아 보기</button><button data-s="x">닫기</button></div><input id="s-file" type="file" accept="image/*" hidden><input id="s-cam" type="file" accept="image/*" capture="environment" hidden>`; P.scrollTop=top; prevShop(); }
/* AI에 사진과 요청문을 보내고, 돌아온 부품 목록을 조립 */
function drawMake(){ const s=shop, P=$('#pop'), top=P.scrollTop; P.innerHTML=`<h2>AI로 더 비슷하게 만들기</h2><p class="note">클로드, 챗GPT, 제미나이 앱에 가구 사진을 보내면 부품 목록을 적어 줍니다. 그 답을 붙여넣으면 사진과 비슷한 3D 모양으로 조립합니다. 내 AI 계정이 필요합니다.</p>
  <h3>1. 요청문 복사</h3><div class="row"><button data-s="copy" class="main">요청문 복사</button></div>${s.txt?`<p class="note">자동으로 복사되지 않았습니다. 아래 글을 모두 선택해 복사하세요.</p><textarea id="m-t" rows="4" readonly aria-label="요청문">${esc(s.txt)}</textarea>`:''}
  <h3>2. AI에 사진과 함께 보내기</h3><p class="note">새 대화에 요청문을 붙여넣고 같은 가구 사진을 붙여 보내세요. 옆모습 사진도 있으면 함께 보내면 더 비슷해집니다.</p><div class="row">${[['클로드','https://claude.ai/new'],['챗GPT','https://chatgpt.com/'],['제미나이','https://gemini.google.com/app']].map(([n,u])=>`<a class="btn" href="${u}" target="_blank" rel="noopener noreferrer">${n}</a>`).join('')}</div>
  <h3>3. 답 붙여넣기</h3><textarea id="m-a" rows="4" placeholder="AI의 답을 모두 복사해 붙여넣으세요" aria-label="AI의 답">${esc(s.ans)}</textarea>${s.amsg?`<p class="warn" role="alert">${esc(s.amsg)}</p>`:''}<div class="row"><button data-s="build" class="main">3D로 만들기</button><button data-s="back">돌아가기</button></div>
  <p class="note">이 앱은 사진을 보내지 않습니다. 사진은 내 AI 계정의 대화에 올라갑니다.</p>`; P.scrollTop=top; }
function takeMake(t){ const r=Make3D.read(t); if(!r){ shop.amsg='답에서 부품 목록을 찾지 못했습니다. AI의 답을 처음부터 끝까지 복사해 붙여넣어 주세요'; return drawShop(); } const k=Object.values(CATALOG).flat().find(q=>q[0]===r.k), now=shopK(); shop.made=r; shop.look='ai'; shop.ai=false; shop.amsg=''; shop.ans=''; shop.bad=false; shop.msg=`부품 ${r.parts.length}개로 만들었습니다. 크기가 맞는지 확인하세요`; if(!(shop.known&&now[0]===r.k)) shop.shape=k?keyOf(k):'box'; shop.known=true; $('#pop').scrollTop=0; drawShop(); }
function shopItem(){ const s=shop,k=shopK(),z=shopSize(),o={...(k[6]||{})}, v=(q,n,m)=>q>0?clamp(+q,1,m):n; let c=s.pic?s.pic.color:k[5], n=s.name||k[1]; if(s.url&&Shop.link(s.url)) o.m=Shop.link(s.url).slice(0,300); if(+s.price>0) o.p=Math.min(1e9,+s.price); let kind=k[0]; if(s.pic) o.img=s.pic.img; if(s.look==='photo'&&s.pic){ o.k3=kind; kind='photo'; } else if(s.look==='face'&&s.flat){ o.img=s.flat.img; o.face=1; c=s.flat.color; } if(s.made){ o.parts=s.made.parts; if(s.look==='ai'){ c=s.made.c; n=s.name||s.made.n; } else o.po=1; } return [kind,n,v(s.w,z[0],600),v(s.d,z[1],600),v(s.h,z[2],300),c,o]; }
async function prevShop(){ const me=shop, k=shopItem(), e=$('#s-prev'); if(!e) return; if(k[0]==='photo'){ e.src=k[6].img; return; } if(k[6].face===1){ await Make3D.ready(k[6].img); if(shop!==me||$('#s-prev')!==e) return; } const o=[k[0],k[1],...k.slice(2,6),{...k[6],cols:k[6].cols}]; e.src=thumb(o,'s1'); delete thumbs.s1; const b=$('#s-prev2'); if(b){ b.src=thumb(o,'s2',1); delete thumbs.s2; } }
/* 사진을 받으면: 배경을 지운 그림을 먼저 보여 주고, 이어서 기기 안에서 종류와 앞면을 알아냄 */
async function shopPhoto(src){ const n=++shopN, off=()=>!shop||n!==shopN; try{ const p=await Shop.photo(src); if(off()) return; readShop(); Object.assign(shop,{pic:p,see:null,flat:null,ratio:0,made:null,seeing:true,t:0,msg:'',bad:false}); if(shop.look!=='3d') shop.look='3d'; drawShop(); }catch{ if(off()) return; readShop(); shop.msg='이 사진은 열 수 없습니다. JPG나 PNG 사진, 또는 화면 캡처를 써 보세요'; shop.bad=true; return drawShop(); }
  for(let i=0;i<300&&typeof SEG_DATA==='undefined'&&!off();i++) await new Promise(r=>setTimeout(r,100)); // 웹에서는 인식 자료를 다 받을 때까지 기다림
  let o=null; try{ o=await Make3D.look(src,t=>{ if(off()) return; shop.t=t; const b=$('#s-pr'); if(b) b.value=t; }); }catch{} if(off()) return; readShop(); shop.seeing=false; if(!o){ shop.msg='가구 종류를 알아내지 못했습니다. 아래에서 골라 주세요'; return drawShop(); } o.url=o.big.toDataURL('image/jpeg',.8); shop.see=o;
  const top=o.list[0]; if(top&&!shop.known){ shop.shape=keyOf(Make3D.row(top.name)); shop.msg=`알아본 가구: ${top.name.replace(/ \d+$/,'')}. 다르면 바로 아래에서 바꿔 주세요`; } else if(!top&&!shop.known) shop.msg='가구 종류를 알아내지 못했습니다. 아래에서 골라 주세요'; useSee(); drawShop(); }
function useSee(){ const s=shop, k=shopK()[0]; if(s.see?.mask&&!s.pic.cut) s.pic.color=Make3D.tone(s.see)||s.pic.color; if(s.look!=='ai') s.look=s.see&&Make3D.BOXY.has(k)?'face':'3d'; refit(); }
function refit(){ const s=shop; if(!s.see||!Make3D.good(s.see.quad)) return; s.ratio=Make3D.ratio(s.see.quad,s.see.big.width,s.see.big.height); s.flat=Make3D.flat(s.see.big,s.see.quad,s.ratio); }
{ let q=null; const P=$('#pop'), put=(b,x,y)=>{ const n=+b.dataset.q, Q=shop.see.quad, old=Q[n]; Q[n]=[clamp(x,0,1),clamp(y,0,1)]; if(!Make3D.good(Q)){ Q[n]=old; return; } b.style.left=Q[n][0]*100+'%'; b.style.top=Q[n][1]*100+'%'; $('#s-quad polygon').setAttribute('points',Q.map(v=>v.join()).join(' ')); }, done=()=>{ readShop(); refit(); const z=shopSize(); ['w','d','h'].forEach((k,i)=>$('#s-'+k).placeholder=z[i]); prevShop(); };
  P.addEventListener('pointerdown',e=>{ const b=e.target.closest('[data-q]'); if(!b||!shop?.see) return; e.preventDefault(); const r=b.getBoundingClientRect(); q={b,dx:e.clientX-(r.left+r.width/2),dy:e.clientY-(r.top+r.height/2)}; b.setPointerCapture(e.pointerId); });
  P.addEventListener('pointermove',e=>{ if(!q||!shop?.see) return; const r=$('#s-quad').getBoundingClientRect(); put(q.b,(e.clientX-q.dx-r.left)/r.width,(e.clientY-q.dy-r.top)/r.height); });
  for(const t of ['pointerup','pointercancel']) P.addEventListener(t,()=>{ if(q&&shop?.see) done(); q=null; });
  P.addEventListener('keydown',e=>{ const b=e.target.closest?.('[data-q]'), d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]; if(!b||!d||!shop?.see) return; e.preventDefault(); e.stopPropagation(); const v=shop.see.quad[+b.dataset.q]; put(b,v[0]+d[0]*.01,v[1]+d[1]*.01); done(); }); }
const fileURL=f=>new Promise((r,j)=>{ const q=new FileReader(); q.onload=()=>r(q.result); q.onerror=j; q.readAsDataURL(f); });
function takePage(o){ if(!shop) return; readShop(); shop.busy=false; const r=o&&Shop.parse(o); if(!r||(!r.name&&!r.image)){ shop.msg='이 쇼핑몰은 정보를 읽게 해 주지 않습니다. 상품 화면을 캡처해 사진으로 넣고 크기를 적어 주세요'; shop.bad=true; return drawShop(); }
  if(r.name) shop.name=r.name; if(r.price) shop.price=r.price; if(r.kind){ shop.shape=keyOf(r.kind); shop.known=true; } if(r.dims) Object.assign(shop,r.dims); else shop.w=shop.d=shop.h=''; shop.bad=false; shop.msg=r.dims?'이름, 크기, 가격이 맞는지 확인하세요':'크기는 찾지 못했습니다. 상품 상세의 치수를 적어 주세요'; drawShop(); if(r.image) shopPhoto(r.image); }
const calls=new Map(); let callN=0; window.__native=(id,v)=>{ calls.get(id)?.(v); calls.delete(id); };
const ask=(fn,ms)=>new Promise(r=>{ const id=++callN, t=setTimeout(()=>{ calls.delete(id); r(null); },ms); calls.set(id,v=>{ clearTimeout(t); r(v); }); fn(id); });
async function readLink(){ readShop(); const u=Shop.link(shop.url); if(!u) return toast('https로 시작하는 상품 링크를 넣어 주세요'); const me=shop; Object.assign(shop,{url:u,busy:true,msg:'',bad:false}); drawShop(); const o=await ask(id=>NATIVE.read(u,Shop.READ,id),25000); if(shop!==me) return; if(o?.image){ const im=await ask(id=>NATIVE.image(o.image,u,id),15000); if(shop!==me) return; o.image=im||''; } takePage(o); }
$('#pop').addEventListener('click',e=>{ const b=e.target.closest('[data-s]'); if(!b||!shop) return; const k=b.dataset.s; if(k==='x') closeShop(); else if(k==='pick') $('#s-file').click(); else if(k==='cam') $('#s-cam').click(); else if(k==='read') readLink(); else if(k==='ai'||k==='back'){ readShop(); shop.ai=k==='ai'; shop.amsg=''; $('#pop').scrollTop=0; drawShop(); } else if(k==='build'){ readShop(); takeMake(shop.ans); } else if(k==='copy'){ readShop(); const t=Make3D.request({name:shop.name||(shop.known||shop.see?.list.length?shopK()[1].replace(/ \d+$/,''):''),w:+shop.w,d:+shop.d,h:+shop.h}); navigator.clipboard?.writeText(t).then(()=>{ toast('요청문을 복사했습니다. AI에 사진과 함께 보내세요'); }).catch(()=>{ if(shop){ shop.txt=t; drawShop(); $('#m-t')?.select(); } }); if(!navigator.clipboard){ shop.txt=t; drawShop(); } } else if(k==='kind'){ readShop(); const n=+b.dataset.n; shop.shape=keyOf(Make3D.row(Make3D.SEE[n][1])); shop.known=true; shop.msg=''; Make3D.pickMask(shop.see,n); useSee(); drawShop(); } else if(k==='put'){ readShop(); const it=shopItem(); closeShop(); endCompare(); addItem(it); } });
$('#pop').addEventListener('change',async e=>{ if(!shop) return; if(/^s-(file|cam)$/.test(e.target.id)){ const f=e.target.files[0]; if(f) shopPhoto(await fileURL(f)); return; } if(shop.ai) return; readShop(); if(e.target.id==='s-shape'){ shop.known=true; if(shop.see) useSee(); } if(e.target.id==='s-name'&&!shop.known){ const g=Shop.guess(shop.name); if(g){ shop.shape=keyOf(g); if(shop.see) useSee(); } } if(/s-(shape|name|look)/.test(e.target.id)) drawShop(); else { const z=shopSize(); ['w','d','h'].forEach((k,i)=>$('#s-'+k).placeholder=z[i]); prevShop(); } });
addEventListener('paste',async e=>{ if(!shop) return; const f=[...(e.clipboardData?.files||[])].find(f=>f.type.startsWith('image/')); if(f){ e.preventDefault(); shopPhoto(await fileURL(f)); } });
// 다른 앱에서 공유로 보낸 것: 링크·글, 사진, 배치 파일
window.__shared=o=>{ enter(); if(o.file!==undefined){ if(!takeOne(o.file)) toast('우리집 3D에서 보낸 배치 파일이 아닙니다'); return; } if(o.text&&Make3D.read(o.text)){ if(!shop) openShop(); return takeMake(o.text); } openShop(); if(o.image) shopPhoto(o.image); else if(o.text){ shop.url=Shop.link(o.text)||''; shop.name=Shop.title(o.text.replace(/https?:\S+/g,'')); drawShop(); if(shop.url) readLink(); } };
window.__back=()=>{ if(shop?.ai){ readShop(); shop.ai=false; drawShop(); return true; } if(shop){ closeShop(); return true; } if(!$('#pop').hidden){ $('#pop').hidden=true; return true; } if($('#side').classList.contains('open')){ $('#side').classList.remove('open'); return true; } if(sel){ select(null); return true; } if(inHome()) return false; if(PH.big(false)) return true; if(LX.back()||VW.back()) return true; goHome(); return true; };

/* ───────── 앱으로 설치 (웹 주소로 열었을 때만) ───────── */
const canApp=location.hostname==='localhost'||/\.github\.io$/.test(location.hostname); let askInstall=null;
const isApp=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
function appHTML(){ if(!canApp||isApp()) return ''; const ios=/iPhone|iPad/.test(navigator.userAgent)||(/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1), inapp=/KAKAOTALK|NAVER|Instagram|; wv\)/i.test(navigator.userAgent);
  return `<h3>앱으로 설치</h3>${askInstall?'<div class="row"><button id="inst" class="main">앱 설치</button></div><p class="note">설치하면 아이콘으로 열고, 인터넷이 없어도 쓸 수 있습니다.</p>':`<p class="note">${inapp?'카카오톡 같은 앱 안에서는 설치되지 않습니다. 메뉴에서 다른 브라우저로 열기를 누르세요.':ios?'Safari 아래쪽 공유 버튼을 누르고 홈 화면에 추가를 고르세요.':'브라우저 메뉴에서 앱 설치 또는 홈 화면에 추가를 고르세요.'}</p>`}`; }
async function installApp(){ const e=askInstall; if(!e) return; askInstall=null; e.prompt(); const r=await e.userChoice; toast(r.outcome==='accepted'?'앱을 설치했습니다':'설치를 취소했습니다'); renderSide(1); }
if(canApp){ const l=document.createElement('link'); l.rel='manifest'; l.href='manifest.webmanifest'; const a=document.createElement('link'); a.rel='apple-touch-icon'; a.href='icon-192.png'; document.head.append(l,a);
  addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); askInstall=e; if(tab==='set') renderSide(1); }); addEventListener('appinstalled',()=>{ askInstall=null; if(tab==='set') renderSide(1); }); navigator.serviceWorker?.register('sw.js').catch(()=>{}); }

/* ───────── 첫 화면: 뒤에 보이는 집은 지금 배치안을 그대로 그린 실제 3D ───────── */
const inHome=()=>document.body.classList.contains('home'), ROOMS=['living','kitchen','kid1','kid2','main','dress'];
const stand=k=>{ const [x,z,a]=JUMP[k][1]; walk.position.set(x*S(),opts.eye,z*S()); walk.rotation.set(-.12,a,0); }, ZV={dining:'kitchen'};
const zoneView=z=>{ const k=JUMP[z.id]?z.id:ZV[z.id]; if(k) stand(k); else { const [x,y]=midOf(z); walk.position.set(x,opts.eye,y); } };
let shots='', shotT;
function drawStart(){ $('#st-plan').innerHTML=$('#plan-select').innerHTML; $('#st-plan').value=curId; const d=plan().updated; $('#st-go small').textContent=!isPre(curId)&&d?`${new Date(d).getMonth()+1}월 ${new Date(d).getDate()}일에 고친 배치`:'가구를 옮기면 새 안으로 저장됩니다';
  const k=curId+JSON.stringify(plan().items.map(i=>[i.id,i.x,i.z,i.r,i.c]))+house.floor+house.wall+house.accent+JSON.stringify(house.wp||0); if(k===shots) return; shots=k; clearTimeout(shotT); const box=$('#st-rooms'); if(!box.children.length) box.innerHTML=ROOMS.map(r=>`<button data-room="${r}"><img alt=""><span>${JUMP[r][0]}</span></button>`).join('');
  let n=0; const next=()=>{ if(!inHome()){ shots=''; return; } const r=ROOMS[n++]; if(!r) return; box.querySelector(`[data-room=${r}] img`).src=SKIN.photo(()=>stand(r))||'data:,'; shotT=setTimeout(next,60); }; shotT=setTimeout(next,250); }
function startCam(){ const a=stage.clientWidth/stage.clientHeight, w=box.X1-box.X0, L=Math.max(w*.545/Math.min(a,1.35),9)/Math.tan(21*RAD), d=new T.Vector3(-.23,.76,.62).normalize(); orb.target.set(box.cx,0,box.cz-(innerWidth>900?0:1.1)); persp.position.copy(orb.target).addScaledVector(d,L); orb.update(); }
function goHome(){ PH.big(false); if(shop) closeShop(); endCompare(); if(measuring) toggleMeasure(); $('#pop').hidden=true; $('#side').classList.remove('open'); if(sel) select(null); keys.clear(); document.body.classList.add('home'); setView('3d'); fit(); homeCam(); startCam(); drawStart(); draw(); }
function enter(v='3d'){ if(!inHome()) return; document.body.classList.remove('home'); fit(); homeCam(); setView(v); renderSide(1); draw(); }
$('#gohome').addEventListener('click',goHome); $('#st-go').addEventListener('click',()=>enter()); $('#st-plan').addEventListener('change',e=>{ go(e.target.value); drawStart(); });
$('#st-rooms').addEventListener('click',e=>{ const r=e.target.closest('[data-room]')?.dataset.room; if(r){ enter('walk'); stand(r); draw(); } });
$('#start').addEventListener('click',e=>{ const k=e.target.closest('[data-st]')?.dataset.st; if(k==='plan') enter('2d'); if(k==='sun'){ enter(); LX.show('sun'); } if(k==='add'){ enter(); openTab('add'); } });

/* ───────── 시작 ───────── */
function render(){ wallVis(); WP.sync(); renderer.render(scene,cam()); drawLabels(); }
let last=performance.now(); function loop(t){ requestAnimationFrame(loop); const dt=Math.min(.05,(t-last)/1000); last=t; moveWalk(dt); if(view==='walk'&&cor&&tickLift(cor,walk.position,dt)) draw(); if(view==='3d') orb.update(); if(need){ need=false; render(); } }
WP.init({scene,lit:()=>!!opts.lx?.on,house:()=>house,first:defaultHouse,groups:()=>wallGs,wallMat:()=>wallM,blocks:()=>blockP,blockBox:()=>blockG,stone:()=>stoneG,view:()=>view,open:()=>tab==='wall'&&!inHome()&&(innerWidth>900||$('#side').classList.contains('open')),draw,save:()=>{ house.updated=Date.now(); save(true); },render:()=>renderSide(1),home:()=>{ if(view==='3d') homeCam(); },look:(r,az,el)=>VW.goRoom(r,az,el)});
SKIN.init({opts,walk,renderer,planG,helpG,cv,scene,hints:HINT,get view(){return view},set view(v){view=v},ceil:()=>ceilG,light:applyLight,sync:syncItems,walls:wallVis,render});
PH.init({opts,orb,pan2,persp,ortho,stage,draw,box:()=>box,view:()=>view,hidden:inHome,save:()=>save()});
VW.init({full:PH.full,moved:PH.free3,opts,orb,persp,draw,home:homeCam,view:()=>view,setView,box:()=>box,rooms:()=>ZONES.filter(z=>z.id!=='outz').map(z=>({id:z.id,name:z.name,type:z.id==='dining'?'kitchen':z.id,...zoneRect(z,S())})),sel:()=>selItem(),hidden:inHome,save:()=>save()});
LX.init({opts,scene,sun,hemi,house:()=>house,items:()=>shown().items,view:()=>view,setView,hidden:inHome,ceil:()=>ceilG,apply:()=>{ applyLight(); syncItems(); },save:()=>save()});
buildHouse(); restorePre();
{ const was=curId, first=opts.pv!==3; opts.pv=3; if(first||isPre(curId)||!plans.some(p=>p.id===curId)) curId='now'; // 열 때는 현재 배치부터. 직접 고친 안을 보던 중이면 그 안을 이어서 엶
  if(first&&was!=='now') setTimeout(()=>toast('최종 배치를 열었습니다. 전에 고친 안은 목록에 그대로 있습니다')); }
fit(); homeCam(); renderPlans(); setView('3d'); refresh(); renderSide(1); $('#status').textContent='이 기기에 저장됨';
goHome(); NATIVE?.ready();
const stageObs=new ResizeObserver(fit); stageObs.observe(stage); requestAnimationFrame(loop); sync(); openLink();
window.__sim={ enter, goHome, check:()=>plans.map(p=>[p.name,check(p.items).map(q=>q.a.n+': '+q.t)]), setView, get walk(){return walk}, draw, get plan(){return plan()}, toggleDoor, get walls(){return wallsM}, cam3:(p,t)=>{ persp.position.set(...p); orb.target.set(...t); orb.update(); draw(); }, area:()=>roomL.map(r=>r.t.replace('\n',' ')) };
}
