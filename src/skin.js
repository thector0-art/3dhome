/* 화면 꾸밈 (두 앱이 같은 파일을 씁니다): 창가 햇살 배경, 아이콘, 집 아래 그림자, 방 안을 찍은 작은 사진
   배경은 그림 파일 없이 계산해서 그리므로 용량이 늘지 않고 어떤 화면 크기에도 맞습니다. 색은 <html data-tone> 으로 고릅니다 */
const SKIN=(()=>{
  const TONE={ blue:{a:[150,186,246],b:[205,222,250],c:[232,240,252],sh:'#1c2c55'}, orange:{a:[255,186,120],b:[255,216,176],c:[255,238,218],sh:'#5a2f12'} }, tone=TONE[document.documentElement.dataset.tone]||TONE.blue;
  const ss=(a,b,v)=>{ v=Math.min(1,Math.max(0,(v-a)/(b-a))); return v*v*(3-2*v); }, mix=(a,b,k)=>a+(b-a)*k;
  // 비스듬히 든 창문 빛: 화면 비율과 상관없이 창살 굵기가 같도록 짧은 변을 1로 놓고 계산. base를 주면 그 색 위에 빛만 얹음
  function paint(cv,asp,base,power=1){ const W=cv.width=asp>1?160:Math.max(60,Math.round(160*asp)), H=cv.height=asp>1?Math.max(60,Math.round(160/asp)):160, g=cv.getContext('2d'), im=g.createImageData(W,H), d=im.data, m=Math.min(W,H);
    for(let y=0,n=0;y<H;y++) for(let x=0;x<W;x++,n+=4){ const px=x/m, py=y/m, t=Math.min(1,(x/W)*.3+(y/H)*.8), u=(px*.99-py*.13+.28)/.74, v=(py+px*.3+.02)/.52, soft=.035+.03*py;
      const bar=(q,w)=>{ const f=q-Math.floor(q), e=Math.min(f,1-f); return ss(w-soft,w+soft,e); }, k=bar(u,.055)*bar(v,.07)*.74*power*(1-.55*ss(.55,1,y/H));
      for(let i=0;i<3;i++){ const c=base?base[i]:t<.5?mix(tone.a[i],tone.b[i],t*2):mix(tone.b[i],tone.c[i],t*2-1); d[n+i]=mix(c,255,k); } d[n+3]=255; }
    g.putImageData(im,0,0); return cv; }
  let X=null;
  let tex=null, key='';
  // 3D 화면 뒤 배경
  function back(asp,base,power){ const k=[asp.toFixed(2),base,power].join(); if(!tex||key!==k){ key=k; const c=tex?.image||document.createElement('canvas'); tex?.dispose(); paint(c,asp,base,power); tex=new T.CanvasTexture(c); tex.colorSpace=T.SRGBColorSpace; tex.generateMipmaps=false; tex.minFilter=T.LinearFilter; } return tex; }
  let floor=null;
  function ground(scene,b){ if(!floor){ const c=document.createElement('canvas'); c.width=c.height=96; const g=c.getContext('2d'), im=g.createImageData(96,96); for(let y=0;y<96;y++) for(let x=0;x<96;x++){ const e=v=>ss(0,.3,Math.min(v,95-v)/95); im.data[(y*96+x)*4+3]=255*e(x)*e(y); } g.putImageData(im,0,0);
      floor=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),color:tone.sh,transparent:true,opacity:.34,depthWrite:false,toneMapped:false})); floor.rotation.x=-Math.PI/2; floor.raycast=()=>{}; floor.renderOrder=-1; scene.add(floor); }
    floor.scale.set((b.X1-b.X0)*1.32,(b.Z1-b.Z0)*1.42,1); floor.position.set((b.X0+b.X1)/2+.35,-.35,(b.Z0+b.Z1)/2+.9); }
  const pale=tone.c.map(v=>255-(255-v)*.55);
  const showGround=v=>{ if(floor) floor.visible=v; };
  const ICON={ home:'M4 11l8-7 8 7v9h-5.500v-6h-5v6H4z', move:'M3 18v-7m0 4h18m0 3v-5a3 3 0 0 0-3-3h-7v5M7 12.500a1.600 1.600 0 1 0 0-3.200 1.600 1.600 0 0 0 0 3.200', add:'M12 5v14M5 12h14', list:'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01', check:'M5 12.500l4.500 4.500L19 7.500', set:'M4 7h9m5 0h2M4 17h2m5 0h9M15.500 9.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5M8.500 19.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5',
    sun:'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400', undo:'M8.500 6L4 10.500 8.500 15M4.500 10.500H14a5 5 0 0 1 0 10h-2.500', redo:'M15.500 6L20 10.500 15.500 15M19.500 10.500H10a5 5 0 0 0 0 10h2.500', rule:'M3 15.500L15.500 3 21 8.500 8.500 21zM7 11.500l2 2M10 8.500l2 2M13 5.500l2 2', cube:'M12 3l8 4.500v9L12 21l-8-4.500v-9zM12 12l8-4.500M12 12v9M12 12L4 7.500',
    tool:'M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z', big:'M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5', small:'M4 9h5V4M20 9h-5V4M4 15h5v5M20 15h-5v5', turn:'M19.500 12a7.500 7.500 0 1 1-2.500-5.600M17.500 2.500v4.300h-4.300', cam:'M4 8h3.500L9 5.500h6L16.500 8H20v11H4zM12 16.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7',
    swap:'M4 8h15l-4-4M20 16H5l4 4', dots:'M5 12h.01M12 12h.01M19 12h.01', pin:'M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11zM12 12.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5', draw:'M4 20.500h16M6 16l9.500-9.500 2.500 2.500L8.500 18.500l-3 .5z', file:'M6 3h8l4 4v14H6zM14 3v4h4', truck:'M3 6h11v11H3zM14 10h4l3 3.500V17h-7M7 19.500a2 2 0 1 0 0-4 2 2 0 0 0 0 4M17.500 19.500a2 2 0 1 0 0-4 2 2 0 0 0 0 4', plan:'M4 4h16v16H4zM4 11h7M11 4v10M11 17.500V20M15 11h5' };
  const icon=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[n]}"/></svg>`;
  document.querySelectorAll('[data-ic]').forEach(e=>e.insertAdjacentHTML('afterbegin',icon(e.dataset.ic)));
  const sky=document.querySelector('#sky'), draw=()=>paint(sky,innerWidth/Math.max(1,innerHeight)); draw(); addEventListener('resize',draw);
  // 방 안에서 본 모습을 작은 사진으로: 지금 화면 한쪽에 그려 옮긴 뒤 같은 순간에 원래 화면을 다시 그리므로 깜빡이지 않음
  function photo(pose,w=150,h=112){ const {opts,walk,renderer,planG,helpG,cv,scene}=X, v0=X.view, lx=opts.lx.on, p=walk.position.clone(), r=walk.rotation.clone(), a=walk.aspect, f=walk.fov, x=renderer.toneMappingExposure, out=document.createElement('canvas'), R=renderer.getPixelRatio(), sz=renderer.getSize(new T.Vector2()); if(sz.x<w||sz.y<h) return '';
    try{ X.view='walk'; opts.lx.on=false; planG.visible=false; X.ceil().visible=true; helpG.visible=false; pose(); walk.aspect=w/h; walk.fov=66; walk.updateProjectionMatrix(); X.light(); X.sync(); X.walls(); renderer.toneMappingExposure=1.16; renderer.setViewport(0,0,w,h); renderer.setScissor(0,0,w,h); renderer.setScissorTest(true); renderer.render(scene,walk);
      out.width=w*2; out.height=h*2; out.getContext('2d').drawImage(cv,0,cv.height-h*R,w*R,h*R,0,0,w*2,h*2); }
    finally{ X.view=v0; opts.lx.on=lx; walk.position.copy(p); walk.rotation.copy(r); walk.aspect=a; walk.fov=f; walk.updateProjectionMatrix(); planG.visible=v0==='2d'; X.ceil().visible=v0==='walk'; helpG.visible=true; renderer.toneMappingExposure=x; renderer.setScissorTest(false); renderer.setViewport(0,0,sz.x,sz.y); X.light(); X.sync(); X.render(); }
    return out.toDataURL('image/jpeg',.86); }
  // 늘 나오는 조작 안내는 잠시 뒤 사라지고, 줄자처럼 꼭 필요한 안내는 남음
  const hint=document.querySelector('#hint'); new MutationObserver(()=>{ const t=Object.values(X?.hints||{}).includes(hint.textContent); hint.classList.remove('tip'); if(t){ void hint.offsetWidth; hint.classList.add('tip'); } }).observe(hint,{childList:true});
  // 휴대폰에서는 햇빛·조명 창을 3D 화면 아래로 내려 집을 가리지 않게 함
  if(innerWidth<=900) document.querySelector('main').insertBefore(document.querySelector('#lx'),document.querySelector('#tray'));
  return {pale,init:x=>{ X=x; if(matchMedia('(pointer:coarse)').matches) Object.assign(x.hints,{'2d':'가구를 끌면 옮겨지고, 빈 곳을 끌면 화면이 이동합니다. 두 손가락으로 확대','3d':'빈 곳을 끌면 회전, 두 손가락으로 이동. 가구는 눌러서 고른 뒤 끌기',walk:'끌어서 둘러보고, 바닥을 두 번 누르면 그 자리로 이동합니다'}); },back,ground,showGround,photo,icon};
})();
