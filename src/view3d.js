/* 3D 시점 (두 앱이 같은 파일을 씁니다)
   기준은 늘 회전 조작이 움직이는 원근 카메라(persp) 하나이고, 투영 방식에 따라 그릴 때 쓸 카메라를 여기서 만들어 냅니다.
   iso=평행투영, p1·p2=카메라를 수평으로 두고 화면만 밀어 세로선을 곧게 유지(1점은 벽과 나란히), p3·free=보통 원근 */
const VW = (() => {
  const RD=Math.PI/180, MODES=[['free','기본'],['iso','아이소메트릭'],['p1','1점 투시'],['p2','2점 투시'],['p3','3점 투시']], BASE=42;
  const TIP={ free:'지금까지 쓰던 보기입니다.', iso:'멀고 가까운 차이 없이 같은 비율로 보입니다. 화각은 쓰지 않습니다.', p1:'벽을 정면으로 보고, 깊이 방향 선만 한 점으로 모입니다.', p2:'세로선이 모두 곧게 서고, 가로 두 방향이 각각 한 점으로 모입니다.', p3:'위에서 내려다보듯 세로선까지 모입니다.' };
  const SPOTS=[['plan','전체 평면 조감도'],['left','좌측 사선'],['right','우측 사선'],['front','정면'],['back','후면'],['top','천장에서 수직으로'],['living','거실 중심'],['kitchen','주방 중심']];
  let X=null, isoC=null, lens=null, focus=null;
  const S=()=>X.opts.vw, V=v=>new T.Vector3(...v), clampN=(v,a,b)=>Math.min(b,Math.max(a,v));
  const tan=f=>Math.tan(f*RD/2), flatLens=()=>S().mode==='p1'||S().mode==='p2';
  function sph(){ const p=X.persp.position, t=X.orb.target, d=p.clone().sub(t), L=d.length()||1; return {az:Math.atan2(d.x,d.z),el:Math.asin(clampN(d.y/L,-1,1)),L}; }
  function pose(az,el,L,t){ if(t) X.orb.target.copy(t); const q=X.orb.target; el=clampN(el,.02,flatLens()?58*RD:Math.PI/2-.002); X.persp.position.set(q.x+Math.sin(az)*Math.cos(el)*L,q.y+Math.sin(el)*L,q.z+Math.cos(az)*Math.cos(el)*L); X.orb.update(); X.moved?.(); X.draw(); }
  /* 지금 그릴 때 쓸 카메라 */
  function cam(){ const P=X.persp, m=S().mode, {L}=sph(), near=Math.max(.05,L*.015); if(Math.abs(P.near-near)>near*.2||P.far!==400){ P.near=near; P.far=400; P.updateProjectionMatrix(); }
    if(m==='free'||m==='p3') return P; const t=X.orb.target, h=L*tan(P.fov);
    if(m==='iso'){ const c=isoC, d=P.position.clone().sub(t).normalize(); c.position.copy(t).addScaledVector(d,60); c.up.set(0,1,0); c.lookAt(t); c.top=h; c.bottom=-h; c.right=h*P.aspect; c.left=-c.right; c.near=1; c.far=160; c.updateProjectionMatrix(); c.updateMatrixWorld(true); return c; }
    const {az}=sph(), yaw=m==='p1'?Math.round(az/(Math.PI/2))*Math.PI/2:az, c=lens; c.position.copy(P.position); c.rotation.set(0,yaw,0); c.updateMatrixWorld(true); const q=t.clone().applyMatrix4(c.matrixWorldInverse.copy(c.matrixWorld).invert()), dz=Math.max(.2,-q.z), k=near/dz, hw=h*P.aspect;
    c.near=near; c.far=400; c.projectionMatrix.makePerspective((q.x-hw)*k,(q.x+hw)*k,(q.y+h)*k,(q.y-h)*k,near,400); c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); return c; }
  function setFov(f){ const P=X.persp, {az,el,L}=sph(), k=tan(P.fov)/tan(f); P.fov=f; P.updateProjectionMatrix(); S().fov=f; pose(az,el,L*k); }   // 보이는 크기는 그대로, 원근감만 바뀜
  const fix=()=>{ if(!X||S().fov===BASE) { limits(); return; } const {az,el,L}=sph(); limits(); pose(az,el,L*tan(BASE)/tan(S().fov)); }; // 42도를 기준으로 잡은 거리 보정
  function limits(){ const o=X.orb; o.minPolarAngle=flatLens()?32*RD:0; o.maxPolarAngle=1.55; o.minDistance=.8; o.maxDistance=160; }
  function mode(m){ S().mode=m; limits(); const q=Math.PI/2, b=X.box(), t=X.orb.target; let {az,el,L}=sph(); if(t.y<-.5||t.y>3||t.x<b.X0||t.x>b.X1||t.z<b.Z0||t.z>b.Z1){ const w=whole(); focus=null; t.copy(w.t); L=w.L; } // 화면을 밀어 집이 벗어났으면 다시 가운데로
    if(m==='iso') pose(Math.PI/4+Math.round((az-Math.PI/4)/q)*q,Math.asin(1/Math.sqrt(3)),L); else if(m==='p1') pose(Math.round(az/q)*q,Math.min(el,40*RD),L); else if(m==='p2'){ const r=Math.round(az/q)*q; pose(Math.abs(az-r)<.2?r+.6:az,Math.min(el,38*RD),L); } else if(m==='p3'){ const r=Math.round(az/q)*q; pose(Math.abs(az-r)<.2?r+.6:az,Math.max(el,42*RD),L); } else X.home(); }
  const whole=()=>{ const b=X.box(), w=b.X1-b.X0, h=b.Z1-b.Z0, a=X.persp.aspect; return {t:V([b.cx,.4,b.cz]),L:Math.max(Math.hypot(w,h)*.5/Math.min(1,a)*1.02,h*.72)/tan(S().fov)}; };
  const roomView=r=>({t:V([(r.x0+r.x1)/2,.8,(r.z0+r.z1)/2]),L:Math.max((r.x1-r.x0)/Math.min(1,X.persp.aspect),r.z1-r.z0,2.6)*.72/tan(S().fov)});
  function goRoom(r,az,el){ const v=roomView(r), s=sph(); focus={x:v.t.x,z:v.t.z,r:Math.max(r.x1-r.x0,r.z1-r.z0)/2}; pose(az??s.az,el??clampN(s.el,30*RD,50*RD),v.L,v.t); }
  function goItem(i){ const s=sph(); focus={x:i.x,z:i.z,r:Math.max(i.w,i.d)/200}; pose(s.az,s.el,Math.max(i.w,i.d,i.h,60)/100*1.25/tan(S().fov),V([i.x,(i.y||0)/100+i.h/200,i.z])); }
  function goPoint(p){ const s=sph(); focus={x:p.x,z:p.z,r:1.2}; pose(s.az,s.el,Math.max(1.5,s.L*.6),V([p.x,Math.min(p.y,1.4),p.z])); }
  function spot(k){ const w=whole(), R=X.rooms(), r=k==='living'||k==='kitchen'?R.find(r=>r.type===k):null; if(r) goRoom(r,.45,40*RD); else if(k==='living'||k==='kitchen') return toast('이 집에는 그 공간이 없습니다'); else { focus=null; if(k==='top'&&flatLens()||k==='plan'&&flatLens()){ S().mode='p3'; limits(); } if((k==='plan'||k==='top')&&X.full?.(k==='top'?89.5:68)) return panel(); const [az,el]={plan:[0,68],left:[-45*RD,36],right:[45*RD,36],front:[0,14],back:[Math.PI,14],top:[0,89.9]}[k]; pose(az,el*RD,w.L*(k==='front'||k==='back'?.92:1),w.t); } panel(); }
  function height(h){ const t=X.orb.target, s=sph(), dy=h-t.y; pose(s.az,Math.asin(clampN(dy/Math.max(s.L,Math.abs(dy)+.01),-1,1)),Math.max(s.L,Math.abs(dy)*1.02)); }
  const level=k=>{ const s=sph(); pose(s.az,{hi:62,mid:35,lo:9}[k]*RD,s.L); panel(); };
  /* 가까이 볼 때 카메라와 보는 곳 사이를 막는 안쪽 벽은 낮춰서 보이게 함 */
  function cuts(w){ if(!focus||X.view()!=='3d') return false; const p=X.persp.position, t=X.orb.target, a=w.hz?p.z:p.x, b=w.hz?t.z:t.x; if((a-w.fixed)*(b-w.fixed)>=0) return false; const u=(w.fixed-a)/(b-a), c=w.hz?p.x+(t.x-p.x)*u:p.z+(t.z-p.z)*u; return c>w.a-focus.r-.3&&c<w.b+focus.r+.3; }
  const E=()=>document.querySelector('#vw'), chip=(k,v,n,on)=>`<button data-${k}="${v}" aria-pressed="${!!on}">${n}</button>`, esc2=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
  const hv=()=>clampN(X.persp.position.y,.5,40);
  function sync(){ const e=E(); if(!X||e.hidden) return; const r=e.querySelector('#vwh'); if(r&&document.activeElement!==r) r.value=Math.sqrt(hv()); const t=e.querySelector('#vwht'); if(t) t.textContent=hv().toFixed(1)+'m'; }
  function panel(){ if(!X) return; const e=E(), on=S().open&&!X.hidden()&&X.view()==='3d'; e.hidden=!on; document.querySelector('#vwbtn').setAttribute('aria-pressed',on); if(!on) return; const top=e.scrollTop, m=S().mode, it=X.sel();
    e.innerHTML=`<div class="lxh"><b>3D 시점</b><button data-vx="fold">${S().fold?'펴기':'접기'}</button><button data-vx="x">닫기</button></div><div class="lxp" role="group" aria-label="투영 방식">${MODES.map(([k,n])=>chip('vm',k,n,k===m)).join('')}</div>
      <div ${S().fold?'hidden':''}><p class="note">${TIP[m]}</p><h3>바로 가기</h3><div class="lxp">${SPOTS.map(([k,n])=>chip('vs',k,n)).join('')}</div>
      <h3>카메라</h3><div class="lxp">${chip('vl','hi','높게')}${chip('vl','mid','중간')}${chip('vl','lo','낮게')}${chip('vz','in','확대')}${chip('vz','out','축소')}</div>
      <label>높이 <span id="vwht">${hv().toFixed(1)}m</span><input id="vwh" type="range" min=".71" max="6.32" step=".02" value="${Math.sqrt(hv())}"></label><label ${m==='iso'?'hidden':''}>화각 <span id="vwft">${S().fov}°</span><input id="vwf" type="range" min="15" max="90" step="1" value="${S().fov}"></label><p class="note" ${m==='iso'?'hidden':''}>화각이 클수록 원근감이 강해집니다.</p>
      <h3>중심 잡기</h3><div class="row"><select id="vwr" aria-label="중심에 둘 공간"><option value="">공간 고르기</option>${X.rooms().map(r=>`<option value="${esc2(r.id)}">${esc2(r.name)}</option>`).join('')}</select>${it?`<button data-vx="item">${esc2(it.n)} 중심으로</button>`:''}</div><p class="note">가구나 바닥을 두 번 누르면 그곳이 중심이 됩니다. 두 손가락이나 오른쪽 버튼으로 끌면 화면이 옮겨집니다.</p></div>`; e.scrollTop=top; }
  function init(o){ X=o; X.opts.vw={open:false,fold:false,...X.opts.vw,mode:'free',fov:BASE}; isoC=new T.OrthographicCamera(-1,1,1,-1,1,160); lens=new T.PerspectiveCamera(BASE,1,.1,400); limits(); X.orb.zoomToCursor=false; X.orb.screenSpacePanning=true;
    document.querySelector('#vwbtn').addEventListener('click',()=>{ if(X.view()!=='3d'){ X.setView('3d'); S().open=true; } else S().open=!S().open; if(S().open&&innerWidth<=900) LX.fold?.(); panel(); X.save(); });
    document.querySelector('#lxbtn').addEventListener('click',()=>{ if(innerWidth<=900&&S().open){ S().open=false; panel(); } }); // 좁은 화면에서는 창을 하나만
    X.orb.addEventListener('change',sync);
    const e=E(); e.addEventListener('click',ev=>{ const d=ev.target.closest('button')?.dataset; if(!d) return; if(d.vx==='x') S().open=false; else if(d.vx==='fold') S().fold=!S().fold; else if(d.vx==='item'){ const i=X.sel(); if(i) goItem(i); } else if(d.vm) mode(d.vm); else if(d.vs) return spot(d.vs); else if(d.vl) return level(d.vl); else if(d.vz){ const s=sph(); return pose(s.az,s.el,clampN(s.L*(d.vz==='in'?.8:1.25),.8,160)); } panel(); X.save(); });
    e.addEventListener('input',ev=>{ const t=ev.target; if(t.id==='vwh'){ height(t.value**2); e.querySelector('#vwht').textContent=hv().toFixed(1)+'m'; } if(t.id==='vwf'){ setFov(+t.value); e.querySelector('#vwft').textContent=t.value+'°'; sync(); } });
    e.addEventListener('change',ev=>{ if(ev.target.id==='vwr'){ const r=X.rooms().find(r=>r.id===ev.target.value); if(r) goRoom(r); } }); }
  return { init, cam, panel, fix, cuts, mode, spot, setFov, height, goItem, goRoom, goPoint, clear(){ focus=null; }, get focus(){return focus}, sph, back(){ if(X&&S().open&&X.view()==='3d'){ S().open=false; panel(); return true; } return false; } };
})();
