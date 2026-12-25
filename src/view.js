/* ---------- 14. VIEW: SIDELINE PERSPECTIVE, STADIUM & PITCH ----------
   The camera stands on the near touchline. World y (pitch length) runs across the
   screen, world x (pitch width) runs into it: the far side is higher and slightly
   narrower. Everything that does not move is painted once and then only scrolled. */
const KX=0.84, KY=0.30, TOPY=50, ZK=1, GH=46, FARK=0.88;
const ALONG=PITCH.y1-PITCH.y0, ACROSS=PITCH.x1-PITCH.x0, LEN=ALONG*KX;
function ax(wy){ return (PITCH.y1-wy)*KX; }              // 0 at the y1 goal
function dep(wx){ return (wx-PITCH.x0)/ACROSS; }         // 0 far, 1 near
function kx(wx){ return FARK+(1-FARK)*dep(wx); }
function XA(a,wx){ return (a-cam.x)*kx(wx)+W/2; }
function SX(wy,wx){ return XA(ax(wy),wx); }
function SY(wx){ return TOPY+(wx-PITCH.x0)*KY-cam.y; }
function camClamp(v){ return clamp(v, W*0.5-60, LEN-W*0.5+60); }
function camLow(){ return TOPY+(ACROSS+34)*KY+ADH+0.6-H; }
function camClampY(wx){ return clamp((wx-PITCH.x0)*KY+TOPY-TOP-VH*0.56, -RISE, Math.max(0,camLow())); }       // up to the stand, down to the near hoardings
function onScreen(p){ const x=SX(p.y,p.x), y=SY(p.x); return x>-14&&x<W+14&&y>TOP-4&&y<H+38; }
function hash(i,j){ const n=Math.sin(i*12.9898+j*78.233)*43758.5453; return n-Math.floor(n); }
function pt(a,wx){ return [XA(a,wx), SY(wx)]; }
function mk(w,h){ const c=document.createElement('canvas'); c.width=Math.ceil(w); c.height=Math.ceil(h); return c; }
function path(pts,close){ ctx.beginPath(); pts.forEach((p,i)=> i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); if(close) ctx.closePath(); }
function quad(pts, fill, stroke, lw){
  path(pts,true);
  if(fill){ ctx.fillStyle=fill; ctx.fill(); }
  if(stroke){ ctx.strokeStyle=stroke; ctx.lineWidth=lw; ctx.stroke(); }
}
function chain(pts,c,lw){ path(pts); ctx.strokeStyle=c; ctx.lineWidth=lw; ctx.stroke(); }

/* --- the hoardings --- */
const SKINS=['#f0c59a','#c98a5e','#e2ab7c','#8d5a3b'];
const ADS=[['PURA VIDA','#ffffff','#c8202f'],['SÚPER COMPAS','#12307c','#ffc72c'],['¡QUÉ GOLAZO!','#ffc72c','#12307c'],
           ['MEJENGA','#e8542a','#ffffff'],['¡VAMOS!','#ffffff','#12307c'],['BUENA NOTA','#1d7a46','#ffffff']];
let boards=null;
const ADW=112, ADH=15;                                   // eighty centimetres high, next to a player
const HAIR=['#2a1c14','#17120f','#5a3b22','#3c281a','#8c8c90'];
function paintStadium(){
  paintGround(M.ground,M.host,(M.host===M.home.team?M.away:M.home).team,M.weather==='lluvia');
}
function paintBoards(){
  boards=mk(ADS.length*ADW*R,ADH*R); const c=boards.getContext('2d'); c.scale(R,R);
  c.textAlign='center'; c.textBaseline='middle'; c.font='700 12px Compas,sans-serif';
  ADS.forEach((d,i)=>{ c.fillStyle=d[1]; c.fillRect(i*ADW,0,ADW,ADH); c.fillStyle=d[2]; c.fillText(d[0],i*ADW+ADW/2,ADH*0.54);
    c.fillStyle='rgba(0,0,0,.28)'; c.fillRect(i*ADW,ADH-1.2,ADW,1.2); c.fillRect((i+1)*ADW-0.8,0,0.8,ADH); });
}
function drawBoards(y,wx){                                // along a line of the pitch, from one corner to the other. They are fixed to the ground, so they never slide over it
  if(!boards) paintBoards(); const w=ADS.length*ADW, x=W/2-cam.x*kx(wx), a=Math.max(0,q(XA(-ENDIN-2,wx))), b=Math.min(W,q(XA(LEN+ENDIN+2,wx))); if(b<=a) return;
  ctx.save(); ctx.beginPath(); ctx.rect(a,q(y),b-a,ADH); ctx.clip(); for(let p=x-Math.ceil(x/w)*w; p<b; p+=w) if(p+w>a) ctx.drawImage(boards,q(p),q(y),w,ADH); ctx.restore();
}

