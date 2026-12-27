/* 현관 밖 복도·엘리베이터 (2026-12-27 사진 기준, 치수는 추정). 좌표는 house.js와 같은 도면 px.
   층·호수, 광고·안내문 글씨, 다른 집 물건은 일부러 넣지 않음 */
const CORRIDOR = {
  // 걸을 수 있는 바닥 [x0,z0,x1,z1]
  floors:[[88,330,391,549],[-510,330,88,500],[-510,12,-200,330],[-510,500,-390,590],[-510,0,-364,12],[-600,-220,-364,0],[-352,-260,-200,0],[-333,0,-217,12],[-200,44,-170,166]],
  links:[[120,540,222,562],[-333,-4,-217,16],[-204,44,-150,166]], car:[-156,18,8,192],
  spots:{ out:[165,480,.35], lift:[-330,250,-.75], car:[-20,105,1.571] },
};
const _spk={};
const wallSpk=()=>_spk.w ||= canvasTex(512,(x,q)=>{ x.fillStyle='#efedea'; x.fillRect(0,0,q,q); let s=11; const r=()=>(s=(s*16807)%2147483647)/2147483647; for(let i=0;i<1500;i++){ x.fillStyle=['#8f8a84','#b9b3ab','#6f6a66','#c9b9a6'][i%4]; x.fillRect(r()*q,r()*q,1+r()*3.4,1+r()*2.2); } });
const floorSpk=()=>_spk.f ||= canvasTex(1024,(x,q)=>{ x.fillStyle='#c9c4b8'; x.fillRect(0,0,q,q); let s=23; const r=()=>(s=(s*16807)%2147483647)/2147483647; for(let i=0;i<9000;i++){ x.fillStyle=['#8d877c','#e4dfd4','#6d675f','#b3a893','#dcd6ca'][i%5]; x.fillRect(r()*q,r()*q,2+r()*5,2+r()*4); } x.strokeStyle='#8f897e'; x.lineWidth=4; for(let i=0;i<2;i++)for(let j=0;j<2;j++) x.strokeRect(i*q/2,j*q/2,q/2,q/2); });
const inCorridor=(x,z)=>[...CORRIDOR.floors,...CORRIDOR.links,CORRIDOR.car].some(([a,b,c,d])=>x>=a&&x<=c&&z>=b&&z<=d);

