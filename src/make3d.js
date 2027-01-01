/* 사진 속 가구 하나를 3D로: ① 기기 안에서 종류·색을 알아내고 ② 네모난 가구는 앞면 사진을 반듯하게 펴서 입히고 ③ AI가 적어 준 부품 목록을 조립함. 이 앱이 사진을 보내지는 않음 */
const Make3D = (() => {
  /* ── 종류 알아보기: [ADE20K 종류 번호(+1), CATALOG 이름] ── */
  const SEE=[[[8,58,118,132],'퀸 침대'],[[24],'3인 소파'],[[31,32],'1인 라운지 체어'],[[20],'식탁 의자'],[[76],'사무용 의자'],[[98,111],'스툴'],[[16],'식탁 4인 140'],[[65],'소파 테이블'],[[34],'책상 140'],[[25,63,68],'책장 80'],[[36],'옷장 100'],[[45],'서랍장 80'],[[11],'낮은 수납장'],[[51],'4도어 냉장고'],[[108],'세탁기'],[[90,131],'TV 65인치'],[[29],'러그'],[[18,67,126],'큰 화분'],[[28],'전신 거울'],[[23],'액자'],[[37],'장스탠드'],[[86],'펜던트 조명'],[[70],'벤치'],[[74],'아일랜드 조리대']];
  const row=n=>Object.values(CATALOG).flat().find(k=>k[1]===n);
  /* 앞면이 평평해서 사진을 입히면 그럴듯한 종류 */
  const BOXY=new Set(['closet','drawers','fridge','lowcab','shelf','kimchi','tower','washer','styler','night','box','homebar','tv','frame','rug','frontshelf','counter']);
  const open=src=>new Promise((r,j)=>{ const i=new Image(); i.onload=()=>r(i); i.onerror=j; i.src=src; });
  function canvas(im,L,g=Math.round){ const W=im.naturalWidth||im.width, H=im.naturalHeight||im.height, k=Math.min(1,L/Math.max(W,H)), c=document.createElement('canvas'); c.width=Math.max(1,g(W*k)); c.height=Math.max(1,g(H*k)); c.getContext('2d',{willReadFrequently:true}).drawImage(im,0,0,c.width,c.height); return c; }
  /* 사진 → {big:1000px 그림, list:[알아본 종류], mask, quad:앞면 네 귀퉁이(0..1, 왼위·오위·오아·왼아), color, cut} */
  async function look(src,tick){ const im=await open(src), big=canvas(im,1000), odd=v=>Math.max(33,Math.round((v-1)/16)*16+1), small=document.createElement('canvas'), k=513/Math.max(big.width,big.height); small.width=odd(big.width*k); small.height=odd(big.height*k); const x=small.getContext('2d',{willReadFrequently:true}); x.fillStyle='#fff'; x.fillRect(0,0,small.width,small.height); x.drawImage(big,0,0,small.width,small.height);
    const px=x.getImageData(0,0,small.width,small.height), seg=await PhotoJob({type:'seg',rgba:px.data,w:small.width,h:small.height},tick), {w,h,s}=seg, sc=SEE.map(()=>0); let all=0; const at=new Int8Array(151).fill(-1); SEE.forEach((q,n)=>q[0].forEach(c=>at[c]=n));
    for(let j=0;j<h;j++) for(let i=0;i<w;i++){ const u=(i+.5)/w*2-1, v=(j+.5)/h*2-1, g=Math.exp(-(u*u+v*v)*1.1), n=at[s[j*w+i]]; all+=g; if(n>=0) sc[n]+=g; }
    const list=sc.map((v,n)=>[v/all,n]).filter(q=>q[0]>.045).sort((a,b)=>b[0]-a[0]).slice(0,3).map(([v,n])=>({v,n,name:SEE[n][1]})), out={big,list,seg,w,h,at}; pickMask(out,list[0]?.n??-1); return out; }
  /* 고른 종류의 가장 큰 덩어리와 그 네 귀퉁이 */
  function pickMask(o,n){ const {w,h,seg,at}=o, same=new Set([n]); if([9,10,11,12].includes(n)) [9,10,11,12].forEach(q=>same.add(q)); const M=new Uint8Array(w*h), seen=new Uint8Array(w*h); let best=null; if(n>=0) for(let i=0;i<w*h;i++){ if(seen[i]||!same.has(at[seg.s[i]])) continue; const q=[i]; seen[i]=1; let g=0; for(let a=0;a<q.length;a++){ const c=q[a],X=c%w,Y=(c-X)/w; g+=Math.exp(-(((X/w*2-1)**2)+((Y/h*2-1)**2))*1.1); for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const u=X+dx,v=Y+dy,e=v*w+u; if(u<0||v<0||u>=w||v>=h||seen[e]||!same.has(at[seg.s[e]])) continue; seen[e]=1; q.push(e); } } if(!best||g>best.g) best={g,q}; }
    o.mask=null; o.quad=[[.15,.15],[.85,.15],[.85,.85],[.15,.85]]; if(best&&best.q.length>w*h*.02){ best.q.forEach(i=>M[i]=1); o.mask=M; o.quad=corners4(M,w,h); } return o; }
  function corners4(M,w,h){ const F=[(x,y)=>-x-y,(x,y)=>x-y,(x,y)=>x+y,(x,y)=>y-x], B=F.map(()=>[-1e9,0,0]); for(let j=0;j<h;j++) for(let i=0;i<w;i++) if(M[j*w+i]) F.forEach((f,n)=>{ const x=i+(n===1||n===2?1:0), y=j+(n>1?1:0), v=f(x,y); if(v>B[n][0]) B[n]=[v,x,y]; }); const Q=B.map(b=>[b[1]/w,b[2]/h]), xs=[], ys=[]; for(let i=0;i<w*h;i++) if(M[i]){ xs.push(i%w); ys.push(i/w|0); } xs.sort((a,b)=>a-b); ys.sort((a,b)=>a-b); const at=(L,p)=>L[Math.min(L.length-1,Math.floor(L.length*p))];
    // 네모로 보기 어려우면(작거나, 마주 보는 변이 많이 어긋나면) 덩어리를 감싼 네모로 시작하고 사람이 끌어 맞춤
    const v=(a,b)=>[(Q[b][0]-Q[a][0])*w,(Q[b][1]-Q[a][1])*h], same=(p,q)=>{ const A=Math.hypot(...p),B=Math.hypot(...q),c=(p[0]*q[0]+p[1]*q[1])/(A*B||1); return c>.9&&Math.min(A,B)>.45*Math.max(A,B); }, area=Math.abs((Q[2][0]-Q[0][0])*(Q[3][1]-Q[1][1])-(Q[3][0]-Q[1][0])*(Q[2][1]-Q[0][1]))/2; if(good(Q)&&area>.06&&same(v(0,1),v(3,2))&&same(v(0,3),v(1,2))) return Q;
    const a=at(xs,.02)/w,b=(at(xs,.98)+1)/w,c=at(ys,.02)/h,d=(at(ys,.98)+1)/h; return (b-a)*(d-c)<.06?[[.2,.2],[.8,.2],[.8,.8],[.2,.8]]:[[a,c],[b,c],[b,d],[a,d]]; }
  /* 가려낸 자리의 대표 색 */
  function tone(o){ const c=canvas(o.big,420), W=c.width, H=c.height, a=c.getContext('2d').getImageData(0,0,W,H).data, {mask:M,w,h}=o, bins={}; if(!M) return null; for(let j=0;j<H;j++) for(let i=0;i<W;i++){ if(!M[Math.floor(j/H*h)*w+Math.floor(i/W*w)]) continue; const p=(j*W+i)*4, z=bins[(a[p]>>5)*64+(a[p+1]>>5)*8+(a[p+2]>>5)]||=[0,0,0,0]; z[0]++; for(let s=0;s<3;s++) z[s+1]+=a[p+s]; } const top=Object.values(bins).sort((u,v)=>v[0]-u[0])[0]; return top?'#'+[1,2,3].map(s=>Math.round(top[s]/top[0]).toString(16).padStart(2,'0')).join(''):null; }
  /* ── 앞면 펴기 ── */
  const ccw=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  const good=q=>{ const s=[0,1,2,3].map(i=>ccw(q[i],q[(i+1)%4],q[(i+2)%4])); return s.every(v=>v>.002); };
  /* 비스듬히 찍힌 네모의 실제 가로/세로 비. 휴대폰 기본 카메라의 초점거리(긴 변의 0.75배)로 어림함 */
  function ratio(q,W,H){ const f=.75*Math.max(W,H), v=([x,y])=>[(x-.5)*W/f,(y-.5)*H/f,1], X=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], o=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], [a,b,d,c]=q.map(v), t=X(a,d), k=o(t,c)/o(X(b,d),c), l=o(t,b)/o(X(c,d),b), n=(u,s)=>Math.hypot(...u.map((e,i)=>s*e-a[i])), r=n(b,k)/n(c,l); return Number.isFinite(r)&&r>.05&&r<20?r:1; }
  function flat(big,q,r){ const L=384, W=Math.max(24,Math.round(r>=1?L:L*r)), H=Math.max(24,Math.round(r>=1?L/r:L)), [p0,p1,p2,p3]=q.map(([x,y])=>[x*big.width,y*big.height]), sx=p0[0]-p1[0]+p2[0]-p3[0], sy=p0[1]-p1[1]+p2[1]-p3[1], a=p1[0]-p2[0], b=p3[0]-p2[0], c=p1[1]-p2[1], d=p3[1]-p2[1], z=a*d-b*c, g=(sx*d-b*sy)/z, h=(a*sy-sx*c)/z, A=p1[0]-p0[0]+g*p1[0], B=p3[0]-p0[0]+h*p3[0], C=p1[1]-p0[1]+g*p1[1], E=p3[1]-p0[1]+h*p3[1];
    const S=big.getContext('2d').getImageData(0,0,big.width,big.height).data, o=document.createElement('canvas'); o.width=W; o.height=H; const x=o.getContext('2d'), D=x.createImageData(W,H), w=big.width, e=big.height; let n=0; const sum=[0,0,0];
    for(let j=0;j<H;j++) for(let i=0;i<W;i++){ const t=[0,0,0]; for(const [du,dv] of [[.25,.25],[.75,.75],[.25,.75],[.75,.25]]){ const u=(i+du)/W,v=(j+dv)/H,m=g*u+h*v+1,X=Math.min(w-1,Math.max(0,Math.round((A*u+B*v+p0[0])/m-.5))),Y=Math.min(e-1,Math.max(0,Math.round((C*u+E*v+p0[1])/m-.5))),p=(Y*w+X)*4; for(let s=0;s<3;s++) t[s]+=S[p+s]/4; } const p=(j*W+i)*4; D.data[p]=t[0]; D.data[p+1]=t[1]; D.data[p+2]=t[2]; D.data[p+3]=255; if((i<W*.05||i>W*.95)&&j>H*.25&&j<H*.9){ n++; for(let s=0;s<3;s++) sum[s]+=t[s]; } }
    // 어두운 실내 사진은 조금만 밝게 (최대 1.3배)
    const lum=[]; for(let p=0;p<D.data.length;p+=40) lum.push(Math.max(D.data[p],D.data[p+1],D.data[p+2])); lum.sort((a,b)=>a-b); const gain=Math.min(1.3,Math.max(1,232/(lum[Math.floor(lum.length*.95)]||232))); for(let p=0;p<D.data.length;p++) if(p%4<3) D.data[p]=Math.min(255,D.data[p]*gain); for(let s=0;s<3;s++) sum[s]=Math.min(255*n,sum[s]*gain);
    x.putImageData(D,0,0); return {img:o.toDataURL('image/jpeg',.82),color:'#'+sum.map(v=>Math.round(v/n).toString(16).padStart(2,'0')).join('')}; }

  /* ── AI 부품 목록 ── 저장 모양: 가로·높이·깊이를 1로 본 비율이라 치수를 바꿔도 함께 늘어남 */
  const KIND={상자:'box',둥근상자:'round',쿠션:'cushion',원기둥:'cyl',공:'ball',타원판:'pill',다리4:'legs',별다리:'star',고리:'ring',잎:'leaf',책:'books'}, SH=new Set(Object.values(KIND)), MT={나무:'wood',금속:'metal',유리:'glass',거울:'mirror',천:'cloth',화면:'screen'}, MS=new Set(Object.values(MT));
  const fin=(v,a,b,d)=>{ v=+v; return Number.isFinite(v)?Math.min(b,Math.max(a,v)):d; }, r4=v=>Math.round(v*1e4)/1e4, HEX=/^#[0-9a-f]{6}$/i;
  function request(o){ const sz=[o.w&&`가로 ${o.w}cm`,o.d&&`깊이 ${o.d}cm`,o.h&&`높이 ${o.h}cm`].filter(Boolean).join(', '); return `첨부한 사진의 가구 하나를 간단한 입체 부품으로 나눠, 3D로 조립할 수 있는 JSON 하나로만 답해 주세요. 사진에서 가장 크게 보이는 가구만 만들고, 뒤의 배경과 위에 놓인 잡다한 물건은 빼 주세요.
${o.name?`\n가구 이름: ${o.name}`:''}${sz?`\n실제 크기: ${sz} (이 숫자를 그대로 쓰세요)`:'\n실제 크기를 모르니 같은 종류 가구의 보통 크기로 어림하세요.'}

[좌표] 단위는 cm. 가구 앞에 서서 정면으로 보는 기준입니다.
x: 가운데가 0, 오른쪽이 +  /  y: 부품 바닥의 높이, 방바닥이 0  /  z: 가운데가 0, 보는 사람 쪽(앞)이 +
w 가로, h 높이, d 앞뒤 깊이. x와 z는 부품의 한가운데입니다.
사진이 비스듬하면 머릿속으로 정면을 향하게 돌린 뒤 적으세요. 보이지 않는 뒤쪽은 그 가구답게 채우세요.

[부품 모양 s]
상자: 판, 문, 서랍 앞판, 손잡이
둥근상자: 모서리가 둥근 상자. r은 둥근 정도 0~1 (소파 좌방석 0.4, 침구 0.5)
쿠션: 가운데가 볼록한 쿠션, 베개
원기둥: 세워진 기둥. top은 위쪽 굵기 비율 0~1 (전등갓, 화분). 눕히려면 tx 또는 tz를 90으로
공: 공이나 타원체
타원판: 위에서 보면 끝이 둥근 덩어리. end는 둥근 쪽으로 왼쪽, 오른쪽, 양쪽 (둥근 소파, 타원 식탁, 의자 좌판)
다리4: w×d 네 귀퉁이에 선 다리 네 개. th는 다리 굵기(cm)
별다리: 바퀴 달린 사무용 의자의 다섯 갈래 다리
고리: 눕힌 고리. th는 굵기(cm), arc는 각도(360이면 온전한 고리)
잎: 화분의 잎 뭉치  /  책: 책장 칸에 꽂힌 책들

[더할 수 있는 값]
c 색(#rrggbb, 그늘과 조명 색을 뺀 실제 색), m 재질(나무, 금속, 유리, 거울, 천, 화면), tx·ty·tz 그 축으로 기울인 각도(등받이를 뒤로 눕히려면 tx를 -8 정도), mirror 1이면 x를 뒤집은 짝을 하나 더 만듦(팔걸이, 양쪽 다리)

[지킬 것]
1. 한눈에 그 가구인 줄 알아볼 특징을 먼저 살리세요: 전체 윤곽, 둥근 쪽의 좌우, 문·서랍·칸의 수와 비율, 다리 모양, 손잡이 자리, 부분마다 다른 색.
2. 서랍이나 문은 몸통 상자 앞에 1~2cm 두께의 판으로 하나씩 놓고, 판 사이를 0.5cm쯤 띄우세요. 열린 책장은 몸통을 통째로 채우지 말고 옆판, 선반, 뒤판으로 나누세요.
3. 부품이 공중에 뜨거나 전체 크기를 벗어나지 않게 하세요. 부품은 8~50개.
4. 답하기 전에 부품을 머릿속으로 조립해 사진과 견주고, 다르면 고치세요.

[가구 코드 k] ${[...new Map(Object.values(CATALOG).flat().map(q=>[q[0],q[1]]))].map(q=>q.join(' ')).join(', ')}. 맞는 것이 없으면 box

[답 형식 예]
{"furniture":{"n":"3단 서랍장","k":"drawers","w":80,"d":45,"h":78,"c":"#e8e4da","parts":[{"s":"상자","x":0,"y":8,"z":-1,"w":80,"h":68,"d":43,"c":"#e8e4da"},{"s":"상자","x":0,"y":76,"z":0,"w":80,"h":2,"d":45,"c":"#b98a5e","m":"나무"},{"s":"상자","x":0,"y":10,"z":21.5,"w":77,"h":21,"d":2,"c":"#f1eee6"},{"s":"다리4","x":0,"y":0,"z":0,"w":72,"h":8,"d":36,"th":4,"c":"#b98a5e"}]}}
JSON 말고 다른 글은 쓰지 마세요.`; }
  function parse(t){ if(typeof t!=='string'||t.length>2e5) return null; const a=t.search(/\{\s*["“”]furniture["“”]/), b=t.lastIndexOf('}'); if(a<0||b<a) return null; for(let s of [t.slice(a,b+1),t.slice(a,b+1).replace(/[“”„]/g,'"')]){ s=s.replace(/\/\/[^\n"]*$/gm,'').replace(/,\s*([}\]])/g,'$1'); try{ return JSON.parse(s).furniture; }catch{} } return null; }
  /* 부품이 차지하는 자리(기울기 포함) */
  function span(L){ const lo=[1e9,1e9,1e9], hi=[-1e9,-1e9,-1e9]; for(const p of L) for(const s of p.mi?[1,-1]:[1]){ const e=new T.Euler((p.tx||0)*Math.PI/180,(p.ty||0)*s*Math.PI/180,(p.tz||0)*s*Math.PI/180); for(let n=0;n<8;n++){ const v=new T.Vector3((n&1?.5:-.5)*p.w,(n&2?.5:-.5)*p.h,(n&4?.5:-.5)*p.d).applyEuler(e); [v.x+p.x*s,v.y+p.y+p.h/2,v.z+p.z].forEach((q,i)=>{ lo[i]=Math.min(lo[i],q); hi[i]=Math.max(hi[i],q); }); } } return {lo,hi}; }
  /* AI의 답 → {n,k,w,d,h,c,parts}. 못 읽으면 null */
  function read(t){ const o=parse(t); if(!o||!Array.isArray(o.parts)) return null; const L=[]; for(const q of o.parts.slice(0,90)){ if(!q||typeof q!=='object') continue; const s=KIND[String(q.s??'').replace(/\s/g,'')]||(SH.has(q.s)?q.s:null), w=fin(q.w,.1,600,0), h=fin(q.h,.1,300,0), d=fin(q.d,.1,600,0); if(!s||!w||!h||!d) continue; const p={s,x:fin(q.x,-400,400,0),y:fin(q.y,-50,300,0),z:fin(q.z,-400,400,0),w,h,d,c:HEX.test(q.c)?q.c.toLowerCase():'#d8d4cc'}, m=MT[q.m]||(MS.has(q.m)?q.m:null); if(m) p.m=m; for(const k of ['tx','ty','tz']){ const v=fin(q[k],-180,180,0); if(v) p[k]=v; } if(q.mirror==1) p.mi=1; if(s==='round') p.r=fin(q.r>1?q.r/Math.min(w,h,d)*2:q.r,0,1,.3); if(s==='cyl') p.t=fin(q.top,0,1,1); if(s==='pill') p.e={왼쪽:1,오른쪽:2,left:1,right:2}[q.end]||3; if(s==='legs'||s==='ring') p.q=fin(q.th,.5,40,s==='legs'?4:5); if(s==='ring') p.a=fin(q.arc,30,360,360); L.push(p); }
    if(L.length<2) return null; const {lo,hi}=span(L), S=hi.map((v,i)=>Math.max(.5,v-lo[i])), W=Math.round(fin(o.w,2,600,S[0])), H=Math.round(fin(o.h,1,300,S[1])), D=Math.round(fin(o.d,1,600,S[2])), base=Object.values(CATALOG).flat().find(k=>k[0]===o.k), c=HEX.test(o.c)?o.c.toLowerCase():L[0].c;
    const parts=L.map(p=>{ const r={...p,x:r4((p.x-(lo[0]+hi[0])/2)/S[0]),y:r4((p.y-lo[1])/S[1]),z:r4((p.z-(lo[2]+hi[2])/2)/S[2]),w:r4(p.w/S[0]),h:r4(p.h/S[1]),d:r4(p.d/S[2])}; if(p.q) r.q=r4(p.q/Math.max(S[0],S[2])); if(p.c===c) delete r.c; return r; });
    return {n:String(o.n??'').slice(0,40)||base?.[1]||'가구',k:base?o.k:'box',w:W,d:D,h:H,c,parts}; }
  /* 파일로 받은 부품 검사 */
  function clean(A){ if(!Array.isArray(A)||!A.length||A.length>90) return null; const L=[]; for(const q of A){ if(!q||!SH.has(q.s)) return null; const p={s:q.s}; for(const [k,a,b] of [['x',-3,3],['y',-1,3],['z',-3,3],['w',0,3],['h',0,3],['d',0,3]]){ const v=fin(q[k],a,b,null); if(v===null) return null; p[k]=v; } for(const [k,a,b] of [['tx',-180,180],['ty',-180,180],['tz',-180,180],['r',0,1],['t',0,1],['q',0,1],['a',30,360],['e',1,3],['mi',0,1]]) if(q[k]!==undefined) p[k]=fin(q[k],a,b,0); if(HEX.test(q.c)) p.c=q.c; if(MS.has(q.m)) p.m=q.m; L.push(p); } return L; }

  /* ── 모델 ── add(geo,재질,x,y,z,sx,sy,sz) 는 models.js 것 */
  let _pil=null; const pillow=()=>_pil||=(()=>{ const g=new T.SphereGeometry(1,28,18), P=g.attributes.position, f=(v,e)=>Math.sign(v)*Math.abs(v)**e; for(let i=0;i<P.count;i++) P.setXYZ(i,f(P.getX(i),.5)*.5,f(P.getY(i),.5)*.5,f(P.getZ(i),.9)*.5); g.computeVertexNormals(); return g; })(), BK=['#c96f5a','#e2b25b','#6f9a8d','#5d7fa3','#d9d2c4','#8d6f8f','#e8e4da','#4d5a66'];
  const stuff=(c,m)=>m==='wood'?mat(c,{map:woodTex(),roughness:.55}):m==='metal'?mat(c,{metalness:.7,roughness:.35}):m==='glass'?mat(c,{transparent:true,opacity:.35,roughness:.1}):m==='mirror'?mirrorMat():m==='screen'?mat('#0d0f13',{roughness:.15}):m==='cloth'?mat(c,{roughness:1}):mat(c);
  function shape(p,add,W,H,D,main,s){ const w=p.w*W, h=p.h*H, d=p.d*D, m=stuff(p.c||main,p.m), G=new T.Group(), put=(g,x,y,z,...k)=>{ const o=add(g,m,x,y,z,...k); G.add(o); return o; }, c=p.c||main;
    if(p.s==='box') put(UB,0,0,0,w,h,d); else if(p.s==='round') put(new T.RoundedBoxGeometry(w,h,d,4,Math.max(.001,Math.min(w,h,d)/2.05*p.r)),0,0,0); else if(p.s==='cushion'){ const o=put(pillow(),0,0,0,w,h,d); if(h<=d&&h<=w){ o.rotation.x=Math.PI/2; o.scale.set(w,d,h); } else if(w<d&&w<h){ o.rotation.y=Math.PI/2; o.scale.set(d,h,w); } }
    else if(p.s==='cyl') put(new T.CylinderGeometry(p.t,1,1,32),0,0,0,w/2,h,d/2); else if(p.s==='ball') put(US,0,0,0,w/2,h/2,d/2);
    else if(p.s==='pill'){ const X=w/2,Z=d/2,r=Math.min(Z,X*(p.e===3?1:2)),L=(p.e&1),R=(p.e&2),q=new T.Shape(),b=Math.min(.035,h/3,X/3,Z/3); q.moveTo(0,-Z); if(R){ q.lineTo(X-r,-Z); q.absellipse(X-r,0,r,Z,-Math.PI/2,Math.PI/2,false); } else { q.lineTo(X,-Z); q.lineTo(X,Z); } if(L){ q.lineTo(-X+r,Z); q.absellipse(-X+r,0,r,Z,Math.PI/2,Math.PI*1.5,false); } else { q.lineTo(-X,Z); q.lineTo(-X,-Z); } q.lineTo(0,-Z); const o=put(new T.ExtrudeGeometry(q,{depth:Math.max(.001,h-2*b),bevelEnabled:true,bevelSize:b,bevelOffset:-b,bevelThickness:b,bevelSegments:4,curveSegments:20}),0,-h/2+b,0); o.rotation.x=-Math.PI/2; }
    else if(p.s==='legs'){ const t=Math.min((p.q||.05)*Math.max(W,D),w/2,d/2); for(const a of [-1,1]) for(const b of [-1,1]) put(UB,a*(w-t)/2,0,b*(d-t)/2,t,h,t); }
    else if(p.s==='star'){ const k=Math.min(w,d)/2, t=Math.min(.05,k/4), r=Math.min(.03,h/2); for(let i=0;i<5;i++){ const a=i*Math.PI*.4+.3, o=put(UB,Math.cos(a)*k/2,h/2-t*.35,-Math.sin(a)*k/2,k,Math.min(t*.7,h),t); o.rotation.y=a; G.add(add(US,mat('#26282b'),Math.cos(a)*(k-r),-h/2+r,-Math.sin(a)*(k-r),r,r,r)); } }
    else if(p.s==='ring'){ const t=Math.min((p.q||.05)*Math.max(W,D),w/2.2)/2, a=(p.a||360)*Math.PI/180, o=put(new T.TorusGeometry(1,Math.max(.02,t/(w/2-t)),10,44,a),0,0,0,w/2-t,d/2-t,h/2/Math.max(.02,t/(w/2-t))); o.rotation.set(Math.PI/2,0,Math.PI/2-a/2); }
    else if(p.s==='leaf'){ for(let i=0;i<18;i++){ const a=i*2.4, e=Math.sqrt((i+.5)/18), y=((i*7)%18)/18-.5, o=add(US,mat(i%2?c:shade(c,.82)),Math.cos(a)*e*w*.36,y*h*.72,Math.sin(a)*e*d*.36,w*.15,h*.1,d*.15); G.add(o); } }
    else if(p.s==='books'){ let x=-w/2+.005, i=Math.round((p.x+p.y)*37+50); while(x<w/2-.015){ const t=Math.min(.018+((i*7)%4)*.008,w/2-x), e=h*(.72+((i*5)%4)*.08); G.add(add(UB,mat(p.c&&i%3===0?p.c:BK[i%8]),x+t/2,-h/2+e/2,0,t*.94,e,d)); x+=t; i++; } }
    G.position.set(p.x*W*s,p.y*H+h/2,p.z*D); G.rotation.set((p.tx||0)*Math.PI/180,(p.ty||0)*s*Math.PI/180,(p.tz||0)*s*Math.PI/180); return G; }
  function model(it,g,add){ const W=it.w/100,H=it.h/100,D=it.d/100; for(const p of it.parts) for(const s of p.mi?[1,-1]:[1]) g.add(shape(s<0&&p.e&&p.e<3?{...p,e:3-p.e}:p,add,W,H,D,it.c,s)); return g; }
  /* 앞면 사진을 입힌 상자. 러그는 윗면에 */
  function faced(it,g,add){ const w=it.w/100,h=it.h/100,d=it.d/100, top=/rug$/.test(it.k), m=new T.MeshStandardMaterial({map:photoTex(it.img),roughness:.85}); m.userData={own:1}; add(UB,mat(it.c),0,h/2,0,w,h,d); const o=add(new T.PlaneGeometry(w*.998,(top?d:h)*.998),m,0,top?h+.002:h/2,top?0:d/2+.002); if(top) o.rotation.x=-Math.PI/2; o.castShadow=false; return g; }
  const ready=u=>new Promise(r=>{ const t=photoTex(u); let n=0; (function f(){ t.image?.width||n++>60?r():setTimeout(f,25); })(); });
  return { SEE, BOXY, row, look, pickMask, tone, ratio, flat, good, request, read, clean, model, faced, ready };
})();