/* --- goals: 124 wide and 46 high, so a player reaches three quarters of the bar --- */
function drawGoal(gy, inward){
  const aL=ax(gy), aB=ax(gy-inward*GOAL.depth), F=GOAL.x0, N=GOAL.x1;
  const fb=pt(aL,F), nb=pt(aL,N), Fb=pt(aB,F), Nb=pt(aB,N);
  if(Math.min(fb[0],Fb[0],nb[0],Nb[0])>W+10 || Math.max(fb[0],Fb[0],nb[0],Nb[0])<-10) return;
  const up=(p,k)=>[p[0],p[1]-GH*k], mid=(p,r,t)=>[lerp(p[0],r[0],t),lerp(p[1],r[1],t)];
  const ft=up(fb,1), nt=up(nb,1), Ft=up(Fb,0.86), Nt=up(Nb,0.86);
  quad([fb,nb,Nb,Fb],'rgba(8,26,16,.35)');
  quad([Ft,Nt,Nb,Fb],'rgba(12,30,60,.30)');
  ctx.beginPath();                                                  // net
  const line=(a,b)=>{ ctx.moveTo(a[0],a[1]); ctx.lineTo(b[0],b[1]); };
  for(let i=0;i<=12;i++){ const t=i/12; line(mid(ft,nt,t),mid(Ft,Nt,t)); line(mid(Ft,Nt,t),mid(Fb,Nb,t)); }
  for(let i=1;i<=5;i++){ const t=i/6; line(mid(Ft,Fb,t),mid(Nt,Nb,t)); line(mid(ft,fb,t),mid(Ft,Fb,t)); line(mid(ft,Ft,t),mid(nt,Nt,t)); }
  ctx.strokeStyle='rgba(255,255,255,.42)'; ctx.lineWidth=0.5; ctx.stroke();
  chain([Fb,Ft,Nt,Nb],'#cfd8e6',0.8);
  ctx.lineCap='round'; chain([fb,ft,nt,nb],'#0d1a3a',3); chain([fb,ft,nt,nb],'#ffffff',2); ctx.lineCap='butt';
}
function drawFlag(wy,wx){
  const x=q(SX(wy,wx)), y=q(SY(wx));
  ctx.fillStyle='#ffffff'; ctx.fillRect(x,y-15,1,15);
  ctx.fillStyle='#ffc72c'; ctx.fillRect(x+1,y-15,7,4.5);
}
const GRASS=Array.from({length:64},(_,i)=>[hash(i,3)*32,hash(i,8),i%3?1:0]);        // where a tuft sits in its patch, and whether it is in shade
const TURF={ seca:['#37a24c','#2e9143'], lluvia:['#2b8544','#247539'], 'sintética':['#2a9a72','#238763'], mojada:['#21805f','#1b7053'] };
const turf=()=>TURF[M.weather==='lluvia'&&M.ground.cesped==='sintetico'?'mojada':M.weather];
function drawPitch(){
  drawStand(cam.y,cam.x);
  const xT=PITCH.x0-18, xB=PITCH.x1+34, t=turf(), band=62, white='#f2f7f2';
  ctx.fillStyle=t[1]; ctx.fillRect(0,SY(xT),W,SY(xB)-SY(xT)+1);
  ctx.fillStyle=t[0]; ctx.beginPath();
  for(let i=Math.floor((cam.x-W)/band/2)*2; i*band<cam.x+W; i+=2){
    const a=i*band; const p=[pt(a,xT),pt(a+band,xT),pt(a+band,xB),pt(a,xB)];
    ctx.moveTo(p[0][0],p[0][1]); for(let k=1;k<4;k++) ctx.lineTo(p[k][0],p[k][1]); ctx.closePath();
  }
  ctx.fill();
  // tufts of grass: on a plain green you could not see the ground go by, and a man running with the camera seemed to run on the spot
  const g0=Math.max(0,Math.floor((cam.y+TOP-TOPY)/KY/64)), g1=Math.min((xB-xT)/64,g0+VH/KY/64+2);
  for(const shade of [1,0]){
    ctx.fillStyle=shade?'rgba(4,58,24,.36)':'rgba(205,255,160,.24)';
    for(let i=Math.floor((cam.x-W*0.6)/32); i*32<cam.x+W*0.6; i++) for(let j=g0;j<g1;j++){
      const s=GRASS[((i*7+j*13)%64+64)%64]; if(s[2]!==shade) continue;
      const x=q((i*32+s[0]-cam.x)*kx(xT+j*64)+W/2), y=q(SY(xT+(j+s[1])*64)); ctx.fillRect(x,y,1.75,0.5); ctx.fillRect(x+0.5,y-0.5,0.5,0.5);
    }
  }
  ctx.fillStyle='rgba(0,0,0,.20)'; ctx.fillRect(0,SY(xT),W,2);
  drawEnds();
  const aMid=ax(CY);
  quad([pt(0,PITCH.x0),pt(LEN,PITCH.x0),pt(LEN,PITCH.x1),pt(0,PITCH.x1)],null,white,1);
  chain([pt(aMid,PITCH.x0),pt(aMid,PITCH.x1)],white,1);
  const arc=(wy,wx,s,r,from,to)=>{ const o=[]; for(let i=0;i<=28;i++){ const th=from+(to-from)*i/28; o.push(pt(ax(wy+Math.cos(th)*s*r),wx+Math.sin(th)*r)); } return o; };
  chain(arc(CY,CX,1,BOX.arc,0,Math.PI*2),white,1);
  const spot=(wy)=>{ const p=pt(ax(wy),CX); ctx.fillStyle=white; ctx.fillRect(q(p[0]-1),q(p[1]-0.7),2.4,1.5); };
  spot(CY);
  const bite=Math.acos((BOX.deep-BOX.spot)/BOX.arc);
  for(const s of [1,-1]){
    const gy=s>0?PITCH.y0:PITCH.y1, aG=ax(gy), box=(d,w)=>quad([pt(aG,CX-w),pt(ax(gy+d*s),CX-w),pt(ax(gy+d*s),CX+w),pt(aG,CX+w)],null,white,1);
    if(Math.abs(aG-cam.x)>W+BOX.deep) continue;
    box(BOX.deep,BOX.half); box(BOX.small,BOX.smallHalf); spot(gy+BOX.spot*s);
    chain(arc(gy+BOX.spot*s,CX,s,BOX.arc,-bite,bite),white,1);      // the arc outside the box
    chain(arc(gy,PITCH.x0,s,16,0,Math.PI/2),white,1); chain(arc(gy,PITCH.x1,s,16,0,-Math.PI/2),white,1);
    drawFlag(gy,PITCH.x0);
  }
  drawGoal(PITCH.y0,1); drawGoal(PITCH.y1,-1);
  drawBoards(SY(xB)+0.6,xB);
}

