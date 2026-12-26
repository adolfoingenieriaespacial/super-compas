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
  for(let i=0;i<=24;i++){ const t=i/24; line(mid(ft,nt,t),mid(Ft,Nt,t)); line(mid(Ft,Nt,t),mid(Fb,Nb,t)); }
  for(let i=1;i<=9;i++){ const t=i/10; line(mid(Ft,Fb,t),mid(Nt,Nb,t)); line(mid(ft,fb,t),mid(Ft,Fb,t)); line(mid(ft,Ft,t),mid(nt,Nt,t)); }
  ctx.strokeStyle='rgba(255,255,255,.40)'; ctx.lineWidth=0.28; ctx.stroke();
  chain([Fb,Ft,Nt,Nb],'#cfd8e6',0.8);
  ctx.lineCap='round'; chain([fb,ft,nt,nb],'#0d1a3a',3); chain([fb,ft,nt,nb],'#ffffff',2); ctx.lineCap='butt'; const s=0.62; chain([[fb[0]+s,fb[1]],[ft[0]+s,ft[1]+s]],'#b9c3d2',0.6); chain([[nb[0]+s,nb[1]],[nt[0]+s,nt[1]+s]],'#b9c3d2',0.6); chain([[ft[0]+s,ft[1]+s],[nt[0]+s,nt[1]+s]],'#b9c3d2',0.6);          // round: one side in the shade
}
function drawFlag(wy,wx){
  const x=q(SX(wy,wx)), y=q(SY(wx));
  ctx.fillStyle='#ffffff'; ctx.fillRect(x,y-15,0.75,15); ctx.fillStyle='#aeb8c6'; ctx.fillRect(x+0.5,y-15,0.25,15);
  for(let i=0;i<28;i++){ const a=i*0.3-clock*5, d=q(Math.sin(a)*0.5*Math.min(1,i/9)); ctx.fillStyle=Math.cos(a)>0.35?'#ffdb6b':Math.cos(a)<-0.45?'#dba514':'#ffc72c'; ctx.fillRect(x+0.75+i*0.25,y-15+d,0.25,4.5); }          // it waves
}
/* The grass: patches, blades and here and there a tuft. A sheet as deep as the pitch is painted once and copied in lanes, each going at the pace the pitch has at
   that depth: the ground goes by under whoever runs, and nothing slides over it. */
