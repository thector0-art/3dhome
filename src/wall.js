/* 도배·벽 색: 집 전체, 방, 벽 한 면마다 무늬와 색을 고릅니다
   house.wall=집 전체 색, house.wp={ p:집 전체 무늬, r:{방:{p,c}}, w:{면:{p,c}} }.  면 = 방_가로벽 1·0_벽 위치(도면 px)_방이 있는 쪽(-1·1)_맞닿은 벽으로 나뉜 순서
   집 전체를 바꿔도 사진대로 칠한 색·타일·TV 벽 석재(house.js 의 paint 등)는 남고, 방이나 벽을 따로 고르면 그 위에 덮어 바릅니다.
   벽 상자는 그대로 두고, 바른 면에만 얇은 판을 덧댑니다. 무늬는 흰 바탕에 그려 고른 색을 곱합니다 */
const WP=(()=>{
  let seed=7; const rn=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const base=(x,q,c='#fff')=>{ seed=7; x.fillStyle=c; x.fillRect(0,0,q,q); };
  const wrap=(q,fn)=>{ for(const i of [-q,0,q]) for(const j of [-q,0,q]) fn(i,j); }; // 이어 붙인 자리가 끊기지 않게
  const cloud=(x,q,n,a)=>{ for(let k=0;k<n;k++){ const u=rn()*q,v=rn()*q,r=q*(.06+rn()*.16),d=rn()<.5?'60,55,50':'255,255,255'; wrap(q,(i,j)=>{ if(u+i+r<0||u+i-r>q||v+j+r<0||v+j-r>q) return; const g=x.createRadialGradient(u+i,v+j,0,u+i,v+j,r); g.addColorStop(0,`rgba(${d},${a})`); g.addColorStop(1,`rgba(${d},0)`); x.fillStyle=g; x.fillRect(u+i-r,v+j-r,2*r,2*r); }); } };
  // m=무늬 한 장의 실제 크기(m)
  const PAT={
    plain:{n:'민무늬'},
    linen:{n:'직물',m:.5,draw:(x,q)=>{ base(x,q); for(let i=0;i<q;i+=3){ x.fillStyle=`rgba(70,60,50,${.03+rn()*.1})`; x.fillRect(i,0,1.4,q); x.fillStyle=`rgba(70,60,50,${.03+rn()*.1})`; x.fillRect(0,i,q,1.4); } }},
    plaster:{n:'회벽',m:1.6,draw:(x,q)=>{ base(x,q,'#f6f5f3'); cloud(x,q,150,.022); }},
    stripe:{n:'가는 줄',m:.32,draw:(x,q)=>{ base(x,q); x.fillStyle='rgba(50,50,60,.2)'; for(let i=0;i<8;i++) x.fillRect(i*q/8,0,q/64,q); }},
    wide:{n:'넓은 줄',m:.4,draw:(x,q)=>{ base(x,q); x.fillStyle='rgba(50,50,60,.13)'; x.fillRect(0,0,q/4,q); x.fillRect(q/2,0,q/4,q); }},
    herring:{n:'헤링본',m:.4,draw:(x,q)=>{ base(x,q); x.strokeStyle='rgba(50,45,40,.24)'; x.lineWidth=q/90; const w=q/4; for(let c=0;c<4;c++) for(let y=-w;y<q+w;y+=q/16){ x.beginPath(); x.moveTo(c*w,y+(c%2?0:w)); x.lineTo((c+1)*w,y+(c%2?w:0)); x.stroke(); } }},
    leaf:{n:'잎무늬',m:.5,draw:(x,q)=>{ base(x,q); const u=q/4; for(let a=0;a<4;a++) for(let b=0;b<2;b++) wrap(q,(i,j)=>{ x.save(); x.translate(a*u+u/2+i,b*2*u+(a%2?u:0)+u+j); x.rotate(a%2?.35:-.35); x.strokeStyle='rgba(45,60,50,.35)'; x.lineWidth=q/220; x.beginPath(); x.moveTo(0,u*.75); x.lineTo(0,-u*.7); x.stroke(); x.fillStyle='rgba(45,60,50,.2)'; for(let k=0;k<4;k++) for(const s of [-1,1]){ x.beginPath(); x.ellipse(s*u*.2,u*(.45-k*.32),u*.21,u*.085,-s*.7,0,7); x.fill(); } x.restore(); }); }},
    dot:{n:'물방울',m:.3,draw:(x,q)=>{ base(x,q); x.fillStyle='rgba(50,50,60,.2)'; const u=q/4; for(let i=0;i<4;i++) for(let j=0;j<4;j++){ x.beginPath(); x.arc(i*u+(j%2?u*.75:u*.25),j*u+u/2,u*.12,0,7); x.fill(); } }},
    slat:{n:'세로 우드',m:.24,draw:(x,q)=>{ base(x,q); const u=q/8; for(let i=0;i<8;i++){ const g=x.createLinearGradient(i*u,0,(i+1)*u,0); g.addColorStop(0,'rgba(30,20,10,.62)'); g.addColorStop(.14,'rgba(30,20,10,.12)'); g.addColorStop(.45,'rgba(30,20,10,0)'); g.addColorStop(.86,'rgba(30,20,10,.16)'); g.addColorStop(1,'rgba(30,20,10,.62)'); x.fillStyle=g; x.fillRect(i*u,0,u+.5,q); } }},
    brick:{n:'벽돌',m:.84,draw:(x,q)=>{ base(x,q,'#c9c6c1'); const h=q/12,w=q/4,g=q/110; for(let r=0;r<12;r++) for(let c=0;c<4;c++){ const v=Math.round(222+rn()*33), X0=c*w+(r%2?w/2:0); x.fillStyle=`rgb(${v},${v-3},${v-6})`; for(const o of [0,-q]) x.fillRect(X0+o+g/2,r*h+g/2,w-g,h-g); } }},
    concrete:{n:'콘크리트',m:1.8,draw:(x,q)=>{ base(x,q,'#efeeec'); cloud(x,q,150,.032); x.strokeStyle='rgba(40,40,40,.22)'; x.lineWidth=q/340; x.strokeRect(0,0,q,q); x.fillStyle='rgba(40,40,40,.3)'; for(const a of [.25,.75]) for(const b of [.25,.75]){ x.beginPath(); x.arc(a*q,b*q,q/110,0,7); x.fill(); } }},
  };
  const COL=[['#f7f5f1','웜 화이트'],['#efe6d3','아이보리'],['#d9dadb','연회색'],['#cdc3b4','그레이지'],['#d6bf9f','모래색'],['#f0dda2','버터'],['#e6c7c2','연분홍'],['#b4c2ac','세이지'],['#5f7564','짙은 초록'],['#bbcfdd','하늘색'],['#3f5272','남색'],['#b8694d','벽돌색'],['#bd9566','나무색'],['#585b60','짙은 회색']];
  const COLOR_ONLY=['bath1','bath2','util','pan2','balc'];   // 집 전체 무늬를 바르지 않는 곳
  const ALIAS={hall:'ldk'}, ROOMS=HOUSE.rooms.filter(r=>!ALIAS[r.id]), STONE=[1262,805,1178];   // STONE: TV 벽 석재가 붙은 벽 x, 시작, 끝
  const HEX=/^#[0-9a-f]{6}$/i, okF=f=>f&&Object.hasOwn(PAT,f.p)&&HEX.test(f.c);
  let X=null, hl=null, at={g:'',k:''}, mats=new Map(), undo=[], undoOf=null, live=false, spans=[];
  const wp=()=>X.house().wp||{}, S=()=>X.house().scale;
  const tex=p=>PAT[p].tex||=canvasTex(512,PAT[p].draw);
  const all=()=>({p:PAT[wp().p]?wp().p:'plain',c:X.house().wall});
  const idAt=(x,z)=>{ const r=HOUSE.rooms.find(r=>r.rects.some(([a,b,c,d])=>x>a&&x<c&&z>b&&z<d)); return r&&(ALIAS[r.id]||r.id); };
  /* 벽마다 양쪽에 어느 방이 있는지 나눔 (px). 벽 양쪽을 5cm 띄워 짚어 봄. t: 벽 두께(px), w: 벽(기둥은 null) */
  function split(walls){ const s=S(), out=[], cuts=hz=>HOUSE.rooms.flatMap(r=>r.rects.flatMap(q=>hz?[q[0],q[2]]:[q[1],q[3]])).concat(HOUSE.blocks.flatMap(q=>hz?[q[0],q[2]]:[q[1],q[3]]));
    const inBlock=(x,z)=>HOUSE.blocks.some(([a,b,c,d])=>x>a&&x<c&&z>b&&z<d), inWall=(x,z)=>walls.some(w=>{ const u=w.hz?x:z, v=w.hz?z:x; return u*s>w.a&&u*s<w.b&&Math.abs(v*s-w.fixed)<w.t/2; });
    const run=(hz,c,sd,t,a,b,w)=>{ const y=c+sd*(t/2+.05/s), T0=walls.filter(p=>p.hz!==hz&&(c+sd*(t/2+.15/s))*s>p.a&&(c+sd*(t/2+.15/s))*s<p.b).map(p=>p.px[hz?0:1]), L=[...new Set([a,...cuts(hz).concat(T0).filter(v=>v>a&&v<b),b])].sort((p,q)=>p-q), S0=[];   // T0: 이 쪽에서 맞닿은 벽. 그 앞뒤는 다른 면으로 봄
      for(let i=1;i<L.length;i++){ const u=(L[i-1]+L[i])/2, x=hz?u:y, z=hz?y:u; S0.push({a:L[i-1],b:L[i],i:T0.filter(v=>v<u).length,g:inBlock(x,z)||!w&&inWall(x,z)?null:idAt(x,z)||''}); }
      S0.forEach((q,i)=>{ if(q.g===''&&(q.b-q.a)*s<.16) q.g=S0[i-1]?.g||S0[i+1]?.g||''; });   // 모서리의 짧은 틈은 옆 방에 붙임
      for(const q of S0){ if(!q.g) continue; const l=out.at(-1); if(l&&l.w===w&&l.hz===hz&&l.c===c&&l.s===sd&&l.g===q.g&&l.i===q.i&&l.b===q.a) l.b=q.b; else out.push({hz,c,s:sd,t,a:q.a,b:q.b,g:q.g,i:q.i,w}); } };
    for(const w of walls){ const c=w.hz?w.px[1]:w.px[0], e=(w.t>=.2?.1:.06)-.001; for(const sd of [-1,1]) run(w.hz,c,sd,w.t/s,(w.a-e)/s,(w.b+e)/s,w); }
    for(const [a,b,c,d] of HOUSE.blocks){ run(false,a,-1,0,b,d,null); run(false,c,1,0,b,d,null); run(true,b,-1,0,a,c,null); run(true,d,1,0,a,c,null); }
    return out; }
  const keyOf=q=>[q.g,q.hz?1:0,q.c,q.s,q.i].join('_'), isStone=f=>!f.hz&&f.c===STONE[0]&&f.s===-1&&f.g==='ldk'&&(f.parts||[f]).some(q=>q.b>STONE[1]&&q.a<STONE[2]);
  // 방 안에서 보이는 벽면. 같은 줄에 있는 벽은 한 면으로 침
  function faces(g){ const out=new Map(); for(const q of spans){ if(g&&q.g!==g) continue; const k=keyOf(q), f=out.get(k)||{k,g:q.g,hz:q.hz,c:q.c,s:q.s,len:0,parts:[]}; f.parts.push(q); f.len+=(q.b-q.a)*S()-(q.w?.ops||[]).reduce((n,o)=>o.t==='glass'?n+o.b-o.a:n,0); out.set(k,f); } const L=[...out.values()].filter(f=>f.len>.35); let n=0; L.forEach(f=>{ f.n=isStone(f)?'TV 벽':'벽 '+ ++n; }); return L; }
  // 사진대로 칠한 색·타일 (house.js paint). 돌려주는 값: 한 면에 가장 넓게 칠한 것
  const painted=f=>{ const L={}; for(const [px,sd,a,b,col] of HOUSE.paint){ const hz=px[1]===px[3]; if(hz!==f.hz||(hz?px[1]:px[0])!==f.c||sd!==f.s||!f.parts.some(q=>a<q.b&&b>q.a)) continue; L[col]=(L[col]||0)+b-a; } if(isStone(f)) L[X.house().accent]=999; return Object.entries(L).sort((p,q)=>q[1]-p[1])[0]; };
  const setF=q=>wp().w?.[keyOf(q)]||wp().r?.[q.g];
  const mat=f=>{ const k=f.p+f.c; if(!mats.has(k)) mats.set(k,new T.MeshStandardMaterial({color:f.c,roughness:f.p==='slat'?.6:.95,...(f.p==='plain'?{}:{map:tex(f.p),emissiveMap:tex(f.p)}),emissive:f.c,emissiveIntensity:0})); return mats.get(k); };
  function build(){ const G=X.groups(), H=X.house().height, s=S(), a0=all(), old=X.blocks(); spans=split(G.map(q=>q.w)); for(const w of [...G,{paper:old}]) if(w.paper){ w.paper.children.forEach(o=>o.geometry.dispose()); if(w.full){ w.full.remove(w.paper); w.paper=null; } else w.paper.clear(); } mats.forEach(m=>m.dispose()); mats=new Map();
    for(const q of spans){ const own=setF(q), f=own||a0; if(!own&&(f.p==='plain'||COLOR_ONLY.includes(q.g))) continue; const E=q.w&&G.find(e=>e.w===q.w); if(E&&!E.paper) E.full.add(E.paper=new T.Group()); const to=E?E.paper:old;
      const m=mat(f), M=PAT[f.p].m||1, off=q.c*s+q.s*(q.t*s/2+(own?.007:.0015)), dir=q.hz?q.s:-q.s;   // 따로 바른 면은 칠한 색·타일(3~5mm) 위로, 집 전체 무늬는 그 아래로
      const put=(a,b,y0,y1)=>{ a=Math.max(a,q.a*s); b=Math.min(b,q.b*s); if(b-a<.004||y1-y0<.004) return; const g=new T.PlaneGeometry(b-a,y1-y0), u=(a+b)/2, v=(y0+y1)/2, uv=g.attributes.uv, ps=g.attributes.position; for(let i=0;i<uv.count;i++) uv.setXY(i,(ps.getX(i)+u*dir)/M,(ps.getY(i)+v)/M); const o=new T.Mesh(g,m); o.rotation.y=q.hz?(q.s>0?0:Math.PI):q.s*Math.PI/2; o.position.set(q.hz?u:off,v,q.hz?off:u); o.receiveShadow=true; to.add(o); };
      let p=q.a*s; for(const o of q.w?.ops||[]){ if(o.b<=q.a*s||o.a>=q.b*s) continue; put(p,o.a,0,H); p=o.b; if(o.t==='glass') continue; put(o.a,o.b,o.head||2.1,H); if(o.t==='win') put(o.a,o.b,0,o.sill); } put(p,q.b*s,0,H); }
    const st=X.stone(); if(st) st.visible=!wp().w?.[faces('ldk').find(isStone)?.k];
    const wm=X.wallMat(); wm.color.set(a0.c); wm.emissive.set(a0.c); mark(); X.draw(); }
  // 고른 면 표시
  function mark(){ if(!hl) return; hl.children.forEach(o=>o.geometry.dispose()); hl.clear(); const f=at.k&&faces(at.g).find(f=>f.k===at.k); if(!f) return; const H=X.house().height, s=S(), P=[]; for(const q of f.parts){ const y=q.c*s+q.s*(q.t*s/2+(isStone(f)?.03:.012)), v=(u,h)=>f.hz?[u,h,y]:[y,h,u]; const e=[[q.a*s,.02],[q.b*s,.02],[q.b*s,H-.01],[q.a*s,H-.01]]; for(let i=0;i<4;i++) P.push(...v(...e[i]),...v(...e[(i+1)%4])); }
    const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(P,3)); hl.add(new T.LineSegments(g,new T.LineBasicMaterial({color:'#2f5fe0',depthTest:false}))); hl.children[0].renderOrder=9; }
  // 고른 색보다 어둡게 보이지 않게 조금 밝힘. 햇빛·밤 조명 보기에서는 빛 계산 그대로, 처음 흰 벽도 그대로
  const glow=()=>{ const k=X.lit()?0:X.view()==='walk'?.35:.2; mats.forEach(m=>{ m.emissiveIntensity=k; }); const w=X.wallMat(); if(w) w.emissiveIntensity=X.house().wall===X.first().wall?0:k; };
  const active=()=>!!X&&X.open(), sync=()=>{ glow(); if(!hl||hl.visible===active()) return; hl.visible=active(); document.querySelector('#wpbtn').setAttribute('aria-pressed',active()); };
  // 화면에서 누른 벽이나 바닥
  function tap(ray,p){ const s=S(), h=ray.intersectObjects([...X.groups().filter(w=>w.full.visible).map(w=>w.full),X.blockBox()],true)[0];
    if(h&&(!p||h.distance<ray.ray.origin.distanceTo(p)+.05)){ const n=h.face.normal.clone().transformDirection(h.object.matrixWorld), hz=Math.abs(n.z)>.7; if(!hz&&Math.abs(n.x)<.7) return; const sd=Math.sign(hz?n.z:n.x), q=h.point, g=idAt((q.x+(hz?0:sd*.15))/s,(q.z+(hz?sd*.15:0))/s); if(!g) return; const c=(hz?q.z:q.x)/s, f=faces(g).filter(f=>f.hz===hz&&f.s===sd&&Math.abs(f.c-c)*s<.2).sort((a,b)=>Math.abs(a.c-c)-Math.abs(b.c-c))[0]; choose(g,f?.k||''); return; }
    const g=p&&idAt(p.x/s,p.z/s); if(g) choose(g,''); }
  function choose(g,k){ at={g,k}; mark(); X.render(); X.draw(); }
  function look(){ if(!at.g) return X.home(); if(X.view()!=='3d') return; const s=S(), L=ROOMS.find(r=>r.id===at.g).rects, b=[0,1,2,3].map(i=>Math[i<2?'min':'max'](...L.map(q=>q[i]))), f=at.k&&faces(at.g).find(f=>f.k===at.k); let az;
    if(f){ const A=Math.min(...f.parts.map(q=>q.a)), B=Math.max(...f.parts.map(q=>q.b)), i=f.hz?1:0, far=f.c+f.s*3/s; [b[1-i],b[3-i]]=[A,B]; if(f.s>0){ b[i]=f.c; b[i+2]=Math.min(b[i+2],far); } else { b[i+2]=f.c; b[i]=Math.max(b[i],far); } az=(f.hz?(f.s>0?0:Math.PI):f.s*Math.PI/2)+.3; }
    X.look({x0:b[0]*s,z0:b[1]*s,x1:b[2]*s,z1:b[3]*s},az,f?.62:undefined); }
  // 지금 고른 곳의 무늬·색. real: 아직 아무것도 바르지 않아 사진대로 만든 마감이 보이는 곳
  function cur(){ if(!at.g) return all(); const own=(at.k&&wp().w?.[at.k])||wp().r?.[at.g], L=faces(at.g), f=L.find(q=>q.k===at.k); if(at.k&&f&&isStone(f)&&!wp().w?.[at.k]) return {p:'plain',c:X.house().accent,real:1}; if(own) return own;
    const a=all(), base=COLOR_ONLY.includes(at.g)?{...a,p:'plain'}:a; const c=f?painted(f)?.[0]:L.filter(q=>!isStone(q)).map(q=>[q.len,painted(q)?.[0]]).filter(q=>q[1]).sort((p,q)=>q[0]-p[0])[0]?.[1]; return c?{p:'plain',c:HEX.test(c)?c:base.c,real:1}:base; }
  const keep=()=>{ const h=X.house(); if(undoOf!==h){ undo=[]; undoOf=h; } undo.push(JSON.stringify([h.wall,h.wp||null])); if(undo.length>30) undo.shift(); };
  function put(d){ const h=X.house(), {p,c}={...cur(),...d}, f={p,c}, w=h.wp={p:'plain',...h.wp,r:{...h.wp?.r},w:{...h.wp?.w}}; if(at.k) w.w[at.k]=f; else { for(const k in w.w) if(!at.g||k.startsWith(at.g+'_')) delete w.w[k]; if(at.g) w.r[at.g]=f; else { h.wall=f.c; w.p=f.p; w.r={}; } } build(); }
  const isSet=()=>at.k?!!wp().w?.[at.k]:at.g?!!wp().r?.[at.g]||Object.keys(wp().w||{}).some(k=>k.startsWith(at.g+'_')):!!X.house().wp||X.house().wall!==X.first().wall;
  function html(esc){ const L=at.g?faces(at.g):[]; if(at.k&&!L.some(f=>f.k===at.k)) at.k=''; if(undoOf!==X.house()){ undo=[]; undoOf=X.house(); } const f=cur(), me=L.find(q=>q.k===at.k);
    return `<label style="margin-top:0">바꿀 곳<select id="wpg"><option value="">집 전체</option>${ROOMS.map(r=>`<option value="${esc(r.id)}" ${r.id===at.g?'selected':''}>${esc(r.name)}</option>`).join('')}</select></label>
    ${at.g?`<div class="wpc" role="group" aria-label="벽 고르기"><button data-wf="" aria-pressed="${!at.k}">모든 벽</button>${L.map(q=>`<button data-wf="${esc(q.k)}" aria-pressed="${q.k===at.k}">${q.n}<small>${q.len.toFixed(1)}m</small></button>`).join('')}</div>`:''}<p class="note">${me?`파란 테두리로 표시한 ${me.n}만 바뀝니다.`:at.g?`이 방의 벽이 모두 바뀝니다${at.g==='ldk'?'(TV 벽 석재는 따로 고를 때만)':''}. 화면에서 벽을 누르면 한 면만 고를 수 있습니다.`:'사진대로 칠한 색과 타일, TV 벽 석재는 남습니다. 그곳은 방이나 벽을 골라 바꾸세요. 화면에서 벽을 눌러도 됩니다.'}</p>${f.real?'<p class="note">지금은 실제 우리집 마감입니다. 아래에서 고르면 그 위에 바릅니다.</p>':''}
    <h3>무늬</h3><div class="wpp" role="group" aria-label="무늬">${Object.entries(PAT).map(([k,p])=>`<button data-wp="${k}" aria-pressed="${!f.real&&k===f.p}"><i style="background-color:${esc(f.c)}${k==='plain'?'':`;background-image:url(${p.url||=tex(k).image.toDataURL('image/webp',.8)});background-size:${Math.round(p.m*110)}px`}"></i>${p.n}</button>`).join('')}</div>${at.g?'':'<p class="note">욕실, 발코니, 다용도실, 대피실에는 무늬 없이 색만 들어갑니다.</p>'}
    <h3>색</h3><div class="wps" role="group" aria-label="색">${COL.map(([c,n])=>`<button data-wc="${c}" aria-label="${n}" title="${n}" aria-pressed="${!f.real&&c===f.c.toLowerCase()}" style="background:${c}"></button>`).join('')}</div><label>직접 고르기<input id="wpin" type="color" value="${esc(f.c)}"></label>
    <div class="row"><button data-wx="undo" ${undo.length?'':'disabled'}>벽 되돌리기</button><button data-wx="off" ${isSet()?'':'disabled'}>${at.k?'이 벽만 바른 것 지우기':at.g?'이 방 원래 벽으로':'집 전체 원래 벽으로'}</button></div>`; }
  const done=()=>{ X.save(); X.render(); };
  function click(b){ const d=b.dataset; if(d.wf!==undefined){ choose(at.g,d.wf); look(); } else if(d.wp||d.wc){ keep(); put(d.wp?{p:d.wp}:{c:d.wc}); done(); } else if(d.wx==='undo'){ const s=undo.pop(); if(!s) return true; const h=X.house(); [h.wall,h.wp]=JSON.parse(s); build(); done(); }
    else if(d.wx==='off'){ keep(); const h=X.house(); if(!at.g){ h.wall=X.first().wall; h.wp=null; } else if(h.wp){ const w=h.wp={...h.wp,r:{...h.wp.r},w:{...h.wp.w}}; if(at.k) delete w.w[at.k]; else { delete w.r[at.g]; for(const k in w.w) if(k.startsWith(at.g+'_')) delete w.w[k]; } } build(); done(); } else return false; return true; }
  function input(t){ if(t.id!=='wpin') return; if(!live){ keep(); live=true; } put({c:t.value}); }
  function change(t){ if(t.id==='wpg'){ choose(t.value,''); look(); } else if(t.id==='wpin'){ if(!live) input(t); live=false; done(); } }
  // 받은 값: 아는 무늬·색·방만 새로 담음
  function clean(o){ if(!o||typeof o!=='object') return null; const pick=f=>({p:f.p,c:f.c}), out={p:typeof o.p==='string'&&Object.hasOwn(PAT,o.p)?o.p:'plain',r:{},w:{}}, ids=(m,n)=>m&&typeof m==='object'?Object.entries(m).slice(0,n):[], ok=g=>ROOMS.some(r=>r.id===g); for(const [g,f] of ids(o.r,40)) if(ok(g)&&okF(f)) out.r[g]=pick(f);
    for(const [k,f] of ids(o.w,300)){ const m=k.match(/^([a-z0-9]+)_[01]_\d{1,4}_-?1_\d$/); if(m&&ok(m[1])&&okF(f)) out.w[k]=pick(f); } return out; }
  function init(o){ X=o; hl=new T.Group(); hl.visible=false; X.scene.add(hl); }
  return { init, build, html, click, input, change, tap, active, sync, clean, faces, choose, keep, get at(){return at}, get spans(){return spans}, PAT };
})();