function makeCorridor(s,H){
  const full=new T.Group(), low=new T.Group(), base=new T.Group(), plan=new T.Group(), doors=[];
  const wm=new T.MeshStandardMaterial({map:wallSpk(),roughness:.95}), fm=new T.MeshStandardMaterial({map:floorSpk(),roughness:.5}), skirt=mat('#4d4541'), brown=mat('#3b312b',{roughness:.7}), cream=mat('#e6e1d2'), line=mat('#aaa59e'), bronze=mat('#94796a',{metalness:.45,roughness:.42}), gold=mat('#c39a5c',{metalness:.7,roughness:.3}), glow=mat('#ffffff',{emissive:'#ffffff',emissiveIntensity:.9});
  // 크기에 맞춰 무늬가 늘어나지 않는 상자 (px, 높이는 m)
  const box=(g,m,x0,x1,y0,y1,z0,z1,k=.9)=>{ const w=(x1-x0)*s,h=y1-y0,d=(z1-z0)*s,G=new T.BoxGeometry(w,h,d),u=G.attributes.uv,q=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]]; for(let i=0;i<24;i++){ const f=q[i>>2], a=u.getX(i)*f[0]/k, b=u.getY(i)*f[1]/k; m.userData.up?u.setXY(i,b,a):u.setXY(i,a,b); } const o=new T.Mesh(G,m); o.position.set((x0+x1)/2*s,(y0+y1)/2,(z0+z1)/2*s); o.receiveShadow=true; g.add(o); return o; };
  const bar=(g,m,r,l,x,y,z,ax)=>{ const o=new T.Mesh(new T.CylinderGeometry(r,r,l,16),m); o.position.set(x*s,y,z*s); if(ax==='x')o.rotation.z=Math.PI/2; if(ax==='z')o.rotation.x=Math.PI/2; g.add(o); return o; };
  for(const f of CORRIDOR.floors){ const [a,b,c,d]=f, w=(c-a)*s,h=(d-b)*s,G=new T.PlaneGeometry(w,h),u=G.attributes.uv; for(let i=0;i<4;i++) u.setXY(i,(a*s+u.getX(i)*w)/.8,(-d*s+u.getY(i)*h)/.8); const o=new T.Mesh(G,fm); o.rotation.x=-Math.PI/2; o.position.set((a+c)/2*s,-.05,(b+d)/2*s); o.receiveShadow=true; base.add(o); box(full,wm,a,c,H,H+.02,b,d); }
  box(base,mat('#6d7072',{metalness:.5,roughness:.5}),120,222,-.07,-.03,538,562);
  // 벽 [x0,z0,x1,z1, 구멍(시작,끝,아래,위)], 걸레받이는 양쪽
  const dark=new T.MeshBasicMaterial({color:'#7b8186'});
  const wall=(x0,z0,x1,z1,o)=>{ const hz=x1-x0>z1-z0, p=(a,b,y0,y1)=>{ if(b-a<.5||y1-y0<.01)return; hz?box(full,wm,a,b,y0,y1,z0,z1):box(full,wm,x0,x1,y0,y1,a,b); if(y0<.01){ hz?box(full,skirt,a,b,-.05,.09,z0-1,z1+1):box(full,skirt,x0-1,x1+1,-.05,.09,a,b); hz?box(low,wm,a,b,-.05,.12,z0,z1):box(low,wm,x0,x1,-.05,.12,a,b); hz?box(plan,dark,a,b,2.6,2.61,z0,z1):box(plan,dark,x0,x1,2.6,2.61,a,b); } }, A=hz?x0:z0,B=hz?x1:z1; if(!o) return p(A,B,-.05,H); p(A,o[0],-.05,H); p(o[1],B,-.05,H); p(o[0],o[1],o[3],H); p(o[0],o[1],-.05,o[2]); };
  // 우리 집 앞
  wall(88,549,120,550); wall(222,549,391,550); box(full,wm,120,222,2.1,H,548.6,550); wall(390,330,391,549); wall(80,500,88,549);
  wall(-200,318,402,330,[232,330,1.35,1.9]);
  { const g=new T.MeshPhysicalMaterial({color:'#dfeaf0',transparent:true,opacity:.35,roughness:.3}); box(full,g,232,330,1.35,1.9,323,324); for(const [a,b,c,d] of [[232,330,1.35,1.4],[232,330,1.85,1.9],[232,237,1.35,1.9],[325,330,1.35,1.9]]) box(full,cream,a,b,c,d,319,327); }
  wall(-390,500,88,512);
  // 엘리베이터 홀
  wall(-522,0,-510,590); wall(-522,590,-378,602); wall(-390,512,-378,590);
  wall(-200,166,-168,330); wall(-200,0,-168,44); box(full,wm,-200,-168,2.12,H,44,166); box(low,wm,-200,-168,-.05,.12,40,44);
  wall(-364,0,-188,12,[-333,-217,-.05,2.12]); wall(-364,-260,-352,0); wall(-612,-220,-600,0); wall(-612,-232,-352,-220); wall(-600,0,-510,12);
  // 점검구 줄눈
  const Lx=(x,z0,z1,y0,y1)=>{ box(full,line,x,x+.5,y0,y0+.006,z0,z1); box(full,line,x,x+.5,y1,y1+.006,z0,z1); for(const z of[z0,z1]) box(full,line,x,x+.5,y0,y1,z-.35,z+.35); }, Lz=(z,x0,x1,y0,y1)=>{ box(full,line,x0,x1,y0,y0+.006,z,z+.5); box(full,line,x0,x1,y1,y1+.006,z,z+.5); for(const x of[x0,x1]) box(full,line,x-.35,x+.35,y0,y1,z,z+.5); };
  Lx(-510.1,120,210,.28,2.05); box(full,mat('#3a3c3f'),-510,-509,1.68,1.75,155,176); box(full,mat('#8d9193'),-510,-508.6,1.02,1.16,201,205); Lx(-510.1,25,75,.35,1.4); for(const z of[95,232]) box(full,line,-510,-508.8,0,H,z,z+3);
  Lx(389.4,390,455,.3,1.2); Lx(389.4,390,455,1.2,H-.02); Lz(330,-190,-90,.1,2.1); box(full,mat('#dcd9d2'),-3,60,.35,1.2,330,332.5); for(let i=0;i<6;i++) box(full,mat('#c5c1b9'),2,55,.42+i*.09,.47+i*.09,332.5,333.4); box(full,black(),24,34,1.06,1.13,332.5,333.2); box(full,mat('#e2362a',{emissive:'#e2362a',emissiveIntensity:.8}),28,30,1.085,1.105,333.2,333.5);
  // 소화전·경종 (엘리베이터 남쪽)
  Lx(-200.6,238,322,.12,1.25); Lx(-200.6,238,322,1.27,1.6); Lx(-200.6,238,322,1.62,H-.05); { const r=mat('#a8241f'),q=bar(full,r,.1,.05,-203,1.44,268,'x'), e=new T.Mesh(US,mat('#ff3a30',{emissive:'#ff2a20',emissiveIntensity:1})); e.scale.setScalar(.05); e.position.set(-203*s,1.47,295*s); full.add(e); }
  // 다른 집 문 두 곳 (번호 없음), 비상계단 문틀·유도등
  const nd=(x,z0,z1)=>{ box(full,brown,x,x+3,-.05,2.08,z0,z1); box(low,brown,x,x+3,-.05,.14,z0,z1); box(plan,mat('#3b332e'),x,x+3,2.6,2.612,z0,z1); box(full,mat('#a3a6a8',{metalness:.6,roughness:.45}),x+3,x+3.4,.02,1.25,z0+3,z0+20); box(full,black(),x+3.4,x+6,.88,1.12,z0+7,z0+14); }; nd(-510,498,586); nd(-600,-160,-60);
  box(full,mat('#eceae6'),-510,-508,1.32,1.47,474,486);
  for(const [a,b,c,d] of [[-336,-331,-.05,2.15],[-219,-214,-.05,2.15],[-336,-214,2.1,2.15]]) box(full,cream,a,b,c,d,-1,13.5); box(full,cream,-333,-329,-.04,2.08,-112,-1);
  box(full,mat('#f4f6f4'),-298,-262,2.18,2.36,12,16); box(full,mat('#1f9d61',{emissive:'#1fae6a',emissiveIntensity:.9}),-295,-285,2.2,2.34,16,16.5); box(full,mat('#1f9d61',{emissive:'#1fae6a',emissiveIntensity:.9}),-276,-265,2.2,2.34,16,16.5);
  { const w=mat('#ffffff'); const e=new T.Mesh(US,w); e.scale.setScalar(.018); e.position.set(-280*s,2.31,16.6*s); full.add(e); const b=box(full,w,-281.5,-278,2.23,2.29,16.2,16.8); b.rotation.z=-.3; }
  // 비상계단: 오른쪽은 올라가고 왼쪽은 내려감
  { const n=9,r=H*.5/n,t=31, st=mat('#c4beb1',{map:floorSpk(),roughness:.6}), rail=mat('#6a6563',{metalness:.3,roughness:.5});
    for(let i=0;i<n;i++){ box(full,st,-200+i*t,-200+n*t,-.05+i*r,-.05+(i+1)*r,-126,-2); if(i<n-1) box(full,st,-200+i*t,-200+(i+1)*t,-.35-(i+1)*r,-.05-(i+1)*r,-256,-136); }
    const X=-200+n*t; box(full,st,X,X+110,H*.5-.2,H*.5-.05,-260,0); for(let i=0;i<n;i++) box(full,st,X-(i+1)*t,X-i*t,H*.5+i*r-.12,H*.5+(i+1)*r-.05,-256,-136);
    box(full,wm,-352,X+110,-1.6,H*2,-272,-260); box(full,wm,-200,X+110,-.05,H*2,0,11); box(full,wm,X+110,X+122,-1.6,H*.5+.95,-260,0); box(full,wm,X+110,X+122,H*.5+1.5,H*2,-260,0); box(full,wm,X+110,X+122,H*.5+.9,H*.5+1.55,-260,-100); box(full,wm,X+110,X+122,H*.5+.9,H*.5+1.55,-30,0); box(full,cream,X+108,X+112,H*.5+1.2,H*.5+1.23,-100,-30);
    box(full,wm,-352,-200,H,H+.02,-260,0);
    const a=Math.atan2(r,t*s), L=Math.hypot(n*t*s,n*r); for(const y of[.18,.92]){ const o=bar(full,rail,y>.5?.026:.018,L,-200+n*t/2,n*r/2+y,-131); o.rotation.z=a-Math.PI/2; } for(let i=0;i<=n*2;i++) bar(full,rail,.009,.74,-200+i*t/2,i*r/2+.55,-131); box(full,rail,-205,-199,-.05,1.0,-134,-128); }
  // 엘리베이터
  { const [a,b,c,d]=CORRIDOR.car, wood=new T.MeshStandardMaterial({color:'#f0d9b8',map:woodTex(),roughness:.55}), W=(x0,x1,y0,y1,z0,z1,m=wood)=>box(full,m,x0,x1,y0,y1,z0,z1,1.2);
    wood.userData.up=1;
    W(a-14,c,-.07,-.05,b,d,mat('#a79c8a',{map:floorSpk(),roughness:.6})); box(low,mat('#a79c8a',{map:floorSpk()}),a-14,c,-.07,-.045,b,d); W(c,c+3,-.05,H,b,d); W(a,c,-.05,H,b-3,b); W(a,c,-.05,H,d,d+3); for(const [z0,z1] of [[b,44],[166,d]]) W(a-1,a+1,-.05,H,z0,z1,bronze); W(a-1,a+1,2.1,H,44,166,bronze); W(a,c,H-.03,H,b,d,bronze); for(const [p,q] of [[a+6,-76],[-72,c-6]]) W(p,q,H-.045,H-.03,b+6,d-6,glow);
    for(const g of [low]){ box(g,wood,c,c+3,-.05,.14,b,d); box(g,wood,a,c,-.05,.14,b-3,b); box(g,wood,a,c,-.05,.14,d,d+3); } for(const q of [[c,c+3,b,d],[a,c,b-3,b],[a,c,d,d+3]]) box(plan,dark,q[0],q[1],2.6,2.61,q[2],q[3]);
    for(const z of[b+45,d-45]) W(c-.5,c,-.05,H,z,z+.8,gold); for(const x of[-112,-48]){ W(x,x+.8,-.05,H,b,b+.5,gold); W(x,x+.8,-.05,H,d-.5,d,gold); } for(const z of[b+1.5,d-1.5]) bar(full,gold,.016,H,c-1.5,H/2,z);
    W(c-1,c-.4,1.05,1.65,b+45,d-45,mirrorMat()); W(-112,-48,1.05,1.65,b+.4,b+1,mirrorMat());
    bar(full,gold,.019,1.38,c-7,.82,105,'z'); bar(full,gold,.019,1.2,-72,.82,b+7,'x'); bar(full,gold,.019,1.2,-72,.82,d-7,'x'); for(const z of[60,150]) W(c-7,c,.8,.84,z,z+3,gold); for(const x of[-120,-28]){ W(x,x+3,.8,.84,b,b+7,gold); W(x,x+3,.8,.84,d-7,d,gold); }
    W(-108,-52,1.35,1.72,d-1,d-.4,mat('#c79a63')); W(-108,-52,.92,1.2,d-1.6,d-.4,mat('#5a4336',{metalness:.4,roughness:.45})); const bt=mat('#d5d7d8',{metalness:.6,roughness:.3}); for(let i=0;i<5;i++)for(let j=0;j<4;j++) bar(full,bt,.014,.012,-88+i*7,1.15-j*.058,d-2,'z'); W(-106,-97,1.12,1.18,d-2,d-1.5,mat('#1f5fb0'));
    W(a+1,a+1.6,.75,1.95,175,187,mat('#6d4f40',{metalness:.5,roughness:.4})); for(let j=0;j<9;j++)for(const z of[178,184]) bar(full,bt,.013,.012,a+2,1.35-j*.055,z,'x'); W(a+1.6,a+2,1.45,1.9,177,185,mat('#e9eaea')); W(a+2,a+2.3,1.7,1.9,177,185,black());
    W(a+1,a+5,1.2,1.85,22,42,black()); W(a+5,a+5.3,1.23,1.82,24,40,mat('#38466a',{emissive:'#2c3a66',emissiveIntensity:.5}));
    const cam=new T.Mesh(US,mat('#e9e7e1')); cam.scale.setScalar(.055); cam.position.set((c-8)*s,H-.1,(d-8)*s); full.add(cam);
    for(const [k,z0,z1] of [[-1,44,105],[1,105,166]]){ const o=W(-171,-166,-.05,2.1,z0,z1,bronze); o.userData.z=o.position.z; o.userData.k=k; doors.push(o); } W(-172,-154,-.055,-.045,44,166,metal()); for(const z of[42,166]) W(-172,-166,-.05,2.12,z,z+2,cream); W(-172,-166,2.1,2.12,42,168,cream);
    W(-202,-200,.92,1.32,186,195,mat('#b9bcbe',{metalness:.6,roughness:.35})); W(-202.5,-202,1.13,1.3,187,194,black()); W(-202.8,-202.4,1.2,1.23,189,192,mat('#ff7a2a',{emissive:'#ff6a1a',emissiveIntensity:1})); W(-202.5,-202,1.06,1.11,188,193,mat('#1f5fb0'));
    const y=mat('#c98f3a'); for(const z of[72,106]){ box(base,y,-262,-229,-.05,-.04,z,z+33); for(let i=0;i<6;i++)for(let j=0;j<6;j++){ const o=new T.Mesh(US,y); o.scale.set(.014,.006,.014); o.position.set((-259+i*5.4)*s,-.04,(z+3+j*5.4)*s); base.add(o); } } }
  for(const [x,z] of [[240,435],[-150,415],[-350,240],[-350,60],[-450,540],[-480,-100],[-276,-120]]){ const o=new T.Mesh(US,glow); o.scale.set(.13,.06,.13); o.position.set(x*s,H-.02,z*s); full.add(o); bar(full,cream,.17,.03,x,H-.015,z); }
  // 우리 집 앞 물건
  const put=(k,x,z,r,w,d,h,c,o={})=>{ const g=buildModel({k,w,d,h,c,...o}); g.position.set(x*s,-.05,z*s); g.rotation.y=r*Math.PI/180; base.add(g); };
  put('bike',60,362,0,165,46,100,'#7fc0bd',{bask:'#26282b'}); put('bike',222,360,180,115,40,78,'#f2f1ee',{bask:'#f2f1ee'}); put('wirerack',361,356,270,46,50,92,'#eeeeec');
  put('scooter',372,400,270,40,95,112,'#26282b'); put('scooter',368,436,270,30,62,78,'#3f8fd0'); put('scooter',368,470,270,30,62,78,'#e58aa8'); put('strollerf',368,525,270,46,34,78,'#4a3730');
  return {full,low,base,plan,doors,open:0,s};
}
// 가까이 가면 엘리베이터 문이 열림. 움직이는 중이면 true
function tickLift(C,P,dt){ const s=C.s, d=Math.hypot(P.x+168*s,P.z-105*s), to=d<2.1?1:0; if(Math.abs(C.open-to)<.001) return false; C.open=to>C.open?Math.min(to,C.open+dt*1.1):Math.max(to,C.open-dt*1.1); const e=C.open*C.open*(3-2*C.open); for(const o of C.doors) o.position.z=o.userData.z+o.userData.k*e*57*s; return true; }