const LANE=4, SWARD=400, FARX=PITCH.x0-18, NEARX=PITCH.x1+34;          // how deep a lane is and how long the sheet, in units; and where the green begins and ends
let blades=null, sward=null;
function growGrass(){                                    // how much lighter or darker than plain green each cell is: the same for every ground
  const w=SWARD*S, h=Math.ceil((NEARX-FARX)*KY/LANE)*LANE*S, lane=LANE*S, v=new Int16Array(w*h), sw=w>>3, sh=(h>>3)+2, soft=new Float32Array(sw*sh); let seed=7; const any=()=>(seed=Math.imul(seed,1103515245)+12345&0x7fffffff)/0x7fffffff, ease=t=>t*t*(3-2*t);
  for(const [nx,ny,much] of [[9,7,75],[22,24,48],[60,80,27]]){ const g=Float32Array.from({length:nx*(ny+2)},()=>(any()-0.5)*much); for(let y=0,i=0;y<sh;y++) for(let x=0;x<sw;x++,i++){ const X=x*nx/sw, Y=y*ny/sh, c=X|0, d=(c+1)%nx, p=(Y|0)*nx, a=ease(X-c), b=ease(Y%1); soft[i]+=lerp(lerp(g[p+c],g[p+d],a),lerp(g[p+nx+c],g[p+nx+d],a),b); } }       // the patches, eight cells at a time
  for(let y=0,i=0;y<h;y++){ const p=(y>>3)*sw, b=(y&7)/8; for(let c=0;c<sw;c++){ const d=(c+1)%sw, l=soft[p+c]+(soft[p+sw+c]-soft[p+c])*b, r=soft[p+d]+(soft[p+sw+d]-soft[p+d])*b, k=(r-l)/8; for(let x=0;x<8;x++) v[i++]=l+k*x; } }
  for(let n=0;n<w*h/26;n++){ const x=any()*w|0, tall=2+(any()*3|0), y=(any()*h/lane|0)*lane+tall+(any()*(lane-tall)|0), lit=any()<0.5, a=(lit?46:58)*(0.45+any()*0.75), lean=any()<0.3?1:0; for(let k=0;k<tall;k++) v[(y-k)*w+(x+(k>1?lean:0))%w]+=lit?a*(0.55+k*0.25):-a*(1.1-k*0.2); }
  for(let n=0;n<620;n++){ const x=any()*w|0, y=(any()*h/lane|0)*lane+8+(any()*(lane-9)|0), lit=n%3===0; for(let b=0;b<6;b++){ const lean=(b-2.5)*0.42+(any()-0.5)*0.4, tall=4+any()*4*(1-Math.abs(b-2.5)*0.22); for(let j=0;j<tall;j++) v[(y-j)*w+(x+b+Math.round(lean*j*j/9)+w)%w]=lit?50+j*13:-(100-j*11); } }
  return {w,h,v};
}
function lawn(){                                         // the sheet, in the green of this ground
  const green=turf()[0], k=M.ground.cesped==='sintetico'?0.7:1, key=green+k; if(sward&&sward.key===key) return sward; if(!blades) blades=growGrass();
  const {w,h,v}=blades, c=hex2rgb(green), ink=Uint32Array.from({length:512},(_,i)=>{ const t=clamp((i-256)*k/255,-1,1); return packed(mix(c,t<0?[4,60,18]:[200,240,140],Math.abs(t)),1); });
  if(!sward) sward=mk(w,h); const g=sward.getContext('2d'), im=g.createImageData(w,h), px=new Uint32Array(im.data.buffer); for(let i=0;i<px.length;i++) px[i]=ink[Math.max(0,Math.min(511,v[i]+256))]; g.putImageData(im,0,0); sward.key=key; return sward;
}
function drawSward(){                                    // lane by lane: the grass, and over it the bands that the mower left darker
  const s=lawn(), y0=SY(FARX), rows=s.height/S/LANE, from=Math.max(0,Math.floor((TOP-y0)/LANE)), to=Math.min(rows,Math.ceil((H-y0)/LANE)), at=j=>FARX+(j+0.5)*LANE/KY;
  for(let j=from;j<to;j++){ const x0=q(XA(0,at(j))); for(let x=x0-Math.ceil(x0/SWARD)*SWARD;x<W;x+=SWARD) if(x>-SWARD) ctx.drawImage(s,0,j*LANE*S,SWARD*S,LANE*S,x,q(y0+j*LANE),SWARD,LANE); }
  ctx.fillStyle=mown(); for(let j=from;j<to;j++) for(let i=Math.floor((cam.x-W)/62/2)*2+1;(i-1)*62<cam.x+W;i+=2){ const a=Math.max(0,q(XA(i*62,at(j)))), b=Math.min(W,q(XA(i*62+62,at(j)))); if(b>a) ctx.fillRect(a,q(y0+j*LANE),b-a,LANE); }
}
const TURF={ seca:['#37a24c','#2e9143'], lluvia:['#2b8544','#247539'], 'sintética':['#2a9a72','#238763'], mojada:['#21805f','#1b7053'] };
const turf=()=>TURF[M.weather==='lluvia'&&M.ground.cesped==='sintetico'?'mojada':M.weather];
const mown=()=>{ const [a,b]=turf().map(hex2rgb), c=a.map((v,i)=>Math.max(0,Math.round((b[i]-v*0.8)/0.2))); return `rgba(${c.join()},.2)`; };          // what turns the light green into the dark one, with the blades still to be seen
function drawPitch(){
  drawStand(cam.y,cam.x);
  const xB=NEARX, white='rgba(244,249,244,.93)';           // the lines are paint on the blades: some green shows through
  drawSward(); const aMid=ax(CY);
  quad([pt(0,PITCH.x0),pt(LEN,PITCH.x0),pt(LEN,PITCH.x1),pt(0,PITCH.x1)],null,white,1);
  chain([pt(aMid,PITCH.x0),pt(aMid,PITCH.x1)],white,1);
  const arc=(wy,wx,s,r,from,to)=>{ const o=[], n=Math.ceil(Math.abs(to-from)*r/9); for(let i=0;i<=n;i++){ const th=from+(to-from)*i/n; o.push(pt(ax(wy+Math.cos(th)*s*r),wx+Math.sin(th)*r)); } return o; };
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
  }
  ctx.fillStyle='rgba(0,0,0,.20)'; ctx.fillRect(0,SY(FARX),W,2);
  drawEnds(); drawFlag(PITCH.y0,PITCH.x0); drawFlag(PITCH.y1,PITCH.x0);
  drawGoal(PITCH.y0,1); drawGoal(PITCH.y1,-1);
  drawBoards(SY(xB)+0.6,xB);
}

/* ---------- 15. PLAYERS ----------
   An original footballer with the proportions of an adult, modelled in three dimensions and
   rendered beforehand (figuras/). The page carries, for every cell of every frame, which
   material it is and how much light falls on it. The colours of the club, the skin and the
   number are put in here, the first time a player needs a frame, and the result is kept.   */
const CELL=0.25;                                         // size of a cell in view units: one pixel of the canvas
const LOOKS=[['#eebf98','#2a1a12',0,0.5],['#c18358','#19110d',0.8,1],['#e0a87c','#4a2f1c',0,1],['#7c4c33','#130d0b',0,0.4],['#efc6a2','#9a6a30',0.5,1],['#a8693f','#1c130f',0.85,0.5],['#d59a6c','#241812',0,0.65]];          // skin, hair, how much beard, and how much hair over the ears
const BOOTS=['#1b1c22','#f1f1ee','#e4372f','#d9ee3c','#2aa7e8','#ff8a2a','#23242b'];
const DIGITS=['7ec3c3c3c3c3c3c3c37e','1838781818181818187e','7ec30303060c183060ff','7ec303033e030303c37e','060e1e3666c6ff060606','ffc0c0fec3030303c37e','3e60c0c0fec3c3c3c37e','ff030306060c0c181818','7ec3c3c37ec3c3c3c37e','7ec3c3c3c37f0303067c'];          // ten rows of eight
const WEAVE={stripes:1,hoops:2,halves:4,sash:8,solid:0};
const SPR=new Map(), KITS=new Map();                      // drawings already coloured, the latest used last; what everybody wears
let spare=null;                                          // the canvas of the one that was let go, for the next
function blank(w,h){ const c=spare; spare=null; if(!c) return mk(w,h); c.width=w; c.height=h; return c; }
function keep(key,c){ SPR.set(key,c); if(SPR.size>900){ const [k,old]=SPR.entries().next().value; SPR.delete(k); spare=old; } return c; }          // some thirty megabytes. Keeping 2400 would take eighty and save colouring one in four
function kept(key){ const c=SPR.get(key); if(c){ SPR.delete(key); SPR.set(key,c); } return c; }
const PACK=(t=>{ const o=new Uint8Array(t.length); for(let i=0;i<o.length;i++) o[i]=t.charCodeAt(i); return o; })(atob(ART)), START={}, FR=[];
(()=>{ let o=0; for(const k in PARTS){ START[k]=Uint16Array.from(PACK.subarray(o,o+PARTS[k]),v=>v*16); o+=PARTS[k]; }          // the chances to begin with, a label for each drawing, and the drawings
  let at=o+FRAMES*6; for(let i=0;i<FRAMES;i++,o+=6){ const [x,y,w,h,a,b]=PACK.subarray(o,o+6), n=a|(b&127)<<8; FR.push({x:x-128,y:y-200,w,h,front:b>127,at,end:at+=n,got:null}); } })();
