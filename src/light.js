/* 햇빛·조명 보기 (두 앱이 같은 파일을 씁니다)
   햇빛: 날짜·시각으로 해의 방향을 계산해 창문으로 들어오는 빛을 그립니다. 앞 동·나무·커튼은 계산하지 않습니다.
   조명: 방마다 켜고 끌 수 있고, 빛이 벽을 통과하지 않게 방별로 닿는 자리를 미리 계산합니다. 단위는 m */
const LX = (() => {
  const RD=Math.PI/180, N=160, GRID=4, MAX=GRID*GRID, SEASON=[['w','겨울 (12월 하순)',355],['e','봄·가을 (3·9월)',80],['s','여름 (6월 하순)',172],['now','오늘',0]];
  const FACE=[[180,'남쪽'],[157.5,'남남동쪽'],[135,'남동쪽'],[90,'동쪽'],[202.5,'남남서쪽'],[225,'남서쪽'],[270,'서쪽'],[0,'북쪽'],[45,'북동쪽'],[315,'북서쪽']], DIR=['북','북동','동','남동','남','남서','서','북서'];
  const KS=[[2700,'전구색','#ffbf7d'],[4000,'주백색','#ffe2bd'],[6500,'주광색','#eef4ff']];
  const LAT=37.2, LON=127.07; // 동탄. 우리나라 안에서는 해의 높이 차이가 몇 도 안 됩니다
  let X=null, H=null, solids=[], pts=[], shade=null, pool=[], fixtures=[], built=false, playing=0, rep=null, repKey='', tiles=[], lastLamps='';
  const st=()=>X.opts.lx, on=()=>!!(X&&st().on&&X.view()!=='2d');
  const cfg=()=>{ const h=X.house(); const c=h.lx||={}; c.face??=180; c.off||={}; c.k||=2700; c.b||=100; return c; };
  const doy=()=>{ const q=SEASON.find(s=>s[0]===st().d)||SEASON[0]; if(q[2]) return q[2]; const n=new Date(); return Math.round((n-new Date(n.getFullYear(),0,0))/864e5); };
  /* 해의 방위(북=0, 시계 방향)와 높이(도). t는 한국 시각 */
  function sunAt(t,n=doy()){ const B=2*Math.PI*(n-81)/364, eot=9.87*Math.sin(2*B)-7.53*Math.cos(B)-1.5*Math.sin(B), dec=23.45*Math.sin(2*Math.PI*(284+n)/365)*RD, sol=t+(LON-135)*4/60+eot/60, w=(sol-12)*15*RD, L=LAT*RD;
    const sh=Math.sin(L)*Math.sin(dec)+Math.cos(L)*Math.cos(dec)*Math.cos(w), alt=Math.asin(sh), az=Math.atan2(-Math.cos(dec)*Math.sin(w),Math.sin(dec)*Math.cos(L)-Math.cos(dec)*Math.sin(L)*Math.cos(w)); return {alt:alt/RD,az:(az/RD+360)%360}; }
  const vec=s=>{ const F=cfg().face, a=(s.az-F)*RD, c=Math.cos(s.alt*RD); return [-Math.sin(a)*c,Math.sin(s.alt*RD),Math.cos(a)*c]; }; // 도면 아래쪽(+z)이 F 방향
  const edge=up=>{ let a=up?3:12,b=up?12:22; for(let i=0;i<24;i++){ const m=(a+b)/2; (sunAt(m).alt>-.83)===up?b=m:a=m; } return a; };
  const hm=t=>{ const m=Math.round(t*60); return `${Math.floor(m/60)}:${String(m%60).padStart(2,'0')}`; };
  const passes=o=>o.t==='open'||o.t==='slide'||o.t==='glass'||(o.t==='door'&&!o.entry&&!o.shut);

  /* 집이 바뀌면 다시 부름: walls(벽·개구부), rooms(방), lamps(천장등 자리) */
  function build(h){ H=h; repKey=''; tiles=[]; lastLamps=''; solids=[];
    if(shade){ X.scene.remove(shade); } shade=new T.Group(); const M=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:T.DoubleSide}), bx=(x0,x1,y0,y1,z0,z1)=>{ if(x1-x0<.004||z1-z0<.004||y1-y0<.004) return; const o=new T.Mesh(UB,M); o.scale.set(x1-x0,y1-y0,z1-z0); o.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2); o.castShadow=true; o.raycast=()=>{}; shade.add(o); };
    for(const w of h.walls){ const e=w.t/2, seg=(a,b,y0,y1)=>w.hz?bx(a,b,y0,y1,w.fixed-e,w.fixed+e):bx(w.fixed-e,w.fixed+e,y0,y1,a,b), sol=(a,b)=>{ if(b-a>.005) solids.push(w.hz?[a,w.fixed-e,b,w.fixed+e]:[w.fixed-e,a,w.fixed+e,b]); }; let p=w.a-e*(w.e0??1), q=p; const z=w.b+e*(w.e1??1);
      for(const o of w.ops){ const win=o.t==='win', thru=win||passes(o); if(!thru) continue; seg(p,o.a,0,h.H); p=o.b; if(o.t!=='open'){ seg(o.a,o.b,Math.min(o.head||2.1,h.H),h.H); if(win) seg(o.a,o.b,0,o.sill||0); } if(!win){ sol(q,o.a); q=o.b; } }
      seg(p,z,0,h.H); sol(q,z); }
    for(const r of h.rooms) for(const [a,b,c,d] of r.rects) bx(a-.1,c+.1,h.H+.005,h.H+.03,b-.1,d+.1);
    X.scene.add(shade); fixtures=[]; X.ceil().traverse(o=>{ if(o.isMesh&&o.material.emissiveIntensity&&o.material.emissive?.getHex()){ o.material=o.material.clone(); fixtures.push({m:o.material,e:o.material.emissiveIntensity,l:null,x:o.position.x,z:o.position.z}); } });
    for(const f of fixtures) f.l=h.lamps.slice().sort((a,b)=>Math.hypot(a.x-f.x,a.z-f.z)-Math.hypot(b.x-f.x,b.z-f.z))[0]?.id; }

  /* 조명이 닿는 자리: 등마다 도면 위에서 벽에 가리는지 계산해 그림 한 장에 모아 둠 */
  const data=new Uint8Array(N*N*MAX*4); let tex=null; const uMap={value:null}, uBox={value:null};
  function hook(){ tex=new T.DataTexture(data,N*GRID,N*GRID); tex.magFilter=tex.minFilter=T.LinearFilter??1006; uMap.value=tex; tex.needsUpdate=true; uBox.value=new T.Vector4(0,0,1,1); let P=T.MeshStandardMaterial.prototype; while(!Object.hasOwn(P,'onBeforeCompile')) P=Object.getPrototypeOf(P);
    P.onBeforeCompile=function(s){ if(!this.isMeshStandardMaterial) return; s.uniforms.lxMap=uMap; s.uniforms.lxBox=uBox; s.fragmentShader=s.fragmentShader.replace('#include <lights_pars_begin>',`#include <lights_pars_begin>
      #if NUM_POINT_LIGHTS > 0
      uniform sampler2D lxMap; uniform vec4 lxBox;
      void lxInfo(const in PointLight src,const in vec3 gp,out IncidentLight li,const in vec3 gn){ PointLight pl=src; float id=floor(pl.decay/10.); pl.decay-=id*10.; getPointLightInfo(pl,gp,li);
        if(id>.5){ mat3 R=mat3(viewMatrix); vec3 p=cameraPosition+gp*R+(gn*R)*.1; vec2 q=clamp((p.xz-lxBox.xy)/lxBox.zw,.005,.995); float n=id-1.; li.color*=texture2D(lxMap,(q+vec2(mod(n,${GRID}.),floor(n/${GRID}.)))/${GRID}.).r; } }
      #define getPointLightInfo(a,b,c) lxInfo(a,b,c,geometryNormal)
      #endif`); }; }
  function tile(n,x,z){ const key=[x.toFixed(2),z.toFixed(2)].join(); if(tiles[n]===key) return false; tiles[n]=key; const b=uBox.value, buf=new Float32Array(N*N), near=solids.filter(r=>r[0]<x+9&&r[2]>x-9&&r[1]<z+9&&r[3]>z-9);
    for(let j=0;j<N;j++) for(let i=0;i<N;i++){ const px=b.x+(i+.5)/N*b.z, pz=b.y+(j+.5)/N*b.w, dx=px-x, dz=pz-z; if(dx*dx+dz*dz>81) continue; let hit=false; for(const r of near){ let t0=0,t1=1; if(Math.abs(dx)<1e-6){ if(x<=r[0]||x>=r[2]) continue; } else { const a=(r[0]-x)/dx,c=(r[2]-x)/dx; t0=Math.max(t0,Math.min(a,c)); t1=Math.min(t1,Math.max(a,c)); } if(Math.abs(dz)<1e-6){ if(z<=r[1]||z>=r[3]) continue; } else { const a=(r[1]-z)/dz,c=(r[3]-z)/dz; t0=Math.max(t0,Math.min(a,c)); t1=Math.min(t1,Math.max(a,c)); } if(t0<t1-1e-6&&t0>.0001){ hit=true; break; } } if(!hit) buf[j*N+i]=1; }
    const ox=(n%GRID)*N, oz=Math.floor(n/GRID)*N; for(let j=0;j<N;j++) for(let i=0;i<N;i++){ let s=0,k=0; for(let v=-1;v<=1;v++) for(let u=-1;u<=1;u++){ const p=i+u,q=j+v; if(p>=0&&q>=0&&p<N&&q<N){ s+=buf[q*N+p]; k++; } } const o=((oz+j)*N*GRID+ox+i)*4; data[o]=s/k*255; data[o+3]=255; } return true; }
  const LK=['uplight','floorlamp','tlamp','walllamp','pendant'], LP={uplight:4.2,floorlamp:3,tlamp:1.4,walllamp:1.8,pendant:1.6};
  const itemLamps=()=>X.items().filter(i=>LK.includes(i.k)).sort((a,b)=>LK.indexOf(a.k)-LK.indexOf(b.k)).slice(0,MAX-lampsR().length), lampsR=()=>H.lamps.slice(0,11);
  const lampList=()=>[...lampsR().map(l=>({id:l.id,n:l.n,x:l.x,y:H.H-.35,z:l.z,p:l.p,room:1})),...itemLamps().map(i=>({id:'i:'+i.id,n:i.n,x:i.x+Math.sin(i.r*RD)*.3,y:Math.min(H.H-.3,((i.y||0)+i.h*(i.k==='pendant'?0:.95))/100+(i.k==='uplight'?.1:0)),z:i.z+Math.cos(i.r*RD)*.3,p:LP[i.k]}))];
  function lights(active){ const L=lampList(), c=cfg(); if(!built){ hook(); built=true; }
    const b=H.box, B=uBox.value; if(B.x!==b.X0-.3||B.y!==b.Z0-.3||B.z!==b.X1-b.X0+.6||B.w!==b.Z1-b.Z0+.6){ B.set(b.X0-.3,b.Z0-.3,b.X1-b.X0+.6,b.Z1-b.Z0+.6); tiles=[]; }
    while(pool.length<L.length){ const l=new T.PointLight('#fff',0,8,1.8); pool.push(l); X.scene.add(l); } let ch=false, sum=0, all=0; const col=(KS.find(k=>k[0]===c.k)||KS[0])[2];
    pool.forEach((l,n)=>{ const q=L[n]; l.visible=active&&!!q; if(!q||!active) return; const lit=!c.off[q.id]; ch=tile(n,q.x,q.z)||ch; l.position.set(q.x,q.y,q.z); l.color.set(q.room?col:'#ffc88e'); l.decay=1.8+(n+1)*10; l.intensity=lit?q.p*1.25*(q.room?c.b/100:1):0; if(q.room){ all+=q.p; if(lit) sum+=q.p*c.b/100; } });
    if(ch) tex.needsUpdate=true; for(const f of fixtures){ f.m.emissiveIntensity=active&&!c.off[f.l]?f.e*Math.max(.35,c.b/100)*1.4:active?0:.05; f.m.emissive.set(col); } return all?sum/all:0; }

  const ss=(a,b,v)=>{ const t=Math.min(1,Math.max(0,(v-a)/(b-a))); return t*t*(3-2*t); };
  /* 화면에 적용. 켜져 있지 않으면 false를 돌려주고 원래 밝기를 씀 */
  function apply(){ if(!X||!H) return false; const a=on(); if(shade) shade.visible=a; if(!a){ if(built) pool.forEach(l=>l.visible=false); fixtures.forEach(f=>{ f.m.emissiveIntensity=f.e; f.m.emissive.set('#fff4e2'); }); return false; }
    const {scene,sun,hemi}=X, w=X.view()==='walk', lamp=st().tab==='lamp', s=lamp?{alt:-20,az:300}:sunAt(st().t), day=ss(-7,14,s.alt), warm=1-ss(2,22,s.alt), d=vec({...s,alt:Math.max(2,s.alt)}), b=H.box, R=Math.hypot(b.X1-b.X0,b.Z1-b.Z0)/2+1.2, lit=lights(s.alt<0);
    sun.position.set(b.cx+d[0]*24,d[1]*24+1,b.cz+d[2]*24); sun.target.position.set(b.cx,1,b.cz); const c=sun.shadow.camera; if(c.right!==R||c.near!==.5){ c.left=c.bottom=-R; c.right=c.top=R; c.near=.5; c.far=50; c.updateProjectionMatrix(); }
    sun.castShadow=true; sun.intensity=s.alt>0?(1.2+4.6*ss(0,30,s.alt))*ss(-.5,4,s.alt):0; sun.color.set('#fff6e6').lerp(new T.Color('#ff9d52'),warm);
    hemi.intensity=.035+.10*lit+(w?.72:.5)*day; hemi.color.set(s.alt<0?'#bcc8e6':'#ffffff'); hemi.groundColor.set('#e6dccd'); scene.environmentIntensity=.02+.05*lit+(w?.34:.3)*day;
    scene.background.set('#1b212b').lerp(new T.Color('#e8b98f'),ss(-9,0,s.alt)).lerp(new T.Color(w?'#d5e4ec':'#e9eff2'),ss(1,14,s.alt)); return {night:s.alt<-4,tint:s.alt<-4?'#ffffff':'#'+new T.Color('#ffffff').lerp(new T.Color('#d98a55'),warm*.75).multiplyScalar(.45+.55*day).getHexString()}; }

  /* 방별로 바닥에 해가 드는 시간 */
  function report(){ const key=[doy(),cfg().face].join(); if(rep&&repKey===key) return rep; repKey=key; const T0=5,T1=20,Q=4,steps=(T1-T0)*Q+1, S=Array.from({length:steps},(_,i)=>{ const s=sunAt(T0+i/Q); return s.alt>1?vec(s):null; });
    const blocked=(x,z,v)=>{ for(const w of H.walls){ const o=w.hz?z:x, u=w.hz?x:z, dv=w.hz?v[2]:v[0], du=w.hz?v[0]:v[2]; if(Math.abs(dv)<1e-5) continue; const t=(w.fixed-o)/dv; if(t<=0) continue; const p=u+du*t, y=v[1]*t; if(p<w.a||p>w.b||y>H.H) continue; const q=w.ops.find(o=>p>o.a&&p<o.b); if(!q) return true; if(q.t==='open') continue; if(!(q.t==='win'||passes(q))||y<(q.t==='win'?q.sill||0:0)||y>(q.head||2.1)) return true; } return false; };
    const inside=(x,z)=>H.rooms.some(r=>r.rects.some(([a,b,c,d])=>x>=a&&x<=c&&z>=b&&z<=d));
    rep=(H.areas||H.rooms).filter(r=>r.sun!==false).map(r=>{ const P=[]; for(const [a,b,c,d] of r.rects) for(let x=a+.3;x<c-.15;x+=.45) for(let z=b+.3;z<d-.15;z+=.45) P.push([x,z]); const f=S.map(v=>{ if(!v||!P.length) return 0; let n=0; for(const [x,z] of P){ const t=H.H/v[1]; if(!inside(x+v[0]*t,z+v[2]*t)&&!blocked(x,z,v)) n++; } return n/P.length; });
      const lit=f.map((v,i)=>v>.012?i:-1).filter(i=>i>=0), pk=f.indexOf(Math.max(...f)); return {n:r.name,f,h:lit.length/Q,a:lit.length?T0+lit[0]/Q:0,b:lit.length?T0+lit.at(-1)/Q:0,pk:T0+pk/Q,m:f[pk]}; }); return rep; }

  /* ── 조작 창 ── */
  const E=()=>document.querySelector('#lx'), esc2=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
  const clock=t=>{ const m=Math.round(t*60/5)*5, h=Math.floor(m/60); return `${h<12?'오전':'오후'} ${h%12||12}:${String(m%60).padStart(2,'0')}`; };
  const say=()=>{ const s=sunAt(st().t); return s.alt>-.8?`해는 ${DIR[Math.round(s.az/45)%8]}쪽 하늘, 높이 ${Math.max(0,Math.round(s.alt))}°`:st().t<12?'해 뜨기 전입니다':'해가 졌습니다. 조명을 켠 모습입니다'; };
  function panel(){ const e=E(); e.hidden=!st().on||X.hidden()||X.view()==='2d'; document.querySelector('#lxbtn').setAttribute('aria-pressed',!!st().on&&X.view()!=='2d'); if(e.hidden) return; const c=cfg(), sunny=st().tab!=='lamp', open=e.querySelector('details')?.open, chip=(k,v,t,p)=>`<button data-${k}="${esc2(v)}" aria-pressed="${p}">${esc2(t)}</button>`;
    e.innerHTML=`<div class="lxh"><div class="seg" role="group" aria-label="빛 종류"><button data-lt="sun" aria-pressed="${sunny}">햇빛</button><button data-lt="lamp" aria-pressed="${!sunny}">밤 조명</button></div><button data-lx="fold">${st().fold?'펴기':'접기'}</button><button data-lx="x">끄기</button></div>`+(sunny?`
      <div class="lxt"><b id="lxc">${clock(st().t)}</b><span id="lxs">${say()}</span><button data-lx="play">${playing?'멈춤':'하루 재생'}</button></div><input id="lxr" type="range" min="4.5" max="22" step=".0833" value="${st().t}" aria-label="시각">
      <div class="lxm" ${st().fold?'hidden':''}><div class="lxp">${SEASON.map(([k,n])=>chip('ls',k,n,st().d===k)).join('')}</div><p class="note">해 뜸 ${hm(edge(true))}, 해 짐 ${hm(edge(false))}</p>
      <label>도면 아래쪽이 향하는 방향<select id="lxf">${FACE.map(([v,n])=>`<option value="${v}" ${v===c.face?'selected':''}>${n}</option>`).join('')}</select></label>
      <details ${open?'open':''}><summary>방마다 해가 드는 시간</summary>${open?repHTML():''}</details></div>`:`
      <div class="lxm" ${st().fold?'hidden':''}><div class="lxp">${chip('la','on','모두 켜기',false)}${chip('la','off','모두 끄기',false)}${itemLamps().length?chip('la','item','스탠드만',false):''}</div>
      <div class="lxp" role="group" aria-label="빛 색">${KS.map(([v,n])=>chip('lk',v,`${n} ${v}K`,c.k===v)).join('')}</div><label>천장등 밝기 <span id="lxbv">${c.b}%</span><input id="lxb" type="range" min="10" max="150" step="5" value="${c.b}"></label>
      <div class="lxp" role="group" aria-label="켤 조명">${lampList().map(l=>chip('ll',l.id,l.n,!c.off[l.id])).join('')}</div></div>`); }
  const repHTML=()=>`<div class="lxrep">${report().map(r=>`<div><b>${esc2(r.n)}</b><i>${r.f.map(v=>`<u style="opacity:${v>.012?Math.min(1,.3+v*2.2).toFixed(2):0}"></u>`).join('')}</i><span>${r.h?`${hm(r.a)}~${hm(r.b)}, ${hm(r.pk)}쯤 가장 많이`:'직접 드는 해가 없습니다'}</span></div>`).join('')}<p class="note">막대는 오전 5시부터 오후 8시까지입니다. 앞 동, 나무, 커튼은 계산하지 않아 실제보다 길게 나올 수 있습니다.</p></div>`;
  const live=()=>{ X.apply(); const c=document.querySelector('#lxc'); if(c){ c.textContent=clock(st().t); document.querySelector('#lxs').textContent=say(); } };
  function stop(){ if(playing){ cancelAnimationFrame(playing); playing=0; } }
  function play(){ const b=edge(true)-.4, e=edge(false)+.8; let p=performance.now(); if(st().t<b||st().t>e-.1) st().t=b; const f=n=>{ if(!on()||st().tab==='lamp'){ playing=0; return; } st().t=Math.min(e,st().t+(n-p)/1000*.95); p=n; const r=document.querySelector('#lxr'); if(r) r.value=st().t; live(); if(st().t>=e){ playing=0; X.save(); panel(); return; } playing=requestAnimationFrame(f); }; playing=requestAnimationFrame(f); }
  function show(tab){ stop(); st().on=true; st().tab=tab||st().tab||'sun'; if(X.view()==='2d') X.setView('3d'); X.apply(); X.save(); panel(); }
  function hide(){ stop(); st().on=false; X.apply(); X.save(); panel(); }
  function init(o){ X=o; const old=X.opts.night; X.opts.lx={on:false,tab:'sun',t:14,d:'w',...X.opts.lx}; X.opts.lx.on=false; if(old) X.opts.lx.tab='lamp'; X.opts.night=false;
    document.querySelector('#lxbtn').addEventListener('click',()=>on()?hide():show());
    const e=E(); e.addEventListener('click',ev=>{ const b=ev.target.closest('button'); if(!b) return; const d=b.dataset, c=cfg(); if(d.lt) return show(d.lt); if(d.lx==='x') return hide(); if(d.lx==='fold'){ st().fold=!st().fold; X.save(); return panel(); } if(d.lx==='play'){ playing?stop():play(); return panel(); }
      if(d.ls){ stop(); st().d=d.ls; } if(d.la) for(const l of lampList()) c.off[l.id]=d.la==='on'?0:d.la==='off'?1:l.room?1:0; if(d.lk) c.k=+d.lk; if(d.ll) c.off[d.ll]=c.off[d.ll]?0:1; X.apply(); X.save(); panel(); });
    e.addEventListener('input',ev=>{ const t=ev.target; if(t.id==='lxr'){ if(playing){ stop(); e.querySelector('[data-lx=play]').textContent='하루 재생'; } st().t=+t.value; live(); } if(t.id==='lxb'){ cfg().b=+t.value; document.querySelector('#lxbv').textContent=t.value+'%'; X.apply(); } });
    e.addEventListener('change',ev=>{ if(ev.target.id==='lxf'){ cfg().face=+ev.target.value; X.apply(); panel(); } X.save(); });
    e.addEventListener('toggle',ev=>{ const q=ev.target; if(q.tagName==='DETAILS'&&q.open&&!q.querySelector('.lxrep')) q.insertAdjacentHTML('beforeend',repHTML()); },true); }
  return { init, build, apply, panel, show, hide, on, sunAt, report, get state(){return st()}, fold(){ if(on()&&!st().fold){ st().fold=true; panel(); } }, back(){ if(X&&st().on&&!X.hidden()){ hide(); return true; } return false; } };
})();