/* ---------- 15. PLAYERS ----------
   An original footballer with the proportions of an adult, modelled in three dimensions and
   rendered beforehand (figuras/). The page carries, for every cell of every frame, which
   material it is and how much light falls on it. The colours of the club, the skin and the
   number are put in here, the first time a player needs a frame, and the result is kept.   */
const CELL=0.5;                                          // size of a cell in view units
const LOOKS=[['#eebf98','#2a1a12'],['#c18358','#19110d'],['#e0a87c','#4a2f1c'],['#7c4c33','#130d0b'],['#efc6a2','#9a6a30'],['#a8693f','#1c130f'],['#d59a6c','#241812']];
const BOOTS=['#1b1c22','#f1f1ee','#e4372f','#d9ee3c','#2aa7e8','#ff8a2a','#23242b'];
const DIGITS={0:'111101101101111',1:'010110010010111',2:'111001111100111',3:'111001011001111',4:'101101111001001',5:'111100111001111',6:'111100111101111',7:'111001010010010',8:'111101111101111',9:'111101111001111'};
const WEAVE={stripes:1,hoops:2,halves:4,sash:8,solid:0};
const SPR=new Map(), KITS=new Map();                      // drawings already coloured, the latest used last; what everybody wears
function keep(key,c){ SPR.set(key,c); if(SPR.size>2400) SPR.delete(SPR.keys().next().value); return c; }
function kept(key){ const c=SPR.get(key); if(c){ SPR.delete(key); SPR.set(key,c); } return c; }
const ART_CELLS=inflate(Uint8Array.from(atob(ART),c=>c.charCodeAt(0)),ART_SIZE), FR=[];
(()=>{ let a=FRAMES*4, b=a+CELLS;                       // where each frame starts in the three layers: cells, weave, number
  const s=v=>v>127?v-256:v, shirts=(ART_SIZE-b)/2;
  for(let i=0;i<FRAMES;i++){ const [x,y,w,h]=ART_CELLS.subarray(i*4,i*4+4); FR.push({x:s(x),y:s(y),w,h,a,b,n:b+shirts}); for(const e=a+w*h;a<e;a++) if((ART_CELLS[a]-1)>>3===2) b++; }
})();
function inflate(src,size){                              // unpacks raw deflate, so that no browser feature is needed for it
  const out=new Uint8Array(size), LB=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258], LE=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0];
  const DB=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577], ORD=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];
  let p=0, o=0, hold=0, n=0, last=0;
  const bits=k=>{ while(n<k){ hold|=src[p++]<<n; n+=8; } const v=hold&((1<<k)-1); hold>>>=k; n-=k; return v; };
  const tree=len=>{ const count=new Uint16Array(16), at=[0,0], sym=[]; for(const l of len) count[l]++; count[0]=0; for(let i=1;i<15;i++) at[i+1]=at[i]+count[i]; len.forEach((l,i)=>{ if(l) sym[at[l]++]=i; }); return {count,sym}; };
  const read=t=>{ let code=0, first=0, i=0; for(let l=1;l<16;l++){ code|=bits(1); const c=t.count[l]; if(code-c<first) return t.sym[i+code-first]; i+=c; first=(first+c)<<1; code<<=1; } return 256; };
  while(!last){
    last=bits(1); const type=bits(2); let lit, dst;
    if(type===2){
      const nl=bits(5)+257, nd=bits(5)+1, nc=bits(4)+4, cl=Array(19).fill(0), len=[]; for(let i=0;i<nc;i++) cl[ORD[i]]=bits(3); const ct=tree(cl);
      while(len.length<nl+nd){ const s=read(ct); if(s<16) len.push(s); else { const v=s===16?len[len.length-1]:0; for(let k=s===16?3+bits(2):s===17?3+bits(3):11+bits(7);k--;) len.push(v); } }
      lit=tree(len.slice(0,nl)); dst=tree(len.slice(nl));
    } else { lit=tree(Array.from({length:288},(_,i)=>i<144?8:i<256?9:i<280?7:8)); dst=tree(Array(30).fill(5)); }
    for(let s;(s=read(lit))!==256;){ if(s<256) out[o++]=s; else { let l=LB[s-257]+bits(LE[s-257]); const d=read(dst), back=DB[d]+bits(d<4?0:(d>>1)-1); while(l--){ out[o]=out[o-back]; o++; } } }
  }
  return out;
}
/* eight steps from shade to light: shadows turn cooler, black keeps its folds, white its greys */
function ramp(hex){
  let c=hex2rgb(hex); const lum=(c[0]*0.3+c[1]*0.59+c[2]*0.11)/255, low=0.36+0.2*lum, r=[];
  if(lum<0.16) c=c.map(v=>v+(0.16-lum)*110);
  for(let i=0;i<8;i++){ const t=i/7, f=low+(1.03-low)*Math.min(1,t/0.72), hi=Math.max(0,(t-0.72)/0.28)*(lum<0.2?0.17:0.24), cool=(1-t)*(0.1+0.12*lum);
    r.push(c.map((v,k)=>{ const s=v*f*(1-cool*[1,0.45,0][k])+(k===2?9*(1-t):0); return Math.min(255,s+(255-s)*hi); })); }
  return r;
}
function backNumber(num){                                // a plain patch on the back with the figures on it: 7 rows of 12 narrow columns, 0 nothing, 1 patch, 2 figure
  const m=new Uint8Array(84), put=(r,c,v)=>{ if(c>=0&&c<12) m[r*12+c]=Math.max(m[r*12+c],v); }, bar=(c,d)=>{ for(let i=0;i<15;i++) for(let k=0;k<2;k++) if(DIGITS[d][i]==='1') put(1+Math.floor(i/3),c+(i%3)*2+k,2); };
  const from=num>9?1:2, to=num>9?10:9; for(let r=0;r<7;r++) for(let c=from;c<=to;c++) put(r,c,1);
  if(num===10){ for(let r=1;r<6;r++){ put(r,1,2); put(r,2,2); } bar(4,0); } else if(num===11){ for(let r=1;r<6;r++) for(const c of [3,4,7,8]) put(r,c,2); } else bar(3,num);
  return m;
}
function dress(side, gk, num){                           // one ramp per material
  const pal=gk?side.gkPal:side.pal, look=LOOKS[(num+(side===M.home?0:3))%LOOKS.length], skin=ramp(look[0]), shirt=ramp(pal.base), alt=ramp(pal.alt), glove=ramp('#f4f6fa');
  return {m:[skin,ramp(look[1]),shirt,ramp(pal.shorts),ramp(pal.socks),ramp(BOOTS[(num+side.team.atk)%BOOTS.length]),alt,gk?shirt:skin,gk?glove:skin,gk?shirt:skin,gk?shirt:alt], alt, num:ramp(pal.num), back:gk?null:backNumber(num), weave:WEAVE[pal.pattern]};
}
function figure(side, gk, num, f, flip){                 // a canvas with one pixel per cell
  const who=(side===M.home?'h':'a')+num, key=who+'/'+f+(flip?'-':'+'); let c=kept(key); if(c) return c;
  let d=KITS.get(who); if(!d) KITS.set(who,d=dress(side,gk,num));
  const {w,h,a,b,n}=FR[f], bit=flip&&d.weave===8?16:d.weave; let k=b, j=n;
  c=mk(w,h); const g=c.getContext('2d'), im=g.createImageData(w,h), px=im.data;
  for(let i=0;i<w*h;i++){ const v=ART_CELLS[a+i]; if(!v) continue;
    const m=(v-1)>>3; let r=d.m[m];
    if(m===2){ const x=ART_CELLS[k++], s=ART_CELLS[j++]-1; let on=!!(x&bit); if(flip&&bit===4) on=!on;
      if(s>=0&&d.back){ const k2=d.back[flip?s-s%12+11-s%12:s]; if(k2) on=k2===2?2:0; }
      if(on) r=on===2?d.num:d.alt; }
    const q=r[(v-1)&7], o=(flip?i-i%w+w-1-i%w:i)*4; px[o]=q[0]; px[o+1]=q[1]; px[o+2]=q[2]; px[o+3]=255; }
  g.putImageData(im,0,0); return keep(key,c);
}
/* From the hips down the legs lean by (ex, ey), so that the foot on the grass stays exactly where it landed while the body glides on. */
const HIP=16;                                            // view units from the grass to the hips
function limbs(img, f, flip, s, ex, ey, draw){           // hands over the drawing in two pieces: from the hips up, and the legs
  const r=FR[f], x=(flip?-r.x-r.w:r.x)*s, cut=ex||ey?clamp(-HIP/CELL-r.y,0,r.h):r.h;
  if(cut) draw(()=>ctx.drawImage(img,0,0,r.w,cut,x,r.y*s,r.w*s,cut*s),0,0);
  if(cut<r.h) draw(()=>ctx.drawImage(img,0,cut,r.w,r.h-cut,x,(r.y+cut)*s,r.w*s,(r.h-cut)*s),ex,ey);
}
function stamp(img, f, x, y, flip, scale, ex, ey){       // drawn from the point on the grass under the hips
  limbs(img,f,flip,CELL*(scale||1),ex||0,ey||0,(part,a,b)=>{ ctx.save(); ctx.transform(1,0,a/HIP,1+b/HIP,q(x)+a,q(y)+b); part(); ctx.restore(); });
}
function cast(f, x, y, flip, lift, scale, ex, ey){       // the shadow on the grass: the same outline laid down, away from the sun
  const key='s'+f+(flip?'-':'+'), r=FR[f]; let c=kept(key);
  if(!c){ c=mk(r.w,r.h); const g=c.getContext('2d'), im=g.createImageData(r.w,r.h); for(let i=0;i<r.w*r.h;i++) if(ART_CELLS[r.a+i]){ const o=(flip?i-i%r.w+r.w-1-i%r.w:i)*4; im.data[o]=4; im.data[o+1]=24; im.data[o+2]=16; im.data[o+3]=96; } g.putImageData(im,0,0); keep(key,c); }
  const up=lift||0;
  limbs(c,f,flip,CELL*(scale||1),ex||0,ey||0,(part,a,b)=>{ ctx.save(); if(M.weather==='lluvia') ctx.globalAlpha=0.4; ctx.transform(1,0,a/HIP-0.5,b/HIP+0.26,x+up*0.5+a,y-up*0.26+b); part(); ctx.restore(); });
}
/* which way a body faces on the screen, in eighths of a turn: 0 right, 2 towards you, 4 left, -2 away */
const FACING={'0':[0,0],'1':[1,0],'2':[2,0],'3':[1,1],'4':[0,1],'-4':[0,1],'-3':[3,1],'-2':[4,0],'-1':[3,0]};
function facing(p, dx, dy, margin){                       // turns only when the change is clear, so that nobody flickers between two views
  const a=Math.atan2(dx,-dy)*4/Math.PI, d=p.look===undefined?9:Math.abs(((a-p.look+12)%8+8)%8-4); if(d>margin) p.look=Math.round(a); return FACING[p.look]||FACING[0];
}
const BEATS={over:[-0.17,-0.05,0.1,0.22], nod:[-0.04,0.08], fly:[-0.12,0.05,0.2], volley:[-0.05,0.04,0.14]};        // when each drawing of a finish in the air gives way to the next: 0 is when he hits it
function poseOf(p){                                       // the frame a player is in, whether it is mirrored, and how high he is off the ground
  const gk=p.role==='GK', won=M.phase==='goal'&&M.scorer===p.side, still=(p.gait===0&&p.kickT<=0)||M.phase==='half'||M.phase==='ft'||M.phase==='choice', a=p.act;
  if(a) return [F[a.k]+BEATS[a.k].filter(t=>a.t>=t).length, a.left?1:0, a.up];
  if(gk&&p.down>0) return [F.dive+(p.dive>0?0:2)+(p.leap>0||p.down>0.5?0:1), p.dir>0?1:0, 0];
  if(p.down>0) return [F.fall+(p.down<0.6?1:0), p.face.y>0?1:0, 0];
  if(p.slide>0){ const [d,m]=facing(p,p.face.x,p.face.y,0.62); return [F.slide+d,m,0]; }
  if(!still){ const [d,m]=viewOf(p.way); return p.kickT>0?[F.kick+d*4+p.f,m,0]:[[0,F.walk,F.jog,F.run][p.gait]+d*STEPS+p.f,m,0]; }
  if(won&&!gk&&M.pt<PARTY-0.4){                                   // half of them leap with a fist in the air, the rest raise both arms
    if(p.num%2){ const t=(clock*1.25+p.num*0.31)%1; return t<0.2?[F.cheer,0,0]:t<0.8?[F.cheer+1,p.num>5?1:0,34*((t-0.2)/0.6)*((0.8-t)/0.6)]:[F.cheer+2,0,0]; }
    return [F.cheer+2+Math.floor(clock*4+p.num)%2,0,0]; }
  const has=ball.owner===p, [d,m]=gk&&has?facing(p,0,p.dir,0.62):has?facing(p,p.face.x,p.face.y,0.62):facing(p,ball.x-p.x,ball.y-p.y,1.15);      // a man standing still only turns for a good reason
  return gk&&(has||M.phase==='play'&&dist(p,ball)<700)?[(has?F.hold:F.ready)+Math.min(d,3),m,0]:[F.stand+d,d===2||d===4?p.num%2:m,0];        // not everybody rests on the same leg
}
function shadow(x,y,w){ ctx.fillStyle='rgba(4,24,16,.36)'; ctx.beginPath(); ctx.ellipse(x,y,w/2,w*0.19,0,0,Math.PI*2); ctx.fill(); }
/* --- who you are, and who a pass would reach --- */
function ring(x,y,c,r){ r=r||11; ctx.strokeStyle=c; ctx.lineWidth=1.6; ctx.beginPath(); ctx.ellipse(x,y,r,r*0.4,0,0,Math.PI*2); ctx.stroke(); }
/* a team-mate out of sight: where the way to him leaves the view, and whether he is free */
function offMark(o){
  if(onScreen(o)) return null;
  const p=M.control, e=13*UI, x0=clamp(SX(p.y,p.x),e,W-e), y0=clamp(SY(p.x)-10,TOP+e,H-e), dx=SX(o.y,o.x)-x0, dy=SY(o.x)-10-y0, map=radar();
  const k=Math.min(1,dx?((dx>0?W-e:e)-x0)/dx:1,dy?((dy>0?H-e:TOP+e)-y0)/dy:1), x=x0+dx*k, sign=TOP+VH*0.6+11*UI; let y=y0+dy*k;
  if(x<map.x+map.w+e) y=Math.max(y,TOP+map.y+map.h+e);                                       // not on the map
  if((x>W/2)===(M.home.dir<0) && Math.abs(y-sign)<21*UI) y=sign+(y<sign?-21:21)*UI;         // nor on the sign that says which way you attack (#dir)
  return {x, y, a:Math.atan2(dy,dx), free:nearestOpp(o).d>55};
}
function sign(x,y,draw){ ctx.save(); ctx.translate(x,y); ctx.scale(UI,UI); draw(); ctx.restore(); }                  // a mark has the same size on the screen wherever the camera is
function star(x,y,r){                                      // the best player of each team
  path(Array.from({length:10},(_,i)=>{ const a=i*Math.PI/5-Math.PI/2, k=i%2?r*0.44:r; return [x+Math.cos(a)*k,y+Math.sin(a)*k]; }),true); ctx.lineJoin='round'; ctx.strokeStyle='#0b1f55'; ctx.lineWidth=1.8; ctx.stroke(); ctx.fillStyle='#ffc72c'; ctx.fill(); ctx.lineJoin='miter';
}
function drawMarks(){
  const p=M.control; if(!p || M.demo || M.phase==='goal' || M.phase==='sede') return;
  for(const s of [M.home,M.away]){ const o=s.list[1+ACE], y=SY(o.x)-34-5*UI; if(o!==p&&onScreen(o)&&y>TOP+4) star(SX(o.y,o.x),y,4.2*UI); }
  if(M.next && M.phase==='play'){ if(onScreen(M.next)) ring(SX(M.next.y,M.next.x),SY(M.next.x),'#8fd3ff'); }                                    // whom the third button would give you
  if(M.flash>0) ring(SX(p.y,p.x),SY(p.x),'#ffffff',11+M.flash*52);
  if((ball.owner===p||coming(p)||p.act) && inShootRange(p) && M.phase==='play'){                                     // the corner a shot would go to
    const g=goalMouth(p.dir), a=pointing(), keeper=other(p.side).gk, side=a&&Math.abs(a.x)>0.4?Math.sign(a.x):keeper.x>g.x?-1:1, wx=g.x+side*57, x=SX(g.y+p.dir*-8,wx), y=SY(wx)-GH*0.42, r=5.2+Math.sin(clock*9)*0.7;
    if(x>-8&&x<W+8) sign(x,y,()=>{ for(const [c,l] of [['#0b1f55',3.4],['#ffc72c',1.8]]){ ctx.strokeStyle=c; ctx.lineWidth=l; ctx.beginPath(); ctx.arc(0,0,r,0,Math.PI*2); for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){ ctx.moveTo(u*(r-1.6),v*(r-1.6)); ctx.lineTo(u*(r+3),v*(r+3)); } ctx.stroke(); } });
  }
  if(p.act) return;                                       // nothing over him while he does it
  ctx.font='700 9px Compas,sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
  sign(clamp(SX(p.y,p.x),12*UI,W-12*UI),Math.max(TOP+13*UI,SY(p.x)-34-5*UI)+Math.sin(clock*6)*1.2*UI,()=>{
    ctx.fillStyle='#12307c'; path([[-10,-11],[10,-11],[10,0],[4.5,0],[0,5],[-4.5,0],[-10,0]],true); ctx.fill();
    ctx.fillStyle='#ffc72c'; path([[-9,-10],[9,-10],[9,-1],[4,-1],[0,3.4],[-4,-1],[-9,-1]],true); ctx.fill();
    ctx.fillStyle='#12307c'; ctx.fillText('VOS',0,-5); if(p.ace) star(10,-10,4.4); });
  const mate=ball.owner===p||coming(p)&&!p.air?M.mate:null; if(!mate||mate===p) return;
  const mx=SX(mate.y,mate.x), my=SY(mate.x), fx=SX(p.y,p.x), fy=SY(p.x), d=Math.hypot(mx-fx,my-fy)||1, ux=(mx-fx)/d, uy=(my-fy)/d;
  const m=offMark(mate); if(!m) ring(mx,my,'#8fd3ff');
  else sign(m.x,m.y,()=>{ const c=Math.cos(m.a), s=Math.sin(m.a), on=m.free?'#8fd3ff':'#0b1f55', off=m.free?'#0b1f55':'#8fd3ff'; ctx.fillStyle=on; ctx.strokeStyle=off; ctx.lineWidth=1.1;       // his number: light when he is free, dark when he is marked
    path([[c*12,s*12],[c*4-s*5.6,s*4+c*5.6],[c*4+s*5.6,s*4-c*5.6]],true); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0,0,7.2,0,Math.PI*2); ctx.fill(); ctx.stroke(); ctx.fillStyle=off; ctx.fillText(mate.num,0,0.4); if(mate.ace) star(m.x>W/2?-6:6,-6.5,3.8); });
  sign(fx+ux*(11+11*UI),fy+uy*(4+9*UI),()=>{ path([[ux*8,uy*8],[-ux*5-uy*4.8,-uy*5+ux*4.8],[-ux*2,-uy*2],[-ux*5+uy*4.8,-uy*5-ux*4.8]],true); ctx.fillStyle='#8fd3ff'; ctx.fill(); ctx.strokeStyle='#0b1f55'; ctx.lineWidth=0.9; ctx.stroke(); });
}
/* --- the ball: twelve dark patches on a sphere that really rolls --- */
const BALL_R=2.75, ball3d={at:[1,0,0,0,1,0,0,0,1], x:0, y:0, img:mk(12,12)};
const PATCHES=(()=>{ const g=(1+Math.sqrt(5))/2, n=Math.hypot(1,g), o=[]; for(const a of [1,-1]) for(const b of [g,-g]) o.push([0,a/n,b/n],[a/n,b/n,0],[b/n,0,a/n]); return o; })();
function roll(dx,dz){                                      // dx to the right, dz towards you, in view units
  const l=Math.hypot(dx,dz); if(!(l>0.01)) return; const a=Math.min(l/BALL_R,1.2), x=dz/l, z=-dx/l, c=Math.cos(a), s=Math.sin(a), k=1-c, m=ball3d.at;
  const r=[c+x*x*k,-z*s,x*z*k, z*s,c,-x*s, x*z*k,x*s,c+z*z*k];
  ball3d.at=[0,1,2].flatMap(i=>[0,1,2].map(j=>r[i*3]*m[j]+r[i*3+1]*m[3+j]+r[i*3+2]*m[6+j]));
}
function ballAt(x,y,r){
  const g=ball3d.img.getContext('2d'), im=g.createImageData(12,12), m=ball3d.at;
  for(let i=0;i<144;i++){ const X=(i%12-5.5)/5.7, Y=(5.5-Math.floor(i/12))/5.7, d=X*X+Y*Y; if(d>1) continue; const Z=Math.sqrt(1-d);
    const u=[0,1,2].map(j=>m[j]*X+m[3+j]*Y+m[6+j]*Z), dark=PATCHES.some(p=>p[0]*u[0]+p[1]*u[1]+p[2]*u[2]>0.925);
    const v=clamp(0.42+0.62*(-0.38*X+0.72*Y+0.55*Z),0.4,1); im.data.set(dark?[52*v,54*v,68*v,255]:[255*v,255*v,Math.min(255,255*v+14),255],i*4); }
  g.putImageData(im,0,0); ctx.drawImage(ball3d.img,q(x-r*1.05),q(y-r*1.05),r*2.1,r*2.1);
}
function drawRain(){
  ctx.strokeStyle='rgba(205,228,255,.5)'; ctx.lineWidth=0.7; ctx.beginPath();
  for(let i=0;i<70;i++){ const y=(clock*260+i*97)%(H+30)-10, x=(i*53+Math.floor(clock*90))%(W+30)-10; ctx.moveTo(x,y); ctx.lineTo(x-3,y+9); }
  ctx.stroke();
}
function drawMatchScene(){
  drawPitch();
  const ents=[], o=ball.owner, held=o&&o.role==='GK'; let bx=SX(ball.y,ball.x), by=SY(ball.x);
  for(const p of players){ const x=SX(p.y,p.x), y=SY(p.x); if(x>-40&&x<W+40&&y>TOP-6&&y<H+42) { const at=poseOf(p), on=!at[2]&&at[0]<F.stand; ents.push({p, d:p.x, x, y, at, ex:on?p.ex:0, ey:on?p.ey*KY/KX:0}); } }
  for(const e of ents) cast(e.at[0],e.x,e.y,e.at[1],e.at[2],1,e.ex,e.ey);                          // everything lying on the grass first
  if(!held) shadow(bx,by,7/(1+ball.z*0.012));
  if(!M.demo&&M.control&&M.phase!=='goal'&&M.phase!=='sede') ring(SX(M.control.y,M.control.x),SY(M.control.x),'#ffc72c');
  roll((ball3d.y-ball.y)*KX,(ball.x-ball3d.x)*KX); ball3d.x=ball.x; ball3d.y=ball.y;
  let depth=o?o.x+0.5:ball.x, up=ball.z*ZK+BALL_R;
  if(held){ const a=(o.look||0)*Math.PI/4; bx=SX(o.y,o.x)+Math.cos(a)*5; by=SY(o.x)+Math.sin(a)*1.8; up=21.5; depth=o.x+(Math.sin(a)<-0.1?-0.5:0.5); }      // in his hands
  ents.push({d:depth}); ents.sort((a,b)=>a.d-b.d);                                       // far touchline first
  for(const e of ents){ if(!e.p){ ballAt(bx,by-up,BALL_R); continue; } const [f,m,up2]=e.at, p=e.p; stamp(figure(p.side,p.role==='GK',p.num,f,m),f,e.x,e.y-up2,m,1,e.ex,e.ey); }
  for(const b of M.bits){ const x=q(SX(b.y,b.x)), y=q(SY(b.x)-b.z); ctx.fillStyle=b.c; ctx.fillRect(x,y,1.25,b.g===0?1.75:1.25); }
  if(M.weather==='lluvia') drawRain();
  drawMarks(); if(!M.demo&&M.phase!=='sede') drawRadar();
}
/* --- the whole pitch at a glance, with what you are looking at --- */
function radar(){ const w=(W>VH*1.3?54:62)*UI; return {x:6*UI, y:6*UI, w, h:w*ACROSS/ALONG}; }
function drawRadar(){
  const {x:x0,y,w,h}=radar(), y0=TOP+y, kx2=w/ALONG, ky2=h/ACROSS, at=(wx,wy)=>[x0+(PITCH.y1-wy)*kx2, y0+(wx-PITCH.x0)*ky2];
  ctx.fillStyle='rgba(8,44,32,.84)'; ctx.fillRect(x0-2,y0-2,w+4,h+4);
  ctx.strokeStyle='rgba(255,255,255,.5)'; ctx.lineWidth=0.5; ctx.strokeRect(x0,y0,w,h); ctx.beginPath(); ctx.moveTo(x0+w/2,y0); ctx.lineTo(x0+w/2,y0+h);
  for(const s of [0,1]){ const d=BOX.deep*kx2, b=BOX.half*2*ky2; ctx.rect(s?x0+w-d:x0,y0+(h-b)/2,d,b); } ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.rect(x0-2,y0-2,w+4,h+4); ctx.clip(); ctx.strokeStyle='#ffc72c'; ctx.lineWidth=0.7;
  ctx.strokeRect(x0+(cam.x-W/2)/KX*kx2, y0+(TOP-TOPY+cam.y)/KY*ky2, W/KX*kx2, VH/KY*ky2); ctx.restore();
  const dot=(p,c,k)=>{ const [x,y]=at(p.x,p.y), r=k*UI; ctx.fillStyle=c; ctx.fillRect(x-r,y-r,r*2,r*2); };
  const tone=s=>{ const c=hex2rgb(s.kit.shirt), l=c[0]*0.3+c[1]*0.59+c[2]*0.11; return l<45?(kitClash(s.kit.alt,other(s).kit.shirt)?'#f2f2f2':s.kit.alt):l<85?shade(s.kit.shirt,1.45):s.kit.shirt; };       // dark shirts would not show on the map
  for(const s of [M.away,M.home]){ const c=tone(s); for(const p of s.list) dot(p,p.role==='GK'?s.gkPal.base:c,1.15); }
  if(M.control) { dot(M.control,'#12307c',2); dot(M.control,'#ffc72c',1.45); }
  dot(ball,'#ffffff',1.1);
}

