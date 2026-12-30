/* 휴대폰 화면 (두 앱이 같은 파일을 씁니다): 가로로 긴 집을 세로로 돌려 화면에 꽉 차게 맞추고, 메뉴를 접고, 아래 창을 끌어 키웁니다
   집을 맞추는 계산은 위쪽 메뉴와 아래 카드가 가리는 만큼을 뺀 자리에 합니다. 손으로 화면을 움직이기 전까지는 창이 열리고 닫힐 때 다시 맞춥니다 */
const PH=(()=>{
  let X=null, auto3=null, auto2=null; const $q=s=>document.querySelector(s), B=document.body.classList, RD=Math.PI/180, NAME={move:'배치',add:'가구 추가',list:'가구 목록',check:'점검',set:'설정'};
  const phone=()=>innerWidth<=900&&innerWidth<innerHeight*1.25, wide=()=>{ const b=X.box(); return b.X1-b.X0>(b.Z1-b.Z0)*1.12; };
  const on=()=>!!X&&phone()&&!X.hidden(), turn=()=>on()&&wide()&&!X.opts.flat?1:0;
  // 메뉴와 카드가 가리는 높이(px)
  function inset(v){ const s=X.stage.getBoundingClientRect(), t=$q('.tb').getBoundingClientRect(), ap=$q('#apbar')?.getBoundingClientRect(), c=$q('#rcard').getBoundingClientRect(); return { W:s.width, H:s.height, top:B.contains('big')?14:Math.max(0,Math.max(t.bottom,ap?.height?ap.bottom:0)-s.top)+4, bot:v==='3d'&&c.height&&X.view()==='3d'?Math.max(0,s.bottom-c.top)+4:12 }; }
  function up(){ const u=turn()?[-1,0,0]:[0,0,-1], c=X.ortho, p=X.pan2; if(c.up.x===u[0]) return; c.up.set(...u); p._quat.setFromUnitVectors(c.up,new T.Vector3(0,1,0)); p._quatInverse.copy(p._quat).invert(); }
  // 도면: 아래로 내려다보는 카메라를 r 이 꽉 차게
  function flat(r){ up(); const {W,H,top,bot}=inset('2d'), k=turn(), w=r.x1-r.x0, h=r.z1-r.z0, c=X.ortho, px=Math.min(W*.96/(k?h:w),(H-top-bot)*.97/(k?w:h)), off=(top-bot)/2/px, x=(r.x0+r.x1)/2-(k?off:0), z=(r.z0+r.z1)/2-(k?0:off);
    c.zoom=px*(c.right-c.left)/W; c.position.set(x,20,z); X.pan2.target.set(x,0,z); c.updateProjectionMatrix(); X.pan2.update(); }
  // 3D: 상자 여덟 모서리가 빈자리에 꽉 차도록 거리와 가운데를 몇 번 고쳐 맞춤
  function solid(r,el,tall){ const {W,H,top,bot}=inset('3d'), P=X.persp, t=X.orb.target, az=turn()*Math.PI/2, uw=1.92, y1=1-2*top/H, y0=-1+2*bot/H, uh=(y1-y0)*.98, v=new T.Vector3(); t.set((r.x0+r.x1)/2,0,(r.z0+r.z1)/2); let D=20; el*=RD;
    for(let n=0;n<14;n++){ P.position.set(t.x+Math.sin(az)*Math.cos(el)*D,Math.sin(el)*D,t.z+Math.cos(az)*Math.cos(el)*D); P.lookAt(t); P.updateMatrixWorld(true); let a=1e9,b=-1e9,c=1e9,d=-1e9;
      for(const x of [r.x0,r.x1]) for(const z of [r.z0,r.z1]) for(const y of [0,tall]){ v.set(x,y,z).project(P); a=Math.min(a,v.x); b=Math.max(b,v.x); c=Math.min(c,v.y); d=Math.max(d,v.y); }
      const s=Math.max((b-a)/uw,(d-c)/uh), q=D*Math.tan(P.fov*RD/2), mx=(a+b)/2*q*P.aspect, my=((c+d)/2-(y0+y1)/2)*q/Math.sin(el); t.x+=Math.cos(az)*mx-Math.sin(az)*my; t.z+=-Math.sin(az)*mx-Math.cos(az)*my; D=Math.min(150,Math.max(1.2,D*s)); }
    P.position.set(t.x+Math.sin(az)*Math.cos(el)*D,Math.sin(el)*D,t.z+Math.cos(az)*Math.cos(el)*D); X.orb.update(); }
  const all=(m=0)=>{ const b=X.box(); return {x0:b.X0-m,x1:b.X1+m,z0:b.Z0-m,z1:b.Z1+m}; };
  const mark=()=>{ const t=$q('#tturn'); if(t) t.hidden=!wide(); };
  function home(){ if(!X) return; auto2=auto3=null; if(!on()) return up(); mark(); auto2=()=>flat(all(.2)); auto3=()=>solid(all(),B.contains('big')?74:64,1.1); refit(); }
  function zone(r){ if(!on()) return; const low=(turn()?r.x1-r.x0:r.z1-r.z0)<3.2, q={x0:r.x0-.3,x1:r.x1+.3,z0:r.z0-.3,z1:r.z1+.3}; auto2=()=>flat(q); auto3=()=>solid(q,low?78:60,1.1); refit(); }
  function full(el){ if(!on()) return false; auto3=()=>solid(all(),Math.min(el,89.5),1.1); refit(); return true; }
  function refit(){ if(!on()) return; mark(); auto2?.(); auto3?.(); X.draw(); }
  // 화면에서 본 왼쪽·오른쪽·위·아래를 집의 방향으로 바꿈
  function dir(x,z){ const k=X.view()==='3d'?((Math.round(VW.sph().az/(Math.PI/2))%4)+4)%4:X.view()==='2d'?turn():0; return k===1?[z,-x]:k===2?[-x,-z]:k===3?[-z,x]:[x,z]; }
  function big(v){ if(!v&&!B.contains('big')) return false; B.toggle('big',v); B.remove('topen'); if(v) $q('#side').classList.remove('open'); refit(); return true; }
  const tab=t=>{ $q('#side-t').textContent=NAME[t]; };
  function tall(v){ const s=$q('#side'); s.classList.toggle('tall',v); $q('#side-grow').textContent=v?'작게':'크게'; }
  function init(o){ X=o; const S=$q('#side'), nav=S.querySelector('.tabs');
    for(const [c,k] of [[X.orb,3],[X.pan2,2]]){ let was=null; const at=()=>[...c.object.position.toArray(),...c.target.toArray(),c.object.zoom]; c.addEventListener('start',()=>{ was=at(); }); c.addEventListener('end',()=>{ if(was&&at().some((v,i)=>Math.abs(v-was[i])>.002)) k===3?auto3=null:auto2=null; }); }
    $q('.tools').addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return; if(b.id==='tfold'){ const v=B.toggle('topen'); b.setAttribute('aria-expanded',v); return; } B.remove('topen'); $q('#tfold').setAttribute('aria-expanded',false); if(b.id==='tbig') big(true); if(b.id==='tturn'){ X.opts.flat=!X.opts.flat; X.save(); home(); } });
    $q('#bigx').addEventListener('click',()=>big(false));
    $q('#side-grow').addEventListener('click',()=>tall(!S.classList.contains('tall'))); S.addEventListener('focusin',e=>{ if(phone()&&/search|text|number|url/.test(e.target.type||'')) tall(true); });
    new MutationObserver(()=>{ if(!S.classList.contains('open')&&S.classList.contains('tall')) tall(false); }).observe(S,{attributes:true,attributeFilter:['class']});
    let g=null; nav.addEventListener('pointerdown',e=>{ if(!phone()||e.target.closest('button')) return; g={y:e.clientY,h:S.offsetHeight}; nav.setPointerCapture(e.pointerId); S.style.transition='none'; });
    nav.addEventListener('pointermove',e=>{ if(g) S.style.height=Math.min(S.parentElement.offsetHeight*.92,Math.max(70,g.h+g.y-e.clientY))+'px'; });
    const end=e=>{ if(!g) return; const h=S.offsetHeight, H=innerHeight, d=g.y-e.clientY; g=null; S.style.transition=S.style.height=''; if(Math.abs(d)<6) tall(!S.classList.contains('tall')); else if(h<H*.24){ tall(false); S.classList.remove('open'); } else tall(h>H*.52); }; nav.addEventListener('pointerup',end); nav.addEventListener('pointercancel',end);
    // 휴대폰에서는 배치안 고르기를 점 세 개 메뉴 안에 넣음
    $q('#plan-menu').addEventListener('click',()=>{ const P=$q('#pop'), m=$q('#plan-select'); if(!phone()||P.hidden) return; const l=document.createElement('label'), s=m.cloneNode(true); s.removeAttribute('id'); s.removeAttribute('aria-label'); s.value=m.value; l.append('보고 있는 배치안',s); P.querySelector('h2').after(l); s.addEventListener('change',e=>{ e.stopPropagation(); m.value=s.value; P.querySelector('[data-p=x]').click(); m.dispatchEvent(new Event('change',{bubbles:true})); }); }); }
  return {init,home,zone,full,refit,dir,big,tab,turn,free3(){auto3=null;}};
})();
