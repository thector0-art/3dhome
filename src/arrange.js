/* 배치 추천: 방 하나의 가구를 벽·문·창문·통로 조건에 맞춰 여러 방식으로 다시 놓아 봅니다. 단위는 m.
   zones: r=도면 좌표 [x0,z0,x1,z1], t=벽 두께의 절반을 뺄 값 [왼,위,오른,아래], hug=기대도 되는 벽, clear=비워 둘 자리 */
const ZONES = [
  { id:'living', name:'거실', r:[428,815,1262,1188], t:[.07,0,.11,.105], hug:[1,0,1,1], start:[1000,822] },
  { id:'main',  name:'안방', r:[1262,690,1715,1102], t:[.075,.105,.105,.085], hug:[1,1,1,1], clear:[[1476,690,1572,775]], start:[1290,750] },
  { id:'kid1',  name:'아이방 1 (벙커침대)', r:[402,82,785,482], t:[.105,.105,.085,.065], hug:[1,1,1,1], start:[720,440] },
  { id:'kid2',  name:'아이방 2 (현관 옆)', r:[57,815,428,1188], t:[.105,.065,.065,.105], hug:[1,1,1,1], start:[360,850] },
  { id:'dining', name:'주방·식탁', r:[785,203,1262,815], not:[1160,203,1262,405], manual:1 },
  { id:'utilz', name:'다용도실', r:[1160,203,1470,405], manual:1 },
  { id:'dressz', name:'드레스룸·옷방', r:[1470,203,1798,692], manual:1 },
  { id:'safez', name:'대피실', r:[1470,203,1662,352], manual:1 },
  { id:'balcz', name:'발코니', r:[1262,1102,1590,1232], manual:1 },
  { id:'outz', name:'현관 밖 (복도)', r:[-600,-260,290,551], view:[-100,320,300,560], mid:[170,430], manual:1 },
  { id:'hallz', name:'현관·복도', r:[57,482,785,815], not:[[295,482,562,668],[57,482,290,551]], mid:[480,742], manual:1 },
  { id:'bathz', name:'욕실 (현관 쪽)', r:[295,482,562,668], manual:1 },
];
const WALLKIND = ['bed','bedlow','bunk','loft','desk','deskhutch','shelf','lowcab','drawers','closet','piano','purifier','plant','toykit','frontshelf','night','vanity','hanger','homebar','fridge','kimchi','tower','washer','styler','aircon','robot','cart','basket','doll','tree','floorlamp','uplight','foldtable','bookpile','dresserdesk','mattress','beddings','roundboard','sidetable','rattan','shoerack','bookrow','locker','suitcase','clothrack','wardrobe'];
const SEATKIND = ['pbench','chair','task','kchair','achair','high','ottoman'], DESKKIND = ['loft','desk','dresserdesk','deskhutch','ktable','table','otable','vanity'];
const LOOSE = ['bookpile','backpack','mattress','beddings','rattan','toybin','toybox','stepstool']; // 쉽게 치울 수 있어 붙박이장 앞에 놓아도 되는 것
const zoneRect = (z,s) => ({ x0:z.r[0]*s+(z.t?.[0]||0), z0:z.r[1]*s+(z.t?.[1]||0), x1:z.r[2]*s-(z.t?.[2]||0), z1:z.r[3]*s-(z.t?.[3]||0) });
const inZone = (z,i,s) => i.x>z.r[0]*s&&i.x<z.r[2]*s&&i.z>z.r[1]*s&&i.z<z.r[3]*s&&!(z.not&&(Array.isArray(z.not[0])?z.not:[z.not]).some(r=>inZone({r},i,s)));
const boxOf = i => { const q=Math.round(i.r/90)%2, w=(q?i.d:i.w)/200, d=(q?i.w:i.d)/200; return {x0:i.x-w,x1:i.x+w,z0:i.z-d,z1:i.z+d,y0:i.y||0,y1:(i.y||0)+i.h}; };
const boxHit = (a,b,e=.02) => Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0)>e && Math.min(a.z1,b.z1)-Math.max(a.z0,b.z0)>e;