/* --- penalties, seen from behind the kicker --- */
function drawPenScene(){
  const mine=penUserKicks(), g0=W/2-100, g1=W/2+100, gy=62, gh=62, line=gy+gh;
  const edge=78, near=1.25; ctx.save(); ctx.imageSmoothingEnabled=true; ctx.translate(W/2,TOP); ctx.scale(near,near); ctx.translate(-W/2,-TOP); drawStand(stand?stand.foot-TOP-(edge-TOP)/near:0,LEN/2); ctx.restore();         // the public at the size that goes with the keeper
  ctx.fillStyle=turf()[1]; ctx.fillRect(0,edge,W,H);
  ctx.fillStyle=turf()[0]; for(let y=edge,h=9;y<H;y+=h*2,h*=1.4) ctx.fillRect(0,y,W,h);
  ctx.fillStyle='rgba(0,0,0,.22)'; ctx.fillRect(0,edge,W,2.5);
  ctx.fillStyle='#f2f7f2'; ctx.fillRect(0,line,W,1.4);
  ctx.fillStyle='rgba(12,30,60,.42)'; ctx.fillRect(g0,gy,200,gh);
  ctx.beginPath(); for(let x=g0+8;x<g1;x+=8){ ctx.moveTo(x,gy); ctx.lineTo(x,line); } for(let y=gy+8;y<line;y+=8){ ctx.moveTo(g0,y); ctx.lineTo(g1,y); }
  ctx.strokeStyle='rgba(255,255,255,.38)'; ctx.lineWidth=0.6; ctx.stroke();
  const zone=d=>W/2+d*66;
  if(pens.phase==='aim') for(const d of [-1,0,1]){
    ctx.fillStyle=pens.sel===d?'rgba(255,199,44,.42)':'rgba(255,255,255,.13)'; ctx.fillRect(zone(d)-31,gy+4,62,gh-6);
  }
  chain([[g0,line],[g0,gy],[g1,gy],[g1,line]],'#0d1a3a',5); chain([[g0,line],[g0,gy],[g1,gy],[g1,line]],'#ffffff',3.4);
  const anim=pens.phase==='anim', t=anim?pens.anim-PEN_KICK:-1, k=clamp(t/PEN_FLY,0,1), gkSide=mine?M.away:M.home, kick=mine?M.home:M.away, dive=pens.kdir&&t>0;
  const kxp=W/2+(dive?pens.kdir*(8+50*k):0), lift=dive?Math.sin(k*Math.PI*0.8)*10:0, kf=dive?F.pen+(k<0.25?0:t<0.62?1:2):F.ready+2, kflip=dive&&pens.kdir>0?1:0;
  cast(kf,kxp,line+3,kflip,lift,1.5); stamp(figure(gkSide,true,1,kf,kflip),kf,kxp,line+3-lift,kflip,1.5);
  const sx=W/2, sy=Math.min(H-20,232), run=clamp(pens.anim/PEN_KICK,0,1), px=sx-34+(anim?23*run:0), py=sy+9-(anim?6*run:0);
  const f=!anim?F.stand+4:t<0?F.run+2*STEPS+Math.floor(pens.anim*27+5)%STEPS:t<0.36?F.kick+2*4+Math.min(3,Math.floor(t/0.09)):F.stand+4;
  let bx=sx, by=sy-4, r=5.6;
  if(t>0){ const u=Math.min(1,t/PEN_FLY);
    const ty=pens.res?gy+gh*(pens.kdir===pens.dir?0.09:0.42):gy+gh*0.5;       // past a keeper who guessed right it goes in over his head
    const wide=!pens.res&&pens.kdir!==pens.dir, tx=wide?W/2+pens.dir*99:zone(pens.dir);   // the keeper went the other way: it comes back off the frame
    bx=lerp(sx,tx,u); by=lerp(sy-4,wide&&!pens.dir?gy:ty,u)-Math.sin(u*Math.PI)*10; r=lerp(5.6,3.6,u);
    if(pens.res && u>=1) by=Math.min(line-3,by+230*(t-PEN_FLY)**2);            // drops off the net
    if(!pens.res && u>=1){ const o=Math.min(1,(t-PEN_FLY)/0.6); bx+=(pens.dir||0.6)*34*o; by+=34*o; }
    roll(0.6*(pens.dir||0.3),-1.4); } else shadow(bx+1,sy+1.4,13);
  cast(f,px,py,0,0,2); if(t<=0.02) ballAt(bx,by,r); stamp(figure(kick,false,pens.one?9:7,f,0),f,px,py,0,2); if(t>0.02) ballAt(bx,by,r);
}
function draw(){
  if(!M) return;
  const j=M.shake>0?Math.min(1,M.shake*7)*R*1.1:0; ctx.setTransform(R*ZOOM,0,0,R*ZOOM,Math.round(Math.sin(clock*97)*j),Math.round(Math.cos(clock*83)*j)-TOP*R*ZOOM); ctx.imageSmoothingEnabled=ZOOM!==1;              // everything at once shakes, or nothing
  if(M.phase==='pens') drawPenScene(); else drawMatchScene();
}
