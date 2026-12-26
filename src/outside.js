/* 걸어보기 창밖 풍경: 사진을 참고해 그린 것(실제 사진은 쓰지 않음).
   남쪽(거실) = 먼 아파트 숲과 나무숲, 북쪽(아이방 1·주방) = 가까운 아파트 단지 */
function makeOutside(night) {
  const W=4096, H=1024, R=80, top=42, bot=-58, c=document.createElement('canvas'); c.width=W; c.height=H; const x=c.getContext('2d');
  let seed=7; const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647, py=H/(top-bot), hz=(top-1.6)*py; // hz: 눈높이 지평선
  const grad=(y0,y1,...s)=>{ const g=x.createLinearGradient(0,y0,0,y1); s.forEach((q,i)=>g.addColorStop(i/(s.length-1),q)); return g; };
  x.fillStyle=night?grad(0,hz,'#0c1424','#1c2a44','#3a4560'):grad(0,hz,'#7fb2e6','#a9cdf0','#dcebf6'); x.fillRect(0,0,W,H);
  x.fillStyle=night?grad(hz-10,H,'#1b2434','#10161f'):grad(hz-10,H,'#b9cad6','#8fa59b','#7d9186'); x.fillRect(0,hz-6,W,H);
  // u: 0=북, .25=서, .5=남, .75=동
  const ridge=(y,a,col)=>{ x.fillStyle=col; x.beginPath(); x.moveTo(0,H); for(let i=0;i<=W;i+=16){ const t=i/W*Math.PI*2; x.lineTo(i,y-a*(.5+.3*Math.sin(t*3+1)+.2*Math.sin(t*7))); } x.lineTo(W,H); x.fill(); };
  ridge(hz,16,night?'#26324a':'#b4c8dc');
  const tower=(u,w,h,base,col,win,step,acc)=>{ const X=u*W, y=hz-h; x.fillStyle=col; x.fillRect(X,y,w,h+base); if(rnd()<.6) x.fillRect(X+w*.3,y-7,w*.35,8); if(acc){ x.fillStyle=acc; x.fillRect(X+w*.72,y,w*.28,h+base); } x.fillStyle='rgba(30,45,70,.07)'; x.fillRect(X,y,w*.3,h+base);
    for(let j=y+step;j<hz+base-step*.6;j+=step) for(let i=X+step*.5;i<X+w-step*.6;i+=step){ if(night){ if(rnd()<.35){ x.fillStyle=rnd()<.7?'#ffdf9e':'#dfe9ff'; x.fillRect(i,j,step*.5,step*.45); } } else { x.fillStyle=win; x.fillRect(i,j,step*.6,step*.45); } } };
  const row=(u0,u1,n,h0,h1,w0,w1,base,cols,win,step,accs)=>{ for(let i=0;i<n;i++) tower(u0+(u1-u0)*(i+rnd()*.7)/n,w0+rnd()*(w1-w0),h0+rnd()*(h1-h0),base,cols[Math.floor(rnd()*cols.length)],win,step,accs&&rnd()<.4?accs[Math.floor(rnd()*accs.length)]:null); };
  const far=night?['#2b3850','#303d56']:['#b3c6da','#abc0d6','#bccddd'], mid=night?['#222d42','#273349']:['#98b0cb','#a3b8d0','#8fa9c6'], near=night?['#1f2938','#252f40']:['#e9ebec','#dcdfe2','#c9ced3','#f1f1ef'];
  row(.02,.98,120,18,46,14,30,20,far,'rgba(120,145,175,.25)',7); row(.55,.73,13,110,210,34,60,150,mid,'rgba(90,120,160,.35)',8); row(.35,.47,9,60,110,50,90,130,mid,'rgba(90,120,160,.35)',9); row(.45,.58,20,40,80,22,40,110,far,'rgba(110,135,170,.3)',7); row(.74,.86,9,50,90,34,60,150,mid,'rgba(90,120,160,.35)',9); row(.2,.34,10,50,95,36,64,150,mid,'rgba(90,120,160,.35)',9);
  // 나무숲
  for(let k=0;k<4;k++){ x.fillStyle=night?['#141d22','#121a1e','#10171a','#0e1416'][k]:['#8aa39a','#6f8d7e','#5c7b69','#4f6d5a'][k]; for(let i=0;i<620;i++){ const r=9+rnd()*13, X=W*(.2+.62*rnd()); x.beginPath(); x.arc(X,hz+118+k*62+rnd()*46,r,0,7); x.fill(); } x.fillRect(W*.2,hz+154+k*62,W*.62,H); }
  // 북쪽 가까운 단지
  const G=['#5f9a86','#6b7f8c','#8a949c']; for(const [a,b] of [[0,.13],[.87,1]]) { row(a,b,9,70,170,54,90,420,near,'rgba(70,90,115,.5)',12,G); row(a,b,6,10,90,80,120,480,near,'rgba(60,80,105,.55)',14,G); }
  if(!night){ x.fillStyle=grad(hz-90,hz+260,'rgba(225,238,248,0)','rgba(225,238,248,.5)','rgba(225,238,248,.05)'); x.fillRect(0,hz-90,W,350); for(let i=0;i<9;i++){ x.fillStyle='rgba(255,255,255,.10)'; const X=rnd()*W,Y=60+rnd()*160; for(let k=0;k<7;k++){ x.beginPath(); x.ellipse(X+k*34,Y+rnd()*10,50,8+rnd()*8,0,0,7); x.fill(); } } }
  const t=new T.CanvasTexture(c); t.colorSpace=T.SRGBColorSpace; t.anisotropy=8;
  const m=new T.Mesh(new T.CylinderGeometry(R,R,top-bot,96,1,true,Math.PI),new T.MeshBasicMaterial({map:t,side:T.BackSide,toneMapped:false})); m.position.y=(top+bot)/2;
  const g=new T.Mesh(new T.CircleGeometry(R,64),new T.MeshBasicMaterial({color:night?'#0e1416':'#4f6d5a',toneMapped:false})); g.rotation.x=-Math.PI/2; g.position.y=-(top-bot)/2+.05; m.add(g); return m;
}