async function suggest(zone, items, env, onProgress, n=4) {
  const s=env.s, R=zoneRect(zone,s), flat=i=>/rug$/.test(i.k), here=items.filter(i=>inZone(zone,i,s)&&!i.lock&&!i.fx&&!flat(i));
  // 묶음: 책상 위 모니터, 책상 앞 의자는 책상과 함께 움직임
  const groups=[], used=new Set(), low=here.filter(i=>!(i.y>0)).sort((a,b)=>b.w*b.d-a.w*a.d);
  const local=(p,c)=>{ const a=p.r*Math.PI/180, dx=c.x-p.x, dz=c.z-p.z; return {c, u:dx*Math.cos(a)-dz*Math.sin(a), v:dx*Math.sin(a)+dz*Math.cos(a), dr:c.r-p.r}; };
  for (const p of low) { if (used.has(p)) continue; const kids=[]; const b=boxOf(p);
    for (const c of here) { if (c===p||used.has(c)) continue; const on=c.y>0&&c.y>=p.h-12&&c.y<=p.h+4&&c.x>b.x0&&c.x<b.x1&&c.z>b.z0&&c.z<b.z1;
      const hang=p.k==='loft'&&c.y>0&&c.y<p.h&&c.x>b.x0-.22&&c.x<b.x1+.22&&c.z>b.z0-.22&&c.z<b.z1+.22;
      const seat=(DESKKIND.includes(p.k)||p.real)&&SEATKIND.includes(c.k)&&c.x>b.x0-.55&&c.x<b.x1+.55&&c.z>b.z0-.55&&c.z<b.z1+.55; if (on||seat||hang) { kids.push(local(p,c)); used.add(c); } }
    used.add(p); groups.push({p,kids}); }
  const moving=new Set(groups.flatMap(g=>[g.p,...g.kids.map(k=>k.c)]));
  if (!groups.length) return { groups:0, list:[] };
  const fixed=items.filter(i=>!moving.has(i)&&!flat(i)&&!['walllamp','apron','slippers','doorhook','wallpad'].includes(i.k)).map(boxOf).filter(b=>boxHit(b,{x0:R.x0-1,x1:R.x1+1,z0:R.z0-1,z1:R.z1+1}));
  const hard=[...env.walls,...env.doors,...(zone.clear||[]).map(c=>({x0:c[0]*s,z0:c[1]*s,x1:c[2]*s,z1:c[3]*s}))].map(r=>({...r,y0:0,y1:400}));
  // 붙박이장 앞 55cm는 문을 열 수 있게 비움
  for (const i of items) if (i.lock&&i.k==='closet') { const a=i.r*Math.PI/180, f=boxOf({...i,x:i.x+Math.sin(a)*(i.d/200+.275),z:i.z+Math.cos(a)*(i.d/200+.275),d:55}); f.hold=here.filter(q=>boxHit(boxOf(q),f)).map(q=>q.id); if (inZone(zone,i,s)) hard.push({...f,y0:0,y1:400,soft:1}); }
  const tv=items.find(i=>i.k==='tv'&&inZone(zone,i,s));
  const pose=(g,x,z,r)=>{ const p={...g.p,x,z,r}, a=r*Math.PI/180; return [p,...g.kids.map(k=>({...k.c,x:x+k.u*Math.cos(a)+k.v*Math.sin(a),z:z-k.u*Math.sin(a)+k.v*Math.cos(a),r:((k.dr+r)%360+360)%360}))]; };
  const rnd=(a,b)=>a+Math.random()*(b-a), hugs=[0,1,2,3].filter(k=>zone.hug[k]);
  const frontOf=q=>{ const L=/^sofa/.test(q.k)?.8:['desk','drawers','shelf','lowcab'].includes(q.k)?.55:0; if(!L) return null; const a=q.r*Math.PI/180; return boxOf({...q,x:q.x+Math.sin(a)*(q.d/200+L/2),z:q.z+Math.cos(a)*(q.d/200+L/2),d:L*100}); };
  const inside=b=>b.x0>R.x0-.03&&b.x1<R.x1+.03&&b.z0>R.z0-.03&&b.z1<R.z1+.03;
  function candidate(g,placed,loose) { const p=g.p, wall=WALLKIND.includes(p.k), free=!wall||(loose&&zone.id==='living'&&['shelf','lowcab','plant','toykit'].includes(p.k)); let x,z,r;
    if (Math.random()<.04) { x=p.x; z=p.z; r=p.r; }
    else if (!free) { const k=hugs[Math.floor(Math.random()*hugs.length)]; r=[90,0,270,180][k]; const w=p.w/200,d=p.d/200+.005, t=Math.random(), vert=k%2===0; const lo=(vert?R.z0:R.x0)+w+.005, hi=(vert?R.z1:R.x1)-w-.005; if (hi<lo) return null;
      let u=t<.3?lo:t<.6?hi:rnd(lo,hi); if (t>.8&&placed.length) { const q=placed[Math.floor(Math.random()*placed.length)].b; u=Math.random()<.5?(vert?q.z1:q.x1)+w+.01:(vert?q.z0:q.x0)-w-.01; if(u<lo||u>hi) return null; }
      if (k===0) {x=R.x0+d;z=u;} else if (k===2) {x=R.x1-d;z=u;} else if (k===1) {x=u;z=R.z0+d;} else {x=u;z=R.z1-d;} }
    else { r=[0,90,180,270][Math.floor(Math.random()*4)]; if (tv&&/^sofa/.test(p.k)&&Math.random()<.6) r=(tv.r+180)%360; const q=r%180, w=(q?p.d:p.w)/200, d=(q?p.w:p.d)/200; if (R.x1-R.x0<2*w||R.z1-R.z0<2*d) return null; x=rnd(R.x0+w,R.x1-w); z=rnd(R.z0+d,R.z1-d); if (Math.random()<.35) x=Math.random()<.5?R.x0+w+.005:R.x1-w-.005; if (Math.random()<.35) z=zone.hug[1]&&Math.random()<.5?R.z0+d+.005:R.z1-d-.005; }
    const its=pose(g,x,z,r), bs=its.map(boxOf);
    for (let n=0;n<bs.length;n++) { const b=bs[n]; if (!inside(b)) return null; const lap=o=>boxHit(b,o)&&Math.min(b.y1,o.y1)-Math.max(b.y0,o.y0)>2; if (hard.some(o=>!(o.soft&&(LOOSE.includes(p.k)||o.hold.includes(p.id)))&&lap(o))||fixed.some(lap)||placed.some(q=>lap(q.b))) return null; }
    let sc=Math.random()*.5-(wall&&free?.8:0); const b=bs[0], edge=[b.x0-R.x0,b.z0-R.z0,R.x1-b.x1,R.z1-b.z1].filter((v,k)=>zone.hug[k]&&v<.08).length; sc+=edge*.5*(free?.6:1);
    for (const w of env.windows) if (boxHit({x0:b.x0-.12,x1:b.x1+.12,z0:b.z0-.12,z1:b.z1+.12},w)) { if (w.slide) sc-=1.6; else if (p.h>w.sill*100+45) sc-=1.4; }
    if (tv&&/^sofa/.test(p.k)) { const a=r*Math.PI/180, dx=tv.x-x, dz=tv.z-z, L=Math.hypot(dx,dz); sc+=(dx*Math.sin(a)+dz*Math.cos(a))/L*1.6; if (L>1.8&&L<4) sc+=.6; }
    // 소파·책상·수납장 앞은 비워 둠(먼저 놓은 가구의 앞자리도 함께 확인)
    const front=frontOf({...p,x,z,r}); if (front&&placed.some(q=>q.g!==g&&boxHit(front,q.b,.1))) sc-=/^sofa/.test(p.k)?3:.9;
    for (const q of placed) if (q.main&&q.g!==g) { const f=frontOf(q.it); if (f&&bs.some(o=>boxHit(f,o,.1))) sc-=/^sofa/.test(q.it.k)?3:.9; }
    if (/^sofa/.test(p.k)) for (const q of placed) if (/^sofa/.test(q.it.k)) { const D=Math.hypot(q.it.x-x,q.it.z-z); sc+=D<2.6?1:-1; }
    return {its,bs,sc}; }
  // 문에서부터 폭 55cm로 걸어갈 수 있는 면적과 가구 도달 여부
  function walkable(placed) { const c=.1, nx=Math.ceil((R.x1-R.x0)/c), nz=Math.ceil((R.z1-R.z0)/c), rad=.27, obs=[...fixed,...placed.map(q=>q.b)].filter(b=>b.y0<150&&b.y1>12); const ok=new Uint8Array(nx*nz);
    for (let i=0;i<nx;i++) for (let j=0;j<nz;j++) { const x=R.x0+(i+.5)*c,z=R.z0+(j+.5)*c; ok[i*nz+j]=obs.some(b=>x>b.x0-rad&&x<b.x1+rad&&z>b.z0-rad&&z<b.z1+rad)?0:1; }
    const Q=[]; if (!zone.hug[1]) { for (let i=0;i<nx;i++) if (ok[i*nz]) { Q.push(i*nz); ok[i*nz]=2; } } // 거실은 주방·복도 쪽이 모두 열려 있음
    else { const sx=zone.start[0]*s, sz=zone.start[1]*s; let st=-1,bd=.8; for (let i=0;i<nx;i++) for (let j=0;j<nz;j++) if (ok[i*nz+j]) { const D=Math.hypot(R.x0+(i+.5)*c-sx,R.z0+(j+.5)*c-sz); if (D<bd){bd=D;st=i*nz+j;} } if (st>=0) { Q.push(st); ok[st]=2; } }
    if (!Q.length) return {area:0,miss:placed.length}; let cnt=0; while (Q.length) { const k=Q.pop(), i=Math.floor(k/nz), j=k%nz; cnt++; for (const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]) { const u=i+a,v=j+b; if (u>=0&&v>=0&&u<nx&&v<nz&&ok[u*nz+v]===1) { ok[u*nz+v]=2; Q.push(u*nz+v); } } }
    let miss=0; for (const q of placed) if (q.main) { let near=false; for (let i=0;i<nx&&!near;i++) for (let j=0;j<nz;j++) if (ok[i*nz+j]===2) { const x=R.x0+(i+.5)*c,z=R.z0+(j+.5)*c; if (x>q.b.x0-.45&&x<q.b.x1+.45&&z>q.b.z0-.45&&z<q.b.z1+.45) { near=true; break; } } if (!near) miss++; }
    return {area:cnt*c*c,miss}; }
  const rank=g=>/^(bed|bedlow|bunk|loft)$/.test(g.p.k)?9:WALLKIND.includes(g.p.k)?3+g.p.w/100:g.p.w*g.p.d/1e4;
  const found=[], total=150, t0=performance.now();
  for (let t=0;t<total&&performance.now()-t0<9000;t++) { const placed=[]; let sum=0, fail=false;
    // 벽에 붙일 가구를 먼저 놓는 순서와 큰 가구를 먼저 놓는 순서를 번갈아 시도
    const order=t%3===0?groups:[...groups].sort((a,b)=>rank(b)-rank(a)+(Math.random()-.5)*.5);
    for (const g of order) { let best=null; for (let k=0;k<110;k++) { const c=candidate(g,placed); if (c&&(!best||c.sc>best.sc)) best=c; } for (let k=0;k<500&&!best;k++) best=candidate(g,placed,true); if (!best) { fail=true; break; } sum+=best.sc; best.its.forEach((it,n)=>placed.push({it,b:best.bs[n],g,main:n===0})); }
    if (!fail) { const w=walkable(placed); found.push({items:placed.map(q=>q.it),area:w.area,miss:w.miss,score:sum/groups.length*2.2+w.area*.9-w.miss*2.5}); }
    if (t%3===2) { onProgress?.((t+1)/total); await new Promise(r=>setTimeout(r)); } }
  found.sort((a,b)=>b.score-a.score); const out=[], big=groups.slice(0,3).map(g=>g.p.id);
  const pos=(f,id)=>f.items.find(i=>i.id===id);
  for (const f of found) { if (out.length>=n) break; if (out.every(o=>big.reduce((a,id)=>{ const p=pos(o,id),q=pos(f,id); return a+Math.min(1.5,Math.hypot(p.x-q.x,p.z-q.z))+(p.r!==q.r?.4:0); },0)>1.1)) out.push(f); }
  return { groups:groups.length, list:out, now:walkable(groups.flatMap(g=>[g.p,...g.kids.map(k=>k.c)].map((it,n)=>({it,b:boxOf(it),g,main:n===0})))).area };
}