function reader(at,end){                                 // the yes and no of a drawing, each with its chance: likely ones take next to nothing
  let range=0xFFFFFFFF, code=0; const next=()=>at<end?PACK[at++]:0; for(let i=0;i<4;i++) code=(code<<8|next())>>>0;
  return (p,i)=>{ const q=p[i], m=(range>>>12)*q; let b=0; if(code<m){ range=m; p[i]=q+((4096-q)>>5); } else { code=code-m>>>0; range=range-m>>>0; p[i]=q-(q>>5); b=1; } while(range<16777216){ range=range<<8>>>0; code=(code<<8|next())>>>0; } return b; };
}
let ahead=0;                                             // the drawings that the game has unpacked by itself, one with each picture, before anybody needs them
function drawing(f){                                     // the cells of a drawing. A: material (from 1) and light, in four bits each; P: weave, N: number, O: in front of the ball
  const r=FR[f]; if(r.got) return r.got; const n=r.w*r.h, T={}, A=new Uint8Array(n), L=new Uint8Array(n), P=new Uint8Array(n), N=new Uint8Array(n), O=r.front?new Uint8Array(n):null; for(const k in PARTS) T[k]=START[k].slice();
  unfold(reader(r.at,r.end),T,r.w,r.h,r.front,{M:A,L,P,N,O}); for(let i=0;i<n;i++) A[i]=A[i]<<4|L[i]; return r.got={A,P,N,O};
}
/* the steps from shade to light: shadows turn cooler, black keeps its folds, white its greys */
function ramp(hex){
  let c=hex2rgb(hex); const lum=(c[0]*0.3+c[1]*0.59+c[2]*0.11)/255, low=0.36+0.2*lum, r=[];
  if(lum<0.16) c=c.map(v=>v+(0.16-lum)*110);
  for(let i=0;i<LIGHTS;i++){ const t=i/(LIGHTS-1), f=low+(1.03-low)*Math.min(1,t/0.72), hi=Math.max(0,(t-0.72)/0.28)*(lum<0.2?0.17:0.24), cool=(1-t)*(0.1+0.12*lum);
    r.push(c.map((v,k)=>{ const s=v*f*(1-cool*[1,0.45,0][k])+(k===2?9*(1-t):0); return Math.min(255,s+(255-s)*hi); })); }
  return r;
}
function printed(num){                                   // what goes on the cloth. On the back, 12 rows of 20 narrow columns: 0 nothing, 1 a plain patch, 2 the figures. Then the crest, 4 rows of 3: 3 the second colour
  const m=new Uint8Array(253), t=String(num), from=10-t.length*5; for(let r=0;r<12;r++) for(let c=0;c<t.length*10;c++){ const bits=c%10&&c%10<9&&r&&r<11?parseInt(DIGITS[t[Math.floor(c/10)]].substr(r*2-2,2),16):0; m[1+r*20+from+c]=bits>>(8-c%10)&1?2:1; }
  m.set([3,3,3,3,2,3,3,2,3,0,3,0],241); return m;
}
const GREYS=Array.from({length:LIGHTS},(_,i)=>{ const v=14+222*Math.pow(i/(LIGHTS-1),1.1); return [v,v,v+3]; });
function dress(side, gk, num){                           // the colour of each cell, by its material and its light; the figures of his number go in the last place
  const pal=gk?side.gkPal:side.pal, look=LOOKS[(num+(side===M.home?0:3))%LOOKS.length], skin=ramp(look[0]), hair=ramp(look[1]), shirt=ramp(pal.base), alt=ramp(pal.alt), glove=ramp('#f4f6fa'), over=k=>skin.map((c,i)=>mix(c,hair[i],k));
  const ink=new Uint32Array(256); [skin,hair,shirt,ramp(pal.shorts),ramp(pal.socks),ramp(BOOTS[(num+side.team.atk)%BOOTS.length]),alt,gk?shirt:skin,gk?glove:skin,gk?shirt:skin,gk?shirt:alt,over(look[2]),over(look[3]),GREYS,ramp(pal.num)].forEach((l,m)=>l.forEach((c,i)=>{ ink[m+1<<4|i]=packed(c,1); }));
  return {ink, print:gk?null:printed(num), weave:WEAVE[pal.pattern]};
}
function figure(side, gk, num, f, flip, over){           // a canvas with one pixel per cell. over: only what goes in front of the ball in his hands
  const who=(side===M.home?'h':'a')+num, key=who+'/'+f+(flip?'-':'+')+(over?'!':''); let c=kept(key); if(c) return c;
  let d=KITS.get(who); if(!d) KITS.set(who,d=dress(side,gk,num));
  const {w,h}=FR[f], {A,P,N,O}=drawing(f), bit=flip&&d.weave===8?16:d.weave, turned=!!flip&&bit===4;
  c=blank(w,h); const g=c.getContext('2d'), im=g.createImageData(w,h), px=new Uint32Array(im.data.buffer);
  const {ink,print}=d; for(let y=0,i=0;y<h;y++) for(let x=0,o=i+(flip?w-1:0),step=flip?-1:1;x<w;x++,i++,o+=step){ let v=A[i]; if(!v||over&&!O[i]) continue;
    if(v>>4===SHIRT){ const n=N[i], s=n&&print?print[flip&&n<241?n+19-2*((n-1)%20):n]:0; if(s===2) v=240|v&15; else if(s===3||!s&&!!(P[i]&bit)!==turned) v=112|v&15; }
    px[o]=ink[v]; }
  g.putImageData(im,0,0); return keep(key,c);
}
/* From the hips down the legs lean by (ex, ey), so that the foot on the grass stays exactly where it landed while the body glides on. */
const HIP=16;                                            // view units from the grass to the hips
function limbs(img, f, flip, s, ex, ey, draw, n){        // hands over the drawing in two pieces: from the hips up, and the legs. n: rows of the drawing in one of the image
  const r=FR[f], x=(flip?-r.x-r.w:r.x)*s, cut=ex||ey?clamp(-HIP/CELL-r.y,0,r.h):r.h;
  if(cut) draw(()=>ctx.drawImage(img,0,0,r.w,cut/n,x,r.y*s,r.w*s,cut*s),0,0);
  if(cut<r.h) draw(()=>ctx.drawImage(img,0,cut/n,r.w,(r.h-cut)/n,x,(r.y+cut)*s,r.w*s,(r.h-cut)*s),ex,ey);
}
function stamp(img, f, x, y, flip, scale, ex, ey){       // drawn from the point on the grass under the hips
  limbs(img,f,flip,CELL*(scale||1),ex||0,ey||0,(part,a,b)=>{ ctx.save(); ctx.transform(1,0,a/HIP,1+b/HIP,q(x)+a,q(y)+b); part(); ctx.restore(); },1);
}
const CAST=new Map();                                    // every shadow is kept: they are the same for everybody
function cast(f, x, y, flip, lift, scale, ex, ey){       // the shadow on the grass: the same outline laid down, away from the sun
  const key=flip?-1-f:f, r=FR[f]; let c=CAST.get(key);
  if(!c){ const {A}=drawing(f), w=r.w, h=Math.ceil(r.h/4); c=mk(w,h); const g=c.getContext('2d'), im=g.createImageData(w,h), px=new Uint32Array(im.data.buffer), dark=(96<<24|0x101804)>>>0;       // lying down it is a quarter as tall, so one row in four will do
    for(let y=0;y<h;y++) for(let x=0,i=Math.min(r.h-1,y*4+2)*w,o=y*w+(flip?w-1:0),d=flip?-1:1;x<w;x++,i++,o+=d) if(A[i]) px[o]=dark; g.putImageData(im,0,0); CAST.set(key,c); }
  const up=lift||0;
  limbs(c,f,flip,CELL*(scale||1),ex||0,ey||0,(part,a,b)=>{ ctx.save(); if(M.weather==='lluvia') ctx.globalAlpha=0.4; ctx.transform(1,0,a/HIP-0.5,b/HIP+0.26,x+up*0.5+a,y-up*0.26+b); part(); ctx.restore(); },4);
}
/* which way a body faces on the screen, in eighths of a turn: 0 right, 2 towards you, 4 left, -2 away */
const FACING={'0':[0,0],'1':[1,0],'2':[2,0],'3':[1,1],'4':[0,1],'-4':[0,1],'-3':[3,1],'-2':[4,0],'-1':[3,0]};
function facing(p, dx, dy, margin){                       // turns only when the change is clear, so that nobody flickers between two views
  const a=Math.atan2(dx,-dy)*4/Math.PI, d=p.look===undefined?9:Math.abs(((a-p.look+12)%8+8)%8-4); if(d>margin) p.look=Math.round(a); return FACING[p.look]||FACING[0];
}
const BEATS={over:[-0.17,-0.05,0.1,0.22], nod:[-0.04,0.08], fly:[-0.12,0.05,0.2], volley:[-0.05,0.04,0.14]};        // when each drawing of a finish in the air gives way to the next: 0 is when he hits it
function poseOf(p){                                       // the frame a player is in, whether it is mirrored, and how high he is off the ground
  const gk=p.role==='GK', won=M.phase==='goal'&&M.scorer===p.side, still=(p.gait===0&&p.kickT<=0)||M.phase==='half'||M.phase==='ft'||M.phase==='choice', a=p.act;
  if(gk){ const k=keeperPose(p,a,won); if(k) return k; }
  if(a) return [F[a.k]+BEATS[a.k].filter(t=>a.t>=t).length, a.left?1:0, a.up];
  if(p.down>0) return [F.fall+(p.down<0.6?1:0), p.face.y>0?1:0, 0];
  if(p.slide>0){ const [d,m]=facing(p,p.face.x,p.face.y,0.62); return [F.slide+d,m,0]; }
  if(!still){ const [d,m]=viewOf(p.way); return p.kickT>0?[F.kick+d*4+p.f,m,0]:[[0,F.walk,F.jog,F.run][p.gait]+d*STEPS+p.f,m,0]; }
  if(won&&M.pt<PARTY-0.4){                                   // half of them leap with a fist in the air, the rest raise both arms
    if(p.num%2){ const t=(clock*1.25+p.num*0.31)%1; return t<0.2?[F.cheer,0,0]:t<0.8?[F.cheer+1,p.num>5?1:0,34*((t-0.2)/0.6)*((0.8-t)/0.6)]:[F.cheer+2,0,0]; }
    return [F.cheer+2+Math.floor(clock*4+p.num)%2,0,0]; }
  const [d,m]=ball.owner===p?facing(p,p.face.x,p.face.y,0.62):facing(p,ball.x-p.x,ball.y-p.y,1.15);      // a man standing still only turns for a good reason
  return [F.stand+d,d===2||d===4?p.num%2:m,0];           // not everybody rests on the same leg
}
/* The goalkeeper has drawings of his own for almost everything: his moves, small steps facing the ball, the ball in his arms, and never quite still while he waits. */
const viewOfKeeper=p=>{ const has=ball.owner===p, [d,m]=facing(p,has?0:ball.x-p.x,has?p.dir:ball.y-p.y,0.62); return d>3?[3,p.dir>0?1:0]:[d,m]; };
function keeperPose(p, a, won){
  if(a){ const l=a.t<0?a.on:a.got==='has'?a.has:a.not, t=a.t<0?a.t+(a.drop?0:a.air):a.t-a.air, e=l.find(e=>t<e[1]); return [e?e[0]:a.hit,a.m,a.up]; }
  if(M.phase==='goal') return won||p.kickT>0||p.gait?null:[F.sad+(M.pt>PARTY-1.5?1:0),p.dir>0?1:0,0];
  if(M.phase!=='play'||p.kickT>0||p.gait) return null;
  const has=ball.owner===p, [v,m]=viewOfKeeper(p), far=dist(p,ball), beat=(clock*(far<330?1.7:1.05)+p.dir*0.2)%1;
  if(p.step==='carry') return [F.carry+Math.floor(p.ph*8)%8,m,0]; if(has) return [F.hold+v*2+(p.hold%0.5<0.25?1:0),m,0];
  if(p.step==='side') return [F.step+v*6+Math.floor(p.ph*6)%6,m,0]; if(p.step==='back'){ const [w,n]=viewOf(p.look*2); return [F.jog+w*STEPS+Math.floor(p.ph*STEPS)%STEPS,n,0]; }
  return far>700?null:[F.ready+v*3+(p.hop>0?2:far<330?(beat<0.3?0:1):beat<0.62?0:1),m,0];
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
function sight(r,c){ for(const [k,l] of [['#0b1f55',3.4],[c,1.8]]){ ctx.strokeStyle=k; ctx.lineWidth=l; ctx.beginPath(); ctx.arc(0,0,r,0,Math.PI*2); for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){ ctx.moveTo(u*(r-1.6),v*(r-1.6)); ctx.lineTo(u*(r+3),v*(r+3)); } ctx.stroke(); } }       // where you aim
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
    if(x>-8&&x<W+8) sign(x,y,()=>sight(r,'#ffc72c'));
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
const BALL_R=2.75, ball3d={at:[1,0,0,0,1,0,0,0,1], x:0, y:0, img:mk(24,24)};
const PANELS=(()=>{ const g=(1+Math.sqrt(5))/2, o=[], add=(l,k)=>{ for(const p of l){ const n=Math.hypot(...p); o.push([p[0]/n,p[1]/n,p[2]/n,k]); } }, five=[], six=[]; for(const a of [1,-1]) for(const b of [1,-1]){ five.push([0,a,b*g],[a,b*g,0],[b*g,0,a]); six.push([0,a/g,b*g],[a/g,b*g,0],[b*g,0,a/g]); for(const c of [1,-1]) six.push([a,b,c]); } add(five,1); add(six,0); return o; })();       // the middle of its twelve dark pieces and its twenty light ones
function roll(dx,dz){                                      // dx to the right, dz towards you, in view units
  const l=Math.hypot(dx,dz); if(!(l>0.01)) return; const a=Math.min(l/BALL_R,1.2), x=dz/l, z=-dx/l, c=Math.cos(a), s=Math.sin(a), k=1-c, m=ball3d.at;
  const r=[c+x*x*k,-z*s,x*z*k, z*s,c,-x*s, x*z*k,x*s,c+z*z*k];
  ball3d.at=[0,1,2].flatMap(i=>[0,1,2].map(j=>r[i*3]*m[j]+r[i*3+1]*m[3+j]+r[i*3+2]*m[6+j]));
}
function ballAt(x,y,r){                                    // one cell for each pixel, however near it is
  const n=Math.max(8,Math.round(r*2.1*R)), c=ball3d.img; if(c.width!==n) c.width=c.height=n; const g=c.getContext('2d'), im=g.createImageData(n,n), px=new Uint32Array(im.data.buffer), m=ball3d.at, mid=(n-1)/2, seam=0.16/n;
  for(let i=0;i<n*n;i++){ const X=(i%n-mid)/mid, Y=(mid-Math.floor(i/n))/mid, d=X*X+Y*Y; if(d>1) continue; const Z=Math.sqrt(1-d), u=m[0]*X+m[3]*Y+m[6]*Z, v=m[1]*X+m[4]*Y+m[7]*Z, w=m[2]*X+m[5]*Y+m[8]*Z;
    let best=-2, next=-2, dark=0; for(const p of PANELS){ const k=p[0]*u+p[1]*v+p[2]*w+p[3]*0.012; if(k>best){ next=best; best=k; dark=p[3]; } else if(k>next) next=k; }
    const lit=clamp(0.7+0.5*(-0.38*X+0.72*Y+0.55*Z),0.52,1), shine=Math.max(0,-0.45*X+0.6*Y+0.66*Z-0.9)*5; px[i]=packed(dark?[46+shine*90,48+shine*90,60+shine*90]:best-next<seam*n*0.5?[176,180,194]:[252,252,255],lit); }
  g.putImageData(im,0,0); ctx.drawImage(c,q(x-n/R/2),q(y-n/R/2),n/R,n/R);
}
function drawRain(){
  for(const [n,speed,long,wide,c] of [[80,210,6,0.35,'rgba(190,214,244,.38)'],[60,290,11,0.55,'rgba(214,233,255,.5)']]){           // the far drops, and the near ones
    ctx.strokeStyle=c; ctx.lineWidth=wide; ctx.beginPath(); for(let i=0;i<n;i++){ const y=(clock*speed+hash(i,n)*(H+30))%(H+30)-10, x=((hash(i,n+1)*(W+30)-clock*speed*0.33)%(W+30)+W+30)%(W+30)-10; ctx.moveTo(x,y); ctx.lineTo(x-long*0.33,y+long); } ctx.stroke(); }
  ctx.strokeStyle='rgba(222,238,255,.45)'; ctx.lineWidth=0.3; ctx.beginPath();                                   // and where they land
  for(let i=0;i<26;i++){ const t=clock*3+hash(i,5), k=Math.floor(t), u=t-k, x=hash(i,k%997)*W, y=TOP+hash(i+40,k%997)*VH; if(y>SY(FARX)+2){ ctx.moveTo(x+u*3.4,y); ctx.ellipse(x,y,u*3.4,u*1.2,0,0,Math.PI*2); } } ctx.stroke();
}
function drawMatchScene(){
  drawPitch();
  const ents=[], o=ball.owner, held=o&&o.role==='GK', bx=SX(ball.y,ball.x), by=SY(ball.x);
  for(const p of players){ const x=SX(p.y,p.x), y=SY(p.x); if(x>-40&&x<W+40&&y>TOP-6&&y<H+42) { const at=poseOf(p), on=!at[2]&&at[0]<F.stand; ents.push({p, d:p.x, x, y, at, ex:on?p.ex:0, ey:on?p.ey*KY/KX:0}); } }
  for(const e of ents) cast(e.at[0],e.x,e.y,e.at[1],e.at[2],1,e.ex,e.ey);                          // everything lying on the grass first
  if(!held) shadow(bx,by,7/(1+ball.z*0.012));
  if(!M.demo&&M.control&&M.phase!=='goal'&&M.phase!=='sede') ring(SX(M.control.y,M.control.x),SY(M.control.x),'#ffc72c');
  roll((ball3d.y-ball.y)*KX,(ball.x-ball3d.x)*KX); ball3d.x=ball.x; ball3d.y=ball.y;
  if(!held) ents.push({d:o?o.x+0.5:ball.x}); ents.sort((a,b)=>a.d-b.d);                                       // far touchline first
  for(const e of ents){ if(!e.p){ ballAt(bx,by-ball.z-BALL_R,BALL_R); continue; } const [f,m,up]=e.at, p=e.p, gk=p.role==='GK', h=held&&p===o&&hands(f,m); stamp(figure(p.side,gk,p.num,f,m),f,e.x,e.y-up,m,1,e.ex,e.ey);
    if(h){ ballAt(e.x-h.y*KX,e.y+h.x*KY-h.z-BALL_R-up,BALL_R); stamp(figure(p.side,gk,p.num,f,m,true),f,e.x,e.y-up,m,1,0,0); } }        // in his hands: the ball over him, and his gloves over the ball
  for(const b of M.bits){ const x=q(SX(b.y,b.x)), y=q(SY(b.x)-b.z); ctx.fillStyle=b.c; if(b.g===0){ const k=Math.cos(b.t*11+b.vx); ctx.fillRect(x,y,q(0.4+Math.abs(k)),1.5); } else ctx.fillRect(x,y,1,1); }          // the paper turns as it falls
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
const BIG_GK=1.5;                                        // the size of the goalkeeper there
function penMove(x, z){                                  // how he gets with his hands to a point of the goal: the move, where his body is for it, and where exactly the ball would be
  const d=Math.abs(x), k=d<16||z>=40&&d<34?'':d<36?'lunge':'dive', A=k?MOVES[k](2,1,k==='lunge'?(z<14?0:1):z<13?0:z<34?1:2):MOVES[upright(z/BIG_GK-BALL_R)](2), [a,b,h]=HANDS[A.hit-F.ready].map(v=>v*BIG_GK), m=k&&x>0?1:0;
  const hz=h-b*KY-3, up=clamp(z-hz,A.up[0]*BIG_GK,A.up[1]*BIG_GK); return {A, m, x:x-a*KX*(m?-1:1), up, at:{x,z:hz+up}};
}
function penKeeper(k){                                   // how he is drawn: which drawing, mirrored or not, where, how high, and whether he has the ball
  const P=pens, T=P.shot?P.shot.T:9, got=P.end==='ataja', d=P.dive||(got?{at:T-0.2,D:0.2}:null), g=P.dive?P.dive.g:P.g, beat=(clock*1.4)%1; if(!d||k<d.at) return {f:P.steps&&k<T?F.step+12+Math.floor(P.ph*6)%6:F.wide+(P.held&&!penUserKicks()?2:beat<0.4?0:1), m:0, x:g, up:0};
  const w=got?{x:P.shot.x-g,z:P.shot.z}:d, v=penMove(w.x,w.z), A=v.A, there=got?T:d.at+d.D, early=got&&d.at<0, from=early?0:d.at, gone=early?Math.min(1,-d.at/d.D):0, x0=early?penMove(d.x,d.z).x*gone:0, D=Math.max(0.05,there-from), find=(l,t)=>{ const e=l.find(e=>t<e[1]); return e&&e[0]; };
  if(k<there){ const u=(k-from)/D, e=lerp(Math.min(0.85,gone),1,u), rise=Math.max(0,v.up-GRAV/2*(there-k)**2*BIG_GK); return {f:find(A.on,(e-1)*0.34)||A.hit, m:v.m, x:g+lerp(x0,v.x,u), up:A.drop||early?v.up*e:rise}; }          // early: he was already on his way when it was kicked, and goes on from there
  const t=k-there, air=Math.sqrt(Math.max(0,(A.drop||0)+v.up/BIG_GK)*2/GRAV), has=got&&P.shot.grip; return {f:find(has?A.has:A.not,t-air)||(has?F.hold+4:got?F.cheer+2+Math.floor(clock*4)%2:F.stand+2), m:v.m, x:g+v.x*(1+0.12*(1-Math.exp(-t*7))), up:t<air?v.up-GRAV/2*t*t*BIG_GK:0, has};
}
function drawPenScene(){
  const mine=penUserKicks(), g0=W/2-PEN.post, g1=W/2+PEN.post, gy=62, line=gy+PEN.bar, P=pens;
  const edge=78, near=1.25; ctx.save(); ctx.imageSmoothingEnabled=true; ctx.translate(W/2,TOP); ctx.scale(near,near); ctx.translate(-W/2,-TOP); drawStand(stand?stand.foot-TOP-(edge-TOP)/near:0,LEN/2); ctx.restore();         // the public at the size that goes with the keeper
  const grass=lawn(); ctx.imageSmoothingEnabled=true; for(let y=edge,j=9;y<H;j++){ const k=1+1.3*(y-edge)/(H-edge), to=q(y+LANE*k); for(let x=W/2-SWARD*k*Math.ceil(W/2/SWARD/k);x<W;x+=SWARD*k) ctx.drawImage(grass,0,(j*LANE*S)%grass.height,SWARD*S,LANE*S,x,y,SWARD*k,to-y); y=to; }          // the same grass, bigger the nearer it is
  ctx.imageSmoothingEnabled=false; ctx.fillStyle=mown(); for(let y=edge,h=9;y<H;y+=h*2,h*=1.4) ctx.fillRect(0,q(y+h),W,q(y+h*2)-q(y+h));
  ctx.fillStyle='rgba(244,249,244,.95)'; ctx.fillRect(0,line,W,1.4);
  ctx.fillStyle='rgba(0,0,0,.22)'; ctx.fillRect(0,edge,W,2.5);
  ctx.fillStyle='rgba(12,30,60,.42)'; ctx.fillRect(g0,gy,PEN.post*2,PEN.bar);
  ctx.beginPath(); for(let x=g0+4;x<g1;x+=4){ ctx.moveTo(x,gy); ctx.lineTo(x,line); } for(let y=gy+4;y<line;y+=4){ ctx.moveTo(g0,y); ctx.lineTo(g1,y); }
  ctx.strokeStyle='rgba(255,255,255,.34)'; ctx.lineWidth=0.35; ctx.stroke();
  const anim=P.phase==='anim'||P.done, k=anim?P.anim-PEN.run:-9, b=P.shot, o=b?k-b.T:-1, end=o>=0?P.end:'', sx=W/2, sy=Math.min(H-20,232), G=penKeeper(k); G.x=P.gx=k<-1?G.x:lerp(P.gx||0,G.x,0.6);
  // the ball: on the spot, on its way, and what becomes of it
  let bx=sx, by=sy-4, r=5.6, gone=false; const g=P.dive?P.dive.g:P.g, at=b&&(P.end==='ataja'?{x:b.x,z:penMove(b.x-g,b.z).at.z}:b);
  if(b){ const u=Math.min(1,k/b.T), ex=W/2+at.x, ey=line-at.z, s=at.x<0?-1:1; bx=lerp(sx,ex,u); by=lerp(sy-4,ey,u)-Math.sin(u*Math.PI)*(3+13*(1-b.p)); r=lerp(5.6,3.6,u);
    if(end==='gol') by=Math.min(line-3,by+230*o*o);                                                       // it drops off the net
    else if(end==='fuera'||end==='arriba'){ const f=o/b.T; bx+=(ex-sx)*f; by+=(ey-sy+4)*f*0.6; r=Math.max(1.8,r-3*o); gone=o>0.32; }            // into the public
    else if(end){ const v=Math.min(o,0.75), hit=end==='ataja'; bx+=s*(hit?95:-62)*v; by=Math.min(line+4+34*v,ey-(end==='travesaño'?70:hit?46:12)*v+190*v*v); r+=1.4*v; }       // off his gloves, or back off the frame
    roll(0.6*s,-1.4); }
  const inNet=end==='gol', ballNow=()=>{ if(!gone) ballAt(bx,by,r); };
  if(inNet) ballNow();
  chain([[g0,line],[g0,gy],[g1,gy],[g1,line]],'#0d1a3a',5); chain([[g0,line],[g0,gy],[g1,gy],[g1,line]],'#ffffff',3.4); chain([[g0+1.1,line],[g0+1.1,gy+1.1],[g1+1.1,gy+1.1],[g1+1.1,line]],'#c3ccd9',0.9);
  const gk=mine?M.away:M.home, kick=mine?M.home:M.away, gx=W/2+G.x, gy2=line+3, img=figure(gk,true,1,G.f,G.m);
  ctx.imageSmoothingEnabled=true;                       // they are bigger here than their drawings
  cast(G.f,gx,gy2,G.m,G.up,BIG_GK); stamp(img,G.f,gx,gy2-G.up,G.m,BIG_GK);
  if(G.has){ const h=HANDS[G.f-F.ready]; if(h){ ballAt(gx+h[0]*KX*BIG_GK*(G.m?-1:1),gy2-G.up+(h[1]*KY-h[2])*BIG_GK,r); stamp(figure(gk,true,1,G.f,G.m,true),G.f,gx,gy2-G.up,G.m,BIG_GK); } }
  if(k<0&&P.phase!=='ready'&&mine){                       // where you aim, and how far from there it can go
    const hot=P.load>0.75, c=hot?'#ff8a5c':'#ffc72c', q2=spread(Math.max(0.15,P.load)); ctx.fillStyle=hot?'rgba(255,110,60,.26)':'rgba(255,199,44,.24)'; ctx.strokeStyle=c; ctx.lineWidth=1; ctx.beginPath(); ctx.arc(W/2+P.x,line-P.z,q2,0,Math.PI*2); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.translate(W/2+P.x,line-P.z); sight(4.4,c); ctx.restore(); }
  if(!mine&&!P.dive&&P.phase!=='ready'&&k<(b?b.T:9)&&Math.hypot(P.x,P.z-PEN.chest)>12){     // where your goalkeeper would get to with his gloves
    const c=reachOf(P.x,P.z); ctx.fillStyle='rgba(143,211,255,.30)'; ctx.strokeStyle='#8fd3ff'; ctx.lineWidth=1.3; ctx.beginPath(); ctx.arc(W/2+P.g+c.x,line-c.z,M.lv.glove,0,Math.PI*2); ctx.fill(); ctx.stroke(); }
  // the kicker: his run-up is one stride, and in the last of it his body turns to where he is going to kick
  const q2=anim?clamp(P.anim/PEN.run,0,1):0, e=0.35*q2+0.65*q2*q2, px=sx-62+51*e, py=sy+10-7*e, to=k<-0.32||!anim?0:mine?(b||P).x:P.plan.tells?P.plan.x:0, w=2+(to<0?-1:1)*(Math.abs(to)>58?2:Math.abs(to)>24?1:0), won=P.res&&o>0.2;
  const f=!anim?F.stand+4:k<0?F.jog+w*STEPS+Math.floor(e*STEPS+5)%STEPS:k<0.36?F.kick+w*4+Math.min(3,Math.floor(k/0.09)):won?F.cheer+2+Math.floor(clock*4)%2:end&&!P.res&&o>0.25?F.sad+1:F.stand+4, m2=f===F.sad+1&&at.x<0?1:0;
  if(k<=0) shadow(bx+1,sy+1.4,13);
  cast(f,px,py,m2,0,2); if(!inNet&&!G.has) ballNow(); stamp(figure(kick,false,P.one?9:7,f,m2),f,px,py,m2,2);          // the ball is always further away than he is
  if(mine&&k<0&&P.phase!=='ready'){                       // how hard
    const x=sx+22, h=44, y=sy-h, v=P.load; ctx.fillStyle='#0b1f55'; ctx.fillRect(x-1.5,y-1.5,10,h+3); ctx.fillStyle='rgba(255,255,255,.22)'; ctx.fillRect(x,y,7,h); ctx.fillStyle=v>0.75?'#ff7a4a':'#ffc72c'; ctx.fillRect(x,y+h*(1-v),7,h*v); }
}
function draw(){
  if(!M) return;
  if(party&&clock>=party.till) quiet(); else if(party&&clock>party.at&&party.todo.length){ party.at=clock; party.todo.shift()(); }
  const j=M.shake>0?Math.min(1,M.shake*7)*R*1.1:0; ctx.setTransform(R*ZOOM,0,0,R*ZOOM,Math.round(Math.sin(clock*97)*j),Math.round(Math.cos(clock*83)*j)-TOP*R*ZOOM); ctx.imageSmoothingEnabled=ZOOM!==1;              // everything at once shakes, or nothing
  if(M.phase==='pens') drawPenScene(); else drawMatchScene();
}
