/* ---------- 15b. STADIUMS ----------
   Draws any ground from its sheet. The sheets are in estadios/, one file for each club, and nothing in here
   knows about any of them. The camera never leaves its place, so the stands, the houses and the mountains are
   painted once, as they are seen from it, and then they turn with the pitch. The far side is painted on a wall
   that goes along the hoardings; what is behind each goal, by angles. A cell is a quarter of a unit, like those
   of the players. Everything is measured in metres next to the players, a little smaller the further back it is,
   as on television: in play you see the first rows, and the whole ground only in the opening shot.
   Heights in the painting of the far side: 44.6 is the grass at the hoardings, and less is higher up. */
const STADIUMS={};
function estadio(sheet){ STADIUMS[sheet.club]=sheet; }
const groundOf=t=>STADIUMS[t.id]||STADIUMS['*'];         // a club without a sheet of its own plays on the plain ground
const S=4;                                               // cells in a unit of the view
const GLOW=47;                                           // the bottom of the painting
let GTOP=-120;                                           // the top of the painting: as high as each ground needs
const BACK=0.8777;                                       // the size at which the far side is painted, next to whoever has the ball
const EDGE=86*BACK, MT=LEN/84*BACK, SPAN=LEN*BACK+EDGE*2;         // what is painted past each goal line, a metre along the touchline, and the whole width
const LANDW=400, LTOP=-86, LANDK=[2.2,1.6];              // the mountains: the width and the top of their painting, and how much it is enlarged each way
const GRASS=44.6, rowOf=z=>GRASS-z*BACK, highAt=y=>(GRASS-y)/BACK;         // from a height over the grass, in view units, to a row of the painting of the far side, and back
const STRETCH=4;                                         // how much of that painting a metre of the ground beyond the hoardings takes
const ARC=S*BACK*DF, WIDEST=0.835, NEAREST=0.13, PIECE=320;         // what is behind a goal: cells in a radian; how far to the side it goes, in radians; and how far below the horizon it begins
const BIG=[66,60,54], ROWH=[38,34,30], SEATW=[33,30,27], sizeOf=r=>r<4?0:r<9?1:2;     // the first rows, the middle ones and the last: cells in a metre, from one row to the next, and from one person to the next
const SOIL='#3f8046', CONCRETE='#99a19c';                // the ground around and the terraces, when the sheet says nothing
let land=null, stand=null, party=null, painted=['',''];

const NOISE=Float32Array.from({length:4096},(_,i)=>hash(i%64+3,Math.floor(i/64)+11));
function noise(x,y){                                     // smooth, 0 to 1
  const i=Math.floor(x), j=Math.floor(y), u=x-i, v=y-j, a=u*u*(3-2*u), b=v*v*(3-2*v), at=(m,n)=>NOISE[((n&63)<<6)+(m&63)];
  return lerp(lerp(at(i,j),at(i+1,j),a),lerp(at(i,j+1),at(i+1,j+1),a),b);
}
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>v/16-0.47), grain=(x,y)=>BAYER[(y&3)*4+(x&3)];
const mix=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)], steps=(a,b,n)=>Array.from({length:n+1},(_,i)=>mix(a,b,i/n)), rgbs=l=>l.map(hex2rgb), one=(l,t)=>l[Math.floor(t*l.length)];
const lumOf=v=>{ const c=hex2rgb(v); return c[0]*0.3+c[1]*0.59+c[2]*0.11; };
/* a sheet of cells to paint on; ox, oy: its corner, when it is only a stretch of a bigger one */
const byte=v=>v>255?255:v+0.5|0, packed=(c,k)=>(255<<24|byte(c[2]*k)<<16|byte(c[1]*k)<<8|byte(c[0]*k))>>>0;            // a colour with its light, ready to be put in a cell
function cells(w,h,ox,oy){
  ox=ox||0; oy=oy||0; const im=new ImageData(w,h), d=im.data, px=new Uint32Array(d.buffer);
  const put=(x,y,v)=>{ x-=ox; y-=oy; if(x>=0&&y>=0&&x<w&&y<h) px[y*w+x]=v; }, set=(x,y,c,f)=>put(x,y,packed(c,f===undefined?1:f));
  const over=(x,y,c,a)=>{ if(x<0||y<0||x>=w||y>=h) return; const o=(y*w+x)*4; if(!d[o+3]) return; for(let i=0;i<3;i++) d[o+i]=lerp(d[o+i],c[i],a); };
  const box=(x,y,bw,bh,c,f)=>{ x-=ox; y-=oy; const v=packed(c,f===undefined?1:f), a=Math.max(0,x), b=Math.min(w,x+bw), e=Math.min(h,y+bh); if(b<=a) return; for(let j=Math.max(0,y);j<e;j++){ const i=j*w+a, z=j*w+b; if(b-a>40) px.fill(v,i,z); else for(let k=i;k<z;k++) px[k]=v; } };
  const stamp=(p,x,y,flip,f)=>{                          // another sheet, by its stretches without a gap
    const W=p.w, from=p.px; if(!p.runs){ const l=[]; for(let j=0;j<p.h;j++) for(let k=0,i=j*W;;){ while(k<W&&!from[i+k]) k++; if(k===W) break; const a=k; while(k<W&&from[i+k]) k++; l.push(j,a,k); } p.runs=Int32Array.from(l); }
    if(f!==1&&p.lit!==f){ p.lit=f; p.dim=new Uint32Array(from.length); for(let i=0;i<from.length;i++){ const v=from[i]; if(v) p.dim[i]=(255<<24|(v>>16&255)*f<<16|(v>>8&255)*f<<8|(v&255)*f)>>>0; } }
    const src=f===1?from:p.dim, l=p.runs, last=x-ox+W-1; x-=ox; y-=oy; for(let n=0;n<l.length;n+=3){ const Y=y+l[n], i=l[n]*W; if(Y<0||Y>=h) continue;
      if(flip){ const a=Math.max(l[n+1],last-w+1), b=Math.min(l[n+2],last+1); for(let k=a,o=Y*w+last-a;k<b;k++,o--) px[o]=src[i+k]; } else { const a=Math.max(l[n+1],-x), b=Math.min(l[n+2],w-x); for(let k=a,o=Y*w+x+a;k<b;k++,o++) px[o]=src[i+k]; } } };
  return {w,h,ox,oy,px,put,set,over,box,stamp,done(){ const c=mk(w,h); c.getContext('2d').putImageData(im,0,0); return c; }, strips(){ return Array.from({length:Math.ceil(w/STRIP)},(_,i)=>{ const t=mk(Math.min(STRIP+16,w-i*STRIP),h); t.getContext('2d').putImageData(im,-i*STRIP,0); return t; }); }};          // strips: a picture that is wider than what some phones can draw from, in pieces, each a little over the next
}
const STRIP=1600, line=v=>Math.round((v-GTOP)*S), column=m=>Math.round((EDGE+m*MT)*S);          // from a height of the view, and from metres along the pitch, to cells

/* --- far away: the sky, the clouds, the mountains and the sea. They are out of focus, so their cells are twice as big --- */
function paintLand(P,wet){                               // out of focus, so it needs no grain
  const grain=()=>0, line=v=>Math.round((v-LTOP)*2), w=LANDW*2, h=line(GLOW), s=cells(w,h), S=rgbs(wet?['#73879a','#b4c2ca']:['#3f93dc','#c4e4f4']), air=S[1], sea=P.mar, sill=4-(sea?sea.alto:0), low=line(sea?sill:8), foot=line(18), shore=sea?line(sill):foot;       // the mountains stand on the horizon when there is water before them
  const ranges=(P.cerros||[]).map((R,n)=>{ const seed=R.semilla||n*20+1, [lo,hi]=R.alto, wave=R.ondas||5, rough=R.rugoso===undefined?3:R.rugoso, peaks=R.cumbres||[];
    const top=Float32Array.from({length:w+36},(_,i)=>{ const x=(i-18)/2, t=x/LANDW; let v=lo+(hi-lo)*(noise(t*wave+seed,seed)*0.75+noise(t*wave*2.8+seed,seed+2)*0.25); for(const [at,tall,left,right] of peaks) v=Math.max(v,tall*Math.exp(-Math.pow(Math.abs((t*100-at)/(t*100<at?left:right)),1.45))); return sill-v-rough*(noise(x*0.09,seed+4)*0.62+noise(x*0.31,seed+5)*0.38); });
    return Object.assign({top:x=>top[x+18]},R); });
  const ridge=(n,x)=>Math.round((ranges[n].top(x)-LTOP)*2), below=(n,x)=>{ let y=shore; for(let i=n;i<ranges.length;i++) y=Math.min(y,ridge(i,x)); return y; };             // where a nearer range begins to cover what is behind
  const blues=steps(S[0],S[1],100), tint=Float32Array.from({length:101},(_,i)=>Math.pow(i/100,1.25)*100);
  for(let x=0;x<w;x++) for(let y=0,end=below(0,x);y<end;y++) s.set(x,y,blues[Math.round(tint[Math.round(clamp(y/low+grain(x,y)*0.05,0,1)*100)])]);
  const cloud=(cx,cy,k,seed)=>{                          // balls over a flat base, lit from the left
    const puffs=Array.from({length:6},(_,i)=>[cx+(i-2.5)*k*0.95+hash(i,seed)*k*0.7, cy-hash(i,seed+1)*k*0.6*(i>0&&i<5?1.5:0.4), k*(0.72+hash(i,seed+2)*0.62)*(i>0&&i<5?1:0.62)]);
    for(let y=Math.floor(cy-k*2.6);y<=cy+k*0.36;y++) for(let x=Math.floor(cx-k*4.4);x<cx+k*4.4;x++){ let v=0;
      for(const [px,py,r] of puffs){ const dx=(x-px)/r, dy=(y-py)/r; if(dx*dx+dy*dy<1) v=Math.max(v,0.67-0.35*dx-0.62*dy); }
      if(v>0) s.set(x,y,mix([176,205,226],[255,255,255],clamp(v*1.1,0,1))); }
  };
  if(wet) for(let x=0;x<w;x++){ const base=line(-44+13*noise(x*0.017,61)+5*noise(x*0.07,63)); for(let y=0;y<base;y++){ const v=noise(x*0.016+y*0.004,y*0.045+5)*0.62+noise(x*0.05,y*0.12+9)*0.38+(base-y<7?-0.16:0); s.over(x,y,mix([92,108,122],[196,206,212],clamp(v*1.5-0.25,0,1)),clamp((base-y)/16,0.25,0.92)); } }
  else { cloud(560,line(-61),13,5); cloud(150,line(-69),10,9); cloud(400,line(-76),8,14); cloud(700,line(-54),9,23); }
  ranges.forEach((R,n)=>{
    const tone=rgbs(R.tonos), haze=R.bruma||0;
    for(let x=0;x<w;x++){ const y0=ridge(n,x), fall=(R.top(x+17)-R.top(x-18))/17.5;
      for(let y=Math.max(0,y0),end=below(n+1,x);y<end;y++){ const t=(y-y0)/(shore-y0), u=x*0.5-fall*(y-y0)*0.42;                                           // gullies run downhill: they fan out from the peaks and meet in the valleys
        const rib=noise(u*0.23,t*3.4+n*7)-noise(u*0.23+0.34,t*3.4+n*7+0.1), fine=noise(u*0.7,t*11+n*5)-noise(u*0.7+0.4,t*11+n*5), k=t*(tone.length-1), i=Math.min(tone.length-2,Math.floor(k));
        let c=mix(tone[i],tone[i+1],k-i), f=1+(rib*0.62+fine*0.34)*(1-haze*0.7);
        if(R.siembros&&t>0.42+0.16*noise(x*0.03,77)){ const a=Math.floor((x+y*1.7)/17), b=Math.floor((y-x*0.12)/6), p=hash(a,b); if(p<0.62){ c=hex2rgb(['#86b45a','#a3c26a','#6fa352','#c2c07a','#5b9650'][Math.floor(p*8)]); f=(Math.floor(y-x*0.12)%6)?0.96+rib*0.3:0.84; } }
        s.set(x,y,mix([c[0]*f,c[1]*f,c[2]*f],air,clamp(haze+(wet?0.34:0)+Math.max(0,t-0.6)*0.3,0,0.85))); } }
    if(R.antenas&&!wet) for(const [d,k] of [[-4,5],[0,8],[7,6]]){ const x=clamp(Math.round(R.antenas/100*w)+d,0,w-1), y=ridge(n,x); for(let j=0;j<k;j++) s.set(x,y-j,[150,120,120]); }
  });
  if(sea){ const [far,near]=rgbs(wet?['#9db0b6','#4f7480']:['#b4e0e6','#1f84a6']), deep=foot-shore;                 // light at the horizon, dashes of wind and boats
    for(let y=shore;y<foot;y++){ const t=(y-shore)/deep, c=mix(far,near,Math.pow(t,0.55)); for(let x=0;x<w;x++){ const v=noise(x*(0.1-0.055*t)+y*7.7,y*0.37+2)+grain(x,y)*0.12; s.set(x,y,c,v>0.74?1.16:v<0.27?0.9:1); } }
    for(let i=0,n=sea.barcos||0;i<n;i++){ const t=0.1+0.42*hash(i,71); boat(s,Math.round((i+0.2+0.6*hash(i,72))*w/n),Math.round(shore+t*deep),0.8+t*1.6,i+3,wet?0.8:1); } }
  for(let i=0;i<(P.neblina?(wet?9:5):0);i++){ const y0=line(wet?-44+i*5:-27+i*4.6), x0=-60+i*(wet?80:160)+hash(i,90)*50, len=170+hash(i,91)*150;       // banks of mist
    for(let y=-5;y<=5;y++) for(let x=0;x<len;x++){ const e=Math.min(1,Math.min(x,len-x)/60)*(1-Math.abs(y+2.5*noise(x*0.05,i*9))/7); if(e>0) s.over(Math.round(x0+x),y0+y,[236,244,248],Math.min(1,e*1.5)*(wet?0.75:0.5)); } }
  s.box(0,foot,w,h-foot,hex2rgb(P.suelo||SOIL),wet?0.8:1);
  return s.done();
}

function boat(s,x,y,k,seed,f){                           // a small fishing boat; x: its bow, y: the water line
  const hull=one(rgbs(['#f3f5f7','#2e6fb3','#d8452f','#f0b93a','#1f8f7a']),hash(seed,1)), L=Math.round(20*k), D=Math.round(4*k), m=Math.round(L*0.4), T=Math.round(13*k), b=Math.round(6*k);
  s.box(x+2,y,L-3,2,[24,70,88],0.9*f); for(let j=0;j<D;j++) for(let i=j;i<L-j/2;i++) s.set(x+i,y-D+j,hull,(j?0.84:1.12)*f);
  s.box(x+m+2,y-D-b,b,b,[242,243,238],f); s.box(x+m+3,y-D-b+1,b-2,2,[58,84,104],f); for(let j=0;j<T;j++){ s.set(x+m,y-D-j,[92,80,68],f); s.set(x+m-Math.round(j*0.55),y-D-T+j,[110,100,90],f); }
}

/* --- trees, crops, houses, buildings and a church: they stand on the ground, so they are painted with the stands. u: cells in a metre, there where they are --- */
const LEAF={copa:['#79b85a','#3a7440','#5a4432'], cipres:['#4f8f57','#24523a','#5a4432'], palma:['#74bf5c','#33783c','#a58c66']}, GROVE=new Map();             // trees and plants already drawn: each drawing is used many times
const about=(k,step)=>Math.max(3,Math.round(Math.pow(step||1.2,Math.round(Math.log(k)/Math.log(step||1.2)))));                                                              // near sizes share a drawing
function grown(key,w,h,draw){ let c=GROVE.get(key); if(!c){ c=cells(w,h); draw(c); GROVE.set(key,c); } return c; }
function tree(s,kind,x,y,tall,seed,f,few){               // x, y: the foot; tall: its height in cells; few: there are not many shapes and sizes, because big ones take long to draw
  const k=about(tall,few?1.35:0), v=Math.floor(hash(seed,40)*(few?2:4)), w=Math.ceil(k*1.36), h=Math.ceil(k*1.16); s.stamp(grown(kind+k+v,w,h,c=>drawTree(c,kind,w>>1,h-2,k,v*13+5)),Math.round(x)-(w>>1),Math.round(y)-h+2,hash(seed,41)<0.5,f);
}
function drawTree(s,kind,x,y,k,seed){
  const [l,d,t]=rgbs(LEAF[kind]), q=Math.sqrt(Math.max(1,k/50)), greens=steps(d,l,4), leaf=(X,Y,v)=>s.set(X,Y,greens[clamp(Math.round((v+grain(X,Y)*0.35)*4),0,4)]), trunk=Math.max(1,Math.round(k*0.022));
  if(kind==='cipres'){ s.box(x-trunk,y-Math.round(k*0.08),trunk*2+1,Math.round(k*0.08),t); const b=k*0.94; for(let j=0;j<b;j++){ const r=k*0.13*Math.pow(j/b,0.62)*(1+0.22*(noise(j*0.32/q,seed)-0.5)); for(let i=-Math.ceil(r);i<=r;i++) leaf(x+i,y-k+j,0.55-i/(r||1)*0.5+(noise(i*0.5/q+seed,j*0.3/q)-0.5)*0.7); } return; }
  if(kind==='palma'){ const lean=(hash(seed,1)-0.5)*k*0.24, cx=x+lean, cy=y-k*0.86; for(let j=0;j<=k*0.86;j++){ const p=j/k/0.86, X=Math.round(x+lean*p*p), r=trunk*(1.25-0.5*p); const ring=(j%Math.round(3+k*0.03))/(3+k*0.03); for(let i=-Math.ceil(r);i<=r;i++) s.set(X+i,y-j,t,(ring<0.16?0.72:1.08-ring*0.2)*(1.02-0.42*Math.pow(Math.abs(i/r+0.3)/1.3,1.6))); }
    for(let b=0;b<11;b++){ const a=-0.25+b/10*(Math.PI+0.5), len=k*(0.32+0.08*hash(seed,b+3)); for(let i=0;i<len;i++){ const p=i/len, X=cx+Math.cos(a)*i, Y=cy-Math.sin(a)*i*0.62+p*p*len*0.55, n=Math.round(k*0.058*Math.sin(Math.min(1,p*1.5+0.12)*Math.PI*0.62)*(1-p*0.55)); for(let j=0;j<=n;j++) leaf(Math.round(X),Math.round(Y)+j,0.95-j/(n+1)*0.7-p*0.25-((i+j)%4?0:0.2)); } } return; }
  s.box(x-trunk,y-Math.round(k*0.4),trunk*2+1,Math.round(k*0.4),t);
  const B=[]; for(let i=0;i<7;i++) B.push(x+(hash(i,seed)-0.5)*k*0.62, y-k*(0.52+0.3*hash(i,seed+1)), k*(0.17+0.09*hash(i,seed+2)));          // balls of leaves
  const X0=Math.floor(x-k*0.6), Y0=Math.floor(y-k*1.08), W=Math.floor(x+k*0.6)-X0+1, H=Math.ceil(y-k*0.2)-Y0, light=new Float32Array(W*H).fill(-1), rim=new Float32Array(W*H);
  for(let b=0;b<21;b+=3){ const r=B[b+2], far=r*1.15; for(let Y=Math.max(Y0,Math.floor(B[b+1]-far)),to=Math.min(Y0+H-1,Math.ceil(B[b+1]+far));Y<=to;Y++) for(let X=Math.max(X0,Math.floor(B[b]-far)),end=Math.min(X0+W-1,Math.ceil(B[b]+far));X<=end;X++){ const dx=(X-B[b])/r, dy=(Y-B[b+1])/r, d=dx*dx+dy*dy; if(d>=1.3) continue; const i=(Y-Y0)*W+X-X0; if(d<(rim[i]=rim[i]||0.7+0.6*noise(X*0.5/q,Y*0.5/q))) light[i]=Math.max(light[i],0.55-0.32*dx-0.42*dy); } }
  for(let i=0;i<W*H;i++) if(light[i]>-1){ const X=X0+i%W, Y=Y0+Math.floor(i/W); leaf(X,Y,light[i]+(noise(X*0.45/q,Y*0.45/q+seed)-0.5)*0.62); }
}
function house(s,x,y,w,u,seed,f){                        // x, y: the bottom left corner; w: how wide it is, in cells
  const wall=one(rgbs(['#e9e2d0','#dcc9a4','#c9dbe2','#e6cfc0','#cfe0c0']),hash(seed,1)), roof=one(rgbs(['#a4483a','#9aa5ad','#b5583f','#86979f']),hash(seed,2)), px=v=>Math.max(1,Math.round(v*u)), h=px(2.7+hash(seed,3)*0.6), top=px(1.3+hash(seed,4)*0.5), lip=px(0.5), glass=[70,92,110], trim=[250,248,240], sheet=Math.max(2,px(0.36));
  const eave=px(0.4)-1, front=Math.floor(w*0.76)+1; s.box(x,y-h,w,eave,wall,0.74*f); s.box(x,y-h+eave,front,h-eave,wall,0.98*f); s.box(x+front,y-h+eave,w-front,h-eave,wall,0.82*f); const foot=px(0.32); s.box(x,y-foot,front,foot,wall,0.8*f); s.box(x+front,y-foot,w-front,foot,wall,0.66*f);
  for(let i=px(0.8);i<w-px(1.7);i+=px(2.7)){ const door=hash(seed,i)<0.25, W=px(door?0.95:1.3), H=px(door?2.1:1.15), b=door?0:px(0.95), e=px(0.1); s.box(x+i-e,y-b-H-e,W+e*2,H+e,trim,0.94*f); s.box(x+i,y-b-H,W,H,door?[110,74,52]:glass,f); if(u<=7) continue; const X=x+i, Y=y-b-H, half=W>>1;
    if(!door){ for(let j=0;j<H;j++) for(const c of [0,half]){ const k=Math.round((H-j)*0.5)-px(0.18); for(let n=Math.max(0,k);n<Math.min(half,k+px(0.24));n++) s.set(X+c+n,Y+j,glass,1.5*f); } s.box(X,Y,W,Math.max(1,e>>1),glass,0.6*f); const bar=Math.max(1,e>>1); s.box(X+half-(bar>>1),Y,bar,H,trim,0.92*f); s.box(X-e*2,y-b,W+e*4,e,trim,0.98*f); s.box(X-e*2,y-b+e,W+e*4,Math.max(1,e>>1),wall,0.6*f); }          // two panes with the sky in them, and a sill
    else if(u>16){ const m=px(0.13), pw=(W-m*3)>>1, ph=Math.round((H-m*4)/3); for(let c=0;c<2;c++) for(let n=0;n<3;n++){ const a=X+m+c*(pw+m), o=Y+m+n*(ph+m); s.box(a,o,pw,ph,[110,74,52],0.82*f); s.box(a,o+ph-1,pw,1,[110,74,52],1.25*f); s.box(a+pw-1,o,1,ph,[110,74,52],1.16*f); } s.box(X+W-m,Y+Math.round(H*0.52),Math.max(1,m>>1),m,[226,190,92],f); } }          // panels and a handle

  for(let j=0;j<top;j++){ const a=Math.round(j*1.1)-lip, b=Math.ceil(w+lip-j*1.1), k=(1-0.12*j/top)*f; s.box(x+a,y-h-1-j,b-a,1,roof,((top-j)%px(0.62)?1.06:0.9)*k); for(let i=Math.ceil(a/sheet)*sheet;i<b;i+=sheet){ s.set(x+i,y-h-1-j,roof,0.82*k); if(sheet>5) s.set(x+i+1,y-h-1-j,roof,1.2*k); } } s.box(x-lip,y-h-1,w+lip*2,px(0.09),roof,0.6*f);
}
function building(s,x,y,w,n,u,seed,f){                   // flats and offices of n storeys
  const wall=one(rgbs(['#e6e1d6','#cdd5db','#d8c3a6','#b7c5d1','#e2cfc4','#c9a58c']),hash(seed,1)), side=w-Math.round(w*0.24), px=v=>Math.max(1,Math.round(v*u)), one3=px(3.1), h=n*one3+px(0.6), W=px(1.4), H=px(1.4);
  for(let j=0;j<h;j++){ const k=(j%one3<px(0.22)?0.84:1)*(j>h-px(0.3)?1.06:1)*f; s.box(x,y-1-j,side,1,wall,0.98*k); s.box(x+side,y-1-j,w-side,1,wall,0.74*k); }
  for(let k=0;k<n;k++) for(let i=px(1);i<w-px(1.8);i+=px(2.5)) if(i>=side||i+W<side){ const v=hash(seed+i,k); s.box(x+i,y-k*one3-px(0.95)-H,W,H,v<0.1?[238,226,180]:[96,130,156],(v<0.5?0.74:1)*(i<side?1:0.78)*f); if(u>8) s.box(x+i,y-k*one3-px(0.95)-H,W,px(0.12),wall,0.6*f); }
  const t=x+Math.round(w*(0.2+0.5*hash(seed,3))); if(hash(seed,4)<0.7){ s.box(t,y-h-px(1.8),px(1.7),px(1.8),[38,40,46],1.1*f); s.box(t+px(1.2),y-h-px(1.8),px(0.5),px(1.8),[38,40,46],0.7*f); } else s.box(t,y-h-px(4),px(0.12),px(4),[150,120,120],f);          // a water tank or an aerial
}
function church(s,x,y,k,f){                              // of a small town. x: its middle, y: its foot; k: a hundred and twenty times this is its height
  const wall=[246,240,224], roof=[172,72,54], trim=[212,170,92], dark=[58,46,44], blue=[92,132,166], q=v=>Math.round(v*k), arch=(cx,top,r,h,c)=>{ for(let j=0;j<h;j++) for(let i=-r;i<=r;i++) if(j>=r||Math.hypot(i,r-j)<=r+0.3) s.set(cx+i,top+j,c,f); };
  for(let j=0;j<q(56);j++){ const half=j<q(36)?q(36):q(36)-(j-q(36))*1.8; for(let i=-Math.floor(half);i<=half;i++) s.set(x+i,y-1-j,j>=q(36)&&half-Math.abs(i)<3*k?roof:wall,(i>q(12)?0.86:0.98)*f); }
  for(let j=0;j<q(84);j++) for(let i=-q(12);i<=q(12);i++) s.set(x+i,y-1-j,[38,60,82].some(v=>j>=q(v)&&j<q(v+1.4))?trim:wall,(i>q(6)?0.84:i<-q(10)?0.92:1.02)*f);
  for(let j=0;j<q(24);j++) for(let i=-Math.round(q(13)-j*0.55);i<=q(13)-j*0.55;i++) s.set(x+i,y-q(84)-1-j,roof,(i>q(2)?0.76:1.02)*(j%q(4)?1:0.9)*f); s.box(x-q(0.6),y-q(120),q(1.6),q(13),trim,1.1*f); s.box(x-q(3),y-q(117),q(7),q(1.6),trim,1.1*f);
  arch(x,y-q(22),q(6),q(22),dark); s.box(x,y-q(20),Math.max(1,q(0.7)),q(20),trim,0.8*f); for(const d of [-25,25]) arch(x+q(d),y-q(26),q(4),q(16),blue); arch(x,y-q(54),q(4),q(12),blue); for(const d of [-5,5]) arch(x+q(d),y-q(80),q(3),q(16),dark);
}
const CROP={cafe:[1.7,2.3,1.6,16,'#5d9a4c','#1f5a34'], pina:[0.8,1.3,0.95,14,'#93b98c','#3f7256'], cana:[0.75,1.7,3,38,'#b5cf6a','#5c8a38']};             // metres from plant to plant and from row to row, how tall it is, how many cells that is in the drawing, and its two greens
function plant(s,kind,x,y,u,seed,f){                     // x, y: the foot
  const [,,tall,at]=CROP[kind], K=about(tall*u), v=Math.floor(hash(seed,42)*5), w=Math.ceil(K*(kind==='cana'?1:1.7))+4, h=Math.ceil(K*1.5)+3; s.stamp(grown(kind+K+v,w,h,c=>drawPlant(c,kind,w>>1,h-2,K/at,v*17+3)),Math.round(x)-(w>>1),Math.round(y)-h+2,hash(seed,43)<0.5,f);
}
function drawPlant(s,kind,x,y,k,seed){
  const [,,,,L,D]=CROP[kind], greens=steps(hex2rgb(D),hex2rgb(L),8), b=Math.max(1,Math.round(k*0.9)), put=(X,Y,v)=>s.box(Math.round(X),Math.round(Y),b,b,greens[clamp(Math.round(v*8),0,8)]), q=Math.sqrt(Math.max(1,k));
  if(kind==='cafe'){ const r=8.5*k; for(let Y=Math.floor(y-r*1.8);Y<=y;Y++) for(let X=Math.floor(x-r*1.1);X<=x+r*1.1;X++){ const dx=(X-x)/r, dy=(Y-y+r*0.85)/(r*0.9), n=noise(X*0.45/q,Y*0.45/q+seed); if(dx*dx+dy*dy<0.75+0.5*n) s.set(X,Y,greens[clamp(Math.round((0.42-0.3*dx-0.42*dy+(n-0.5)*0.9)*4)*2,0,8)]); } for(let i=0;i<14;i++) s.box(Math.round(x+(hash(i,seed)-0.5)*r*1.5),Math.round(y-r*(0.3+1.1*hash(i,seed+1))),b,b,[214,44,40]); return; }        // a bush with its red cherries
  if(kind==='pina'){ for(let g=0;g<11;g++){ const a=0.12+g/10*2.9, n=(8+3*hash(seed,g))*k; for(let i=0;i<n;i++){ const p=i/n; put(x+Math.cos(a)*i,y-Math.sin(a)*i*0.85+p*p*2.5*k,0.15+p*0.9); if(p<0.6) put(x+Math.cos(a)*i+b,y-Math.sin(a)*i*0.85+p*p*2.5*k,p*0.7); } }
    if(hash(seed,3)<0.42){ const c=y-9*k, r=3.1*k; for(let Y=-Math.ceil(r*1.4);Y<=r*1.4;Y++) for(let X=-Math.ceil(r);X<=r;X++) if(X*X/r/r+Y*Y/r/r/2<1) s.set(Math.round(x+X),Math.round(c+Y),(X+Y)%3?[232,164,52]:[186,112,36],1-X/r*0.18); for(let i=-2;i<=2;i++) for(let j=0;j<(5-Math.abs(i))*k;j++) put(x+i*k*(1+j/k*0.2),c-r*1.4-j,0.5); } return; }
  for(let g=0;g<3;g++){ const h=(24+12*hash(seed,g))*k, at=x+(g-1)*3*k, lean=(hash(seed,g+4)-0.5)*7*k; for(let j=0;j<h;j++){ const p=j/h; put(at+lean*p*p,y-j,0.3+p*0.5+(j%Math.round(6*k)?0:0.3)); }                          // canes, with leaves that arch over and a pale plume
    for(let e=0;e<4;e++){ const from=h*(0.4+e*0.18), side=e%2?1:-1, n=9*k; for(let i=0;i<n;i++){ const p=i/n; put(at+lean*0.4+side*i,y-from-Math.sin(p*2.5)*4*k+p*3*k,0.9-p*0.5); } } if(hash(seed,g+8)<0.2) for(let j=0;j<8*k;j++) s.box(Math.round(at+lean+(hash(j,seed)-0.5)*3*k),Math.round(y-h-j),b,b,[236,224,206]); }
}

/* --- the public: the same men as on the pitch, in the shirt of their club or in what they had at hand --- */
const SHADES=new Map(), shades=h=>{ let r=SHADES.get(h); if(!r) SHADES.set(h,r=ramp(h)); return r; }, pickOf=(l,t)=>l[Math.floor(t*l.length)];
function dressers(club,foe){                             // hands over what each one wears
  const a=club.kit, plain=['#e9e4d8','#3c4a6e','#b39a78','#6b7480','#8c4a42','#35453c',a.alt,a.shirt];
  return id=>{ const fan=hash(id,2)<(foe?0.86:0.64), cap=hash(id,9)<0.2; return {shirt:shades(fan?a.shirt:pickOf(plain,hash(id,3))), alt:shades(fan?a.alt:pickOf(plain,hash(id,3))), weave:fan?WEAVE[a.pattern]:0, skin:shades(pickOf(LOOKS,hash(id,4))[0]), hair:shades(cap?(hash(id,10)<0.5?a.shirt:a.alt):pickOf(HAIR,hash(id,5))), legs:shades(pickOf(['#34456e','#3a3d44','#6e6450','#26292f'],hash(id,6))), long:!cap&&hash(id,12)<0.26, beard:hash(id,12)>0.7, scarf:[a.shirt,a.alt]}; };
}
const BOOT=ramp('#2a2b30'), INKS=new Map(), inked=(t,l)=>{ let r=INKS.get(t); if(!r) INKS.set(t,r=[]); return r[l]||(r[l]=t.map(c=>packed(c,l/64))); };          // a colour from shade to light, seen in this much of it
function outfit(o,L){                                    // the colours of all he wears, in this much light, by material
  const ink=t=>inked(t,Math.round(L*64)), [skin,hair,shirt,alt,legs,boot]=[o.skin,o.hair,o.shirt,o.alt,o.legs,BOOT].map(ink), chin=o.beard?hair:skin; return [skin,skin,hair,shirt,legs,legs,boot,alt,skin,skin,skin,alt,chin,hair,ink(GREYS)];
}
function person(s,f,x,y,o,L,flip,cut,z){                 // f: the drawing; x, y: the middle of his seat, on the floor; cut: from there down something hides him; z: his size
  const {w,h,x:fx,y:fy}=FR[f], {A,P}=drawing(f), {px,w:sw,h:sh}=s, X=(flip?x-fx-w:x+fx)-s.ox, Y=y+fy-s.oy, knees=-Math.round(BIG[z]*0.72)-fy, wear=outfit(o,L), shirt=wear[3], legs=wear[4], alt=wear[7], from=Math.max(0,flip?X+w-sw:-X), to=Math.min(w,flip?X+w:sw-X), end=Math.min(h,sh-Y,cut-y-fy), step=flip?-1:1;
  for(let j=Math.max(0,-Y);j<end;j++){ const low=j>knees; for(let c=from,i=j*w+from,at=(Y+j)*sw+(flip?X+w-1-from:X+from);c<to;c++,i++,at+=step){ const v=A[i]; if(!v) continue; const m=v>>4; px[at]=(m===SHIRT?(!!(P[i]&o.weave)!==(flip&&o.weave===4)?alt:shirt):low&&(m===1||m===7)?legs:wear[m])[v&15]; } }
  const head=y-Math.round(BIG[z]*1.27); if(o.long) for(const d of flip?[-8,-7,-6,-5,6,7,8,9]:[-8,-7,-6,-5,4,5,6,7]) for(let j=6;j<26-z*2;j++) if(head+j<cut) s.set(x+d,head+j,o.hair[6],L*(Math.abs(d)>6?0.9:0.75));
}

/* what stands on one plot of the land around: hands over how to put it there, and that says how wide it is. near: from 0 on the horizon to 1; metre: the cells in one */
function settler(s,P,day,near,metre,hidden,clear,few){
  const own=(P.semilla||0)*1000, wood=P.arboles||[]; return (x,y,k,crops)=>{
    const u=metre(y), p=hash(k,own+5), t=near(y), homes=(P.casas||0)*0.72, flats=(P.edificios||0)*0.5; let wide;
    if(p<homes){ wide=Math.round((8+6*hash(k,own+7))*u); if(!hidden(x-u,x+wide+u,y-4*u)&&clear(x,x+wide,y)) house(s,Math.round(x),y,wide,u,own+k*5,day); }
    else if(p<homes+flats){ wide=Math.round((11+7*hash(k,own+8))*u); const n=2+Math.floor(hash(k,own+9)*(t>0.6?2.4:4)); if(!hidden(x,x+wide,y-(n*3.1-1)*u)&&clear(x,x+wide,y)) building(s,Math.round(x),y,wide,n,u,own+k*3,day); }
    else if(wood.length&&hash(k,own+6)<(crops?0.5:0.86)){ const kind=pickOf(wood,hash(k,own+10)), tall=(kind==='cipres'?8:kind==='palma'?8:6)*(0.75+0.5*hash(k,own+11))*u; wide=Math.round(tall*(kind==='copa'?0.8:0.45)); if(!hidden(x-tall*0.3,x+tall,y-tall*1.1)&&clear(x,x+wide,y)) tree(s,kind,x+wide/2,y,tall,own+k*7,day,few); }
    else wide=Math.round(6*u);
    return wide+u*(0.8+(crops?14:4)*hash(k,own+12)); };
}
function sitter(s,f,x,y,o,L,k,cut){                       // the same behind a goal, where no two are at the same distance. k: cells for each one of the drawing; cut: in each column, where the wall begins to hide him
  const {w,h,x:fx,y:fy}=FR[f], {A,P}=drawing(f), {px,w:sw,h:sh}=s, X=Math.round(x+fx*k)-s.ox, Y=Math.round(y+fy*k)-s.oy, knees=-Math.round(SIDE_M*0.72)-fy, wear=outfit(o,L), W=Math.round(w*k), H=Math.round(h*k);
  for(let j=Math.max(0,-Y);j<H&&Y+j<sh;j++){ const r=(j+0.5)/k|0, low=r>knees; for(let c=Math.max(0,-X);c<W&&X+c<sw;c++){ if(Y+j+s.oy>=cut[X+c+s.ox]) continue; const i=r*w+((c+0.5)/k|0), v=A[i], m=v>>4; if(v) px[(Y+j)*sw+X+c]=(m===SHIRT?(P[i]&o.weave?wear[7]:wear[3]):low&&(m===1||m===7)?wear[4]:wear[m])[v&15]; } }
}

/* --- what there is around the stands, smaller and smaller up to the horizon. hidden: whether something from x0 to x1, and up to y, is wholly behind one of them --- */
function paintAround(s,P,y1,yh,hidden,day){              // y1: the wall; yh: the horizon
  const w=s.w, span=y1-yh, earth=hex2rgb(P.suelo||SOIL), air=[158,188,192], dirt=P.suelo?0.4:1, own=(P.semilla||0)*1000, near=y=>clamp((y-yh)/span,0,1), metre=y=>54*(0.07+0.93*near(y));
  const nave=P.iglesia===undefined?-1e5:column(P.iglesia), ny=Math.round(yh+span*0.8), nk=metre(ny)*17/120, clear=(x0,x1,y)=>y<ny-8||x1<nave-38*nk||x0>nave+38*nk;
  for(let x=0;x<w;x+=2){ const edge=yh-Math.round(noise(x*0.025,3)*5+noise(x*0.105,5)*3)*2; if(!hidden(x,x,edge)) for(let y=edge;y<y1;y+=2){ const t=near(y); s.box(x,y,2,2,mix(earth,air,(1-t)*0.4),(0.92+(0.4*noise(x*0.025/(0.25+t),(y-yh)*0.14/(0.3+t))-0.2)*dirt)*day); } }          // the bare ground
  for(let i=0,n=Math.round(w*span/170);i<n;i++){ const x=Math.floor(hash(i,own+21)*w), y=Math.floor(yh+span*(0.12+0.86*Math.sqrt(hash(i,own+22)))); if(hidden(x,x+2,y)) continue; const t=near(y), lit=hash(i,own+23)<0.5; if(P.suelo) s.box(x,y,1+Math.round(t*3*hash(i,own+24)),1,earth,(lit?1.13:0.84)*day); else s.box(x,y-Math.round(t*2),1,1+Math.round(t*3*hash(i,own+24)),earth,(lit?1.28:0.74)*day); }          // and what grows or lies on it
  const put=settler(s,P,day,near,metre,hidden,clear);
  const street=(y,n,crops)=>{ for(let i=0,x=-metre(y)*12*hash(n,own+13);x<w+40;i++) x+=put(x,Math.round(y),n*1009+i,crops); };
  if(P.cultivo){ const [gap,row]=CROP[P.cultivo]; let next=yh+span*0.05, n=0; for(let y=yh+4,i=0;y<y1+12;i++){ const u=metre(y); for(let x=(i%2)*gap*u/2,k=0;x<w;k++){ if(!hidden(x-gap*u,x+gap*u,y-3*u)&&clear(x-8,x+8,y)) plant(s,P.cultivo,x,y,u,i*400+k,day); x+=gap*u*(0.92+0.16*hash(k,i)); } y+=Math.max(4,row*0.42*u); if(y>next&&y<y1-20){ street(y,n++,true); next=y+span*0.16; } } }
  else { const rows=[]; for(let y=y1-4;y>yh+4;y-=Math.max(8,2.9*metre(y))) rows.push(y); rows.reverse().forEach((y,n)=>street(y,n,false)); }
  if(nave>0) church(s,nave,ny,nk,day);
}

const LETTER={A:'69F99',B:'E9E9E',C:'78887',D:'E999E',E:'F8E8F',F:'F8E88',G:'78B97',H:'99F99',I:'E444E',J:'1119E',K:'9ACA9',L:'8888F',M:'9FF99',N:'9DB99',O:'69996',P:'E9E88',Q:'699A5',R:'E9EA9',S:'7861E',T:'E4444',U:'99996',V:'99966',W:'99FF9',X:'99699',Y:'99716',Z:'F124F'};
function spell(t,mid,rows){                              // a word written with the seats, five rows high and four seats for each letter: 2 in a letter, 1 around it, 0 far from it
  const wide=SEATW[0], n=t.length*5-1, from=mid-n*wide/2, up=Math.max(0,(rows-5)>>1), at=Array.from({length:5},(_,j)=>Array.from({length:n+2},(_,k)=>1+(k&&k<=n&&(k-1)%5<4?parseInt((LETTER[t[Math.floor((k-1)/5)]]||'00000')[4-j],16)>>(3-(k-1)%5)&1:0)));
  return (x,r)=>(at[r-up]||[])[Math.floor((x-from)/wide)+1]||0;
}

/* --- everything that is built along the far touchline --- */
function paintStand(G,host,guest,wet){
  const day=wet?0.8:1, C=G.colores||{}, full=G.lleno||0.85, P=G.paisaje||{}, foot=44-(G.franja||0)*STRETCH, front=foot-1.45*BIG[0]/S;                 // front: the top of the wall there is before the public
  const main=hex2rgb(C.muro||host.kit.shirt), second=hex2rgb(host.kit.alt), tones=rgbs([].concat(C.grada||CONCRETE)), GREY=tones[1]?hex2rgb(CONCRETE):tones[0], RAIL=hex2rgb('#f2c14e'), STEEL=hex2rgb('#d5dde2'), ZINC=hex2rgb(C.techo||'#d5dde2'), DARK=hex2rgb('#101a2b'), WHITE=[244,245,242];
  /* from the wall up: rows of people, the air over the last one, a parapet or the boxes, more rows, and the roof or a last wall */
  const plan=T=>{ const parts=[]; let y=0, from=0; const add=(k,h,o)=>{ parts.push(Object.assign({k,y,h:Math.round(h),from},o)); y+=Math.round(h); }, u=()=>BIG[sizeOf(from)];
    T.pisos.forEach((rows,i)=>{ const next=T.pisos[i+1], last=next===undefined;
      if(rows==='palcos'){ add('palcos',2.6*u()); from+=2; return; }
      if(i){ add('baranda',1.1*u()); from+=1; }
      const even=!i&&!!T.butacas; let h=-26; for(let r=0;r<rows;r++) h+=ROWH[even?0:sizeOf(from+r)]; add('filas',h,{rows,even}); from+=rows; add('aire',(last?(T.techo?1.95:1.55):0.85)*u(),{open:last&&!T.techo}); });
    add(T.techo?'techo':'muro',(T.techo?2.5:1.15)*u()); return {parts,h:y}; };
  const plans=(G.gradas||[]).map(plan), top=front-Math.max(0,...plans.map(p=>p.h))/S, hz=clamp(top+36,-240,-24), lamps=Math.min(-140,top-34);
  GTOP=Math.floor(Math.min(top-10,hz-60,(G.torres||[]).length?lamps-26:0,P.edificios?front-160:0,P.iglesia===undefined?0:front-215));
  const w=Math.ceil(SPAN*S), s=cells(w,line(GLOW)), h=s.h, wall=line(front), low=line(foot), signs=[], people=[], ours=dressers(host), theirs=dressers(guest,true), blocks=[], airs=[], posts=[], flags=[];
  const roofs=(G.gradas||[]).map((T,i)=>[column(T.desde),column(T.hasta),wall-plans[i].h]), hidden=(x0,x1,y)=>roofs.some(([a,b,t])=>x0>=a&&x1<=b&&y>=t);
  paintAround(s,P,wall,line(hz),hidden,day);
  const lawn=rgbs(turf()); for(let i=-2,x=0;x<w;i++){ const to=Math.min(w,Math.ceil((86+62*(i+1))*BACK*S)); if(to>x){ s.box(x,low,to-x,10,lawn[i&1],0.7); s.box(x,low+10,to-x,h-low-10,lawn[i&1],0.97); x=to; } }
  if(G.pista) for(let y=low;y<h;y++) for(let x=0;x<w;x++){ const z=highAt(y/S+GTOP), t=EYE.up/(EYE.up-z), c=track(G,Math.max(0,Math.abs((x/S-EDGE)/BACK-LEN/2)*t-DE),DF*(t-1)); if(c) s.set(x,y,c,(0.94+0.1*noise(x*0.15,y*0.3))*day); }          // it turns behind the goals, where paintEnd goes on with it
  s.box(0,wall,w,low-wall,main,0.98*day); s.box(0,wall,w,6,RAIL,day); s.box(0,wall,w,2,WHITE,day); s.box(0,wall+6,w,4,main,0.7*day); s.box(0,low-8,w,8,main,0.7*day); for(let x=0;x<w;x+=198){ s.box(x,wall+10,2,low-wall-18,main,0.78*day); s.box(x+2,wall+10,1,low-wall-18,main,1.08*day); }

  /* what gets up and sits down: the terraces with the public on them, which a goal paints again. mood: which half is on its feet, and whether they are the visitors; a, b: from where to where */
  const size=(B,r)=>B.even?0:sizeOf(B.from+r);
  const steps=(s,B,a,b)=>{ let y=B.foot; for(let r=0;r<B.rows;r++){ const p=ROWH[size(B,r)], face=p-Math.round(p*0.3), half=face>>1, L=B.lit(r);
    for(let k=0;k<p;k++){ const Y=y-1-k; if(Y>=B.cut) continue; for(const [x,n,c] of B.parts) if(x+n>a&&x<b) s.box(x,Y,n,1,c||GREY,(c?k>=face?(k>=p-2?0.95:k===face?1.2:1.12):k>1?0.66+0.12*k/face:0.48:k>=half&&k<half+4||k>=face?1.12:k<half?0.62:0.7)*L); }          // the steps where they sit, and the stairs, twice as many and lower
    for(const [x,d] of B.rails) if(x>a-6&&x<b){ const h=Math.min(y,B.cut)-y+p; s.box(x,y-p,6,h,RAIL,L); s.box(x+d,y-p,2,h,RAIL,0.72*L); }
    y-=p; } };
  const folk=(s,B,a,b,mood)=>{ const floor=[]; let y=B.foot; for(let r=0;r<B.rows;r++) floor.push((y-=ROWH[size(B,r)])+4);
    for(let r=B.rows-1;r>=0;r--){ const z=size(B,r), u=BIG[z], gap=SEATW[z], L=B.lit(r), Y=floor[r], cut=Math.min(B.cut,Y+1); for(let n=0,x=B.x0+(B.even?0:r%2)*gap/2;x<B.x1-gap*0.8;n++,x+=gap){ const X=Math.round(x+gap/2); if(X<a-60||X>b+60||B.stair(X-12)||B.stair(X+12)) continue;
      const id=B.seed*131+r*401+n, t=hash(id,1)/full, at=B.word?B.word(X,r):0; if(B.even){ const c=at>1?WHITE:B.parts[0][2], W=Math.round(gap*0.84), y0=Y-Math.round(u*0.8), H=Math.round(u*0.42); for(let j=0;j<H&&y0+j<B.cut;j++){ const e=Math.max(0,3-j), x0=X-(W>>1)+e; s.box(x0,y0+j,W-e*2,1,c,(j<4?1.25:j>H-6?0.7:1)*L); if(j>=4&&j<=H-6) s.box(x0+W-e*2-5,y0+j,5,1,c,0.8*L); } }                          // his seat
      if(t>=1||at) continue; const away=!!B.foe&&X>B.foe[0]&&X<B.foe[1], up=!!mood&&away===mood.away&&id%2===mood.half, pose=up?4+id%3:t<0.3?0:t<0.56?1:t<0.7?2:t<0.84?3:t<0.92?4:t<0.965?5:6, o=(away?theirs:ours)(id), flip=hash(id,7)<0.5, rise=up?Math.round(u*0.36+hash(id,14)*8):pose>3?Math.round(u*0.3):0, f=F.fan+z*7+pose; if(!mood) people.push([away,X]);
      person(s,f,X,Y-rise,o,L*(0.95+0.1*hash(id,11)),flip,cut,z);
      if(pose===6){ const c=FR[f], W=c.w-8, C=o.scarf.map(shades); for(let i=0;i<W;i++) for(let j=0;j<10;j++) s.set(X+(flip?-c.x-c.w:c.x)+4+i,Y-rise+c.y+2+j+Math.round(Math.sin(i/W*Math.PI)*4),C[(i>>3)&1][j<2?10:j<8?8:3],L); } } } };                          // a scarf from hand to hand
  const air=(s,A)=>{ for(let y=A.y0;y<A.y1;y++){ const t=(y-A.y0)/(A.y1-A.y0); s.box(A.x0,y,A.x1-A.x0,1,A.open?main:DARK,A.open?(t<0.08?1.1:0.86)*day:0.8+t*0.9); } };
  const flag=(s,g,k)=>{ s.box(g.x,g.y-168,4,168,[70,60,50],1); s.box(g.x,g.y-168,1,168,[70,60,50],1.6); for(let i=4;i<104;i++){ const a=i*0.075+g.n+k*2.2, y=g.y-166+Math.round(Math.sin(a)*6.8*Math.min(1,i/32)), f=(0.94+0.16*Math.cos(a))*day; s.box(g.x+i,y,1,22,g.c,f); s.box(g.x+i,y+22,1,22,g.d,f); s.box(g.x+i,y+44,1,22,g.c,f); } };
  const crowd=(s,a,b,mood)=>{ for(const A of airs) air(s,A); for(const B of blocks) steps(s,B,a,b); for(const B of blocks) folk(s,B,a,b,mood); for(const p of posts) if(p.x>a-40&&p.x<b+40){ s.box(p.x,p.y0,10,p.y1-p.y0,STEEL,0.9*day); s.box(p.x+2,p.y0,2,p.y1-p.y0,STEEL,1.08*day); s.box(p.x+10,p.y0,8,p.y1-p.y0,STEEL,0.56*day); } for(const g of flags) if(g.x>a-120&&g.x<b+20) flag(s,g,mood&&g.away===mood.away&&g.y-176>g.top?mood.half:0); };          // the flags wave, if there is nothing over them that is not painted again

  const ink=C.letras||(lumOf(C.muro||host.kit.shirt)>150?'#12203c':'#ffffff'), write=(t,x,y,size)=>signs.push({t,size,ink,x:x/S,y:y/S+GTOP});
  (G.gradas||[]).forEach((T,n)=>{
    const X0=column(T.desde), X1=column(T.hasta), len=X1-X0, gaps=T.entradas||0, every=Math.round((T.escaleras||7)*MT*S), foe=T.visita&&T.visita.map(column), door=Math.round(1.2*BIG[0]); let suites=0, band=0, words=0;
    const under=wall-plans[n].parts[0].h;
    for(const p of plans[n].parts){ const y1=wall-p.y, y0=y1-p.h, u=BIG[sizeOf(p.from)];
      if(p.k==='filas') for(let k=0,n2=0;k<=gaps;k++){ const x0=X0+Math.round(len*k/(gaps+1))+(k?door:0), x1=X0+Math.round(len*(k+1)/(gaps+1))-(k<gaps?door:0), wide=Math.round(1.15*u), first=x0+(every-wide>>1), parts=[], rails=[]; let at=x0;
        for(let x=first;x<x1-wide;x+=every){ parts.push([at,x-at,tones[n2++%tones.length]],[x,wide]); rails.push([x,0],[x+wide-6,4]); at=x+wide; } parts.push([at,x1-at,tones[n2++%tones.length]]);
        blocks.push({x0,x1,foot:y1+26,cut:y1,rows:p.rows,from:p.from,even:p.even,foe,parts,rails,seed:n*40+p.from*9+k+3,word:p.even?spell(T.butacas,X0+len/2,p.rows):null,stair:x=>x>=first&&(x-first)%every<wide,lit:r=>(T.techo?Math.max(0.62,0.98-0.035*(p.from+r)):1)*day});
        if(k){ const a=x0-door*2, tall=Math.min(p.h,Math.round(2.3*BIG[0])); s.box(a,y0,door*2,p.h,GREY,0.94*day); s.box(a,y0,door*2,6,RAIL,day); s.box(a+12,y1-tall,door*2-24,tall,DARK,1); s.box(a+12,y1-tall,door*2-24,6,GREY,0.5*day); for(let j=0;j<tall-40;j+=18){ s.box(a+24,y1-6-j,door*2-48,6,GREY,(0.6-j/tall*0.5)*day); s.box(a+24,y1-6-j,door*2-48,2,GREY,(0.76-j/tall*0.6)*day); } } }          // a way in
      if(p.k==='aire') airs.push({x0:X0,x1:X1,y0,y1,open:p.open});
      if(p.k==='baranda'){ s.box(X0,y0,len,p.h,GREY,0.92*day); s.box(X0,y0,len,6,RAIL,0.95*day); s.box(X0,y0,len,2,RAIL,1.2*day); s.box(X0,y0+6,len,4,GREY,0.6*day); s.box(X0,y1-12,len,12,GREY,0.55*day); for(let x=X0+60,k=0;x<X1-300;x+=340+Math.round(hash(k,n+61)*320),k++) for(let i=0,H=p.h-28;i<264;i++){ const f=(0.9+0.1*Math.cos(i*0.1))*day; if(k%2){ s.box(x+i,y0+14,1,H>>1,main,f); s.box(x+i,y0+14+(H>>1),1,H-(H>>1),second,f); } else s.box(x+i,y0+14,1,H,Math.floor(i/44)%2?main:second,f); } }                          // cloths of the club on the parapet
      if(p.k==='palcos'){ const [a,b]=(T.palcos||[T.desde,T.hasta]).map(column), sill=y1-Math.round(0.95*u), lintel=y0+Math.round(0.2*u), z=sizeOf(p.from); s.box(X0,y0,len,p.h,GREY,0.62*day); s.box(X0,y0,len,Math.round(0.2*u),GREY,0.95*day);
        for(let y=lintel;y<sill;y++) s.box(a,y,b-a,1,[52,64,88],1.05-0.5*(y-lintel)/(sill-lintel)); for(let x=a;x<b;x+=Math.round(3.4*u)) s.box(x,lintel,Math.min(8,b-x),sill-lintel,[96,106,118],0.8);
        for(let i=0,x=a+32;x<b-28;i++,x+=SEATW[z]*(hash(i,63+suites)<0.3?2.1:1.15)) if(hash(i,64+suites)<0.8) person(s,F.fan+z*7+[0,1,2,0,1,3][Math.floor(hash(i,65+suites)*6)],Math.round(x),sill+Math.round(u*0.42),ours(i*7+900+suites),0.7,hash(i,66)<0.5,sill,z);
        for(let y=lintel;y<sill;y++) for(let x=a-(y-lintel)*0.6%192;x<b;x+=192) for(let i=Math.max(a,Math.ceil(x)),n=Math.min(b,x+48);i<n;i++) s.over(i,y,[190,216,236],0.2); for(let x=a,h=sill-lintel;x<b;x+=Math.round(1.7*u)){ s.box(x,lintel,2,h,STEEL,0.95*day); s.box(x+2,lintel,Math.min(4,b-x-2),h,STEEL,0.72*day); }
        s.box(a,sill,b-a,y1-sill,GREY,0.98*day); s.box(a,sill,b-a,6,STEEL,day); s.box(a,sill+6,b-a,4,GREY,0.6*day); s.box(a,y1-Math.round(u*0.5),b-a,Math.round(u*0.24),main,0.95*day); s.box(X0,y1-8,len,8,GREY,0.5*day); suites+=50; }
      if(p.k==='techo'){ const truss=Math.round(0.6*u), plate=Math.round(1.3*u), a=X0-56, L=len+112, zinc=p.h-truss-plate; s.box(X0,y1-truss,len,truss,DARK,0.95); s.box(X0,y1-truss,len,4,STEEL,0.5*day); s.box(X0,y1-4,len,4,STEEL,0.42*day); for(let x=X0;x<X1;x++){ const k=(x-X0)%72, q=k<36?k:71-k, y=y1-4-Math.round(q*(truss-8)/36); s.box(x,y-4,1,2,STEEL,0.62*day); s.box(x,y-2,1,2,STEEL,0.4*day); }
        for(let x=X0+(every>>1)+Math.round(every*0.55);x<X1-40;x+=every*(every<400?3:2)) posts.push({x,y0:y1-truss,y1:under});
        const f=y1-truss-plate; s.box(a,f,L,plate,main,0.98*day); s.box(a,f,L,6,[255,255,255],0.95*day); s.box(a,f+plate-10,L,10,main,0.6*day); band=f+plate/2; words=10.5;
        for(let j=0;j<zinc;j++){ s.box(a+j*2,f-1-j,L-j*4,1,ZINC,(1.02-j*0.006)*day); for(let x=a+j*2+(20-(a+j*2-X0+20000)%20)%20;x<a+L-j*2-1;x+=20){ s.box(x-1,f-1-j,2,1,ZINC,0.8*day); s.box(x+1,f-1-j,2,1,ZINC,1.1*day); } }
        if(T.techo==='solar') for(let x=X0+40;x<X1-260;x+=272) for(let j=4;j<zinc-4;j++){ const bar=j>>1===zinc>>2; s.box(x-j,f-1-j,236,1,bar?[120,150,196]:[30,52,104],day); if(!bar) for(let i=0;i<236;i+=20) s.box(x+i-j,f-1-j,i%40?1:3,1,[120,150,196],i%40?0.6*day:day); } }          // its solar panels
      if(p.k==='muro'){ s.box(X0,y0,len,p.h,main,0.95*day); s.box(X0,y0,len,6,STEEL,day); s.box(X0,y1-8,len,8,main,0.6*day); band=y0+p.h/2; words=9; }
    }
    s.box(X0-20,wall-plans[n].h+(T.techo?Math.round(1.9*BIG[1]):0),20,low-wall+plans[n].h-(T.techo?Math.round(1.9*BIG[1]):0),GREY,0.98*day); s.box(X1,wall-plans[n].h+(T.techo?Math.round(1.9*BIG[1]):0),20,low-wall+plans[n].h-(T.techo?Math.round(1.9*BIG[1]):0),GREY,0.7*day);                          // its side walls
    const named=t=>t.replace('{CLUB}',host.short.toUpperCase()), names=(T.letreros||[]).map(named), many=m=>Math.max(1,Math.round((T.hasta-T.desde)/m)); if(names.length) for(let k=0,m=many(17);k<m;k++) write(names[k%names.length],X0+len*(k+0.5)/m,band,words);
    if(T.muro) for(let k=0,m=many(15);k<m;k++) write(named(T.muro),X0+len*(k+0.5)/m,(wall+10+Math.min(low,line(TOPY-4.6-ADH)))/2,Math.min(8,(Math.min(low,line(TOPY-4.6-ADH))-wall-10)*0.21));
    for(let i=0,m=many(8);i<m;i++){ const x=X0+Math.round(len*(i+0.2+hash(i,121+n)*0.6)/m); if(T.butacas&&Math.abs(x+40-X0-len/2)<T.butacas.length*2.5*SEATW[0]+80) continue; const away=foe&&x>foe[0]&&x<foe[1], [A,B]=away?rgbs([guest.kit.shirt,guest.kit.alt]):[main,second], tall=plans[n].parts[0].h+plans[n].parts[1].h; flags.push({x,y:wall-32-Math.floor(hash(i,122)*Math.max(12,tall-212)),top:wall-tall,away:!!away,c:i%3?A:B,d:i%3?B:A,n:i}); }
  });
  crowd(s,0,w);
  for(const m of G.torres||[]){ const x=column(m), y=line(lamps); s.box(x-10,y+80,8,low-y-80,STEEL,0.98*day); s.box(x-2,y+80,6,low-y-80,STEEL,0.8*day); s.box(x+4,y+80,8,low-y-80,STEEL,0.55*day);
    s.box(x-104,y,210,96,DARK,1); for(let j=0;j<4;j++) for(let i=0;i<6;i++){ const X=x-96+i*34, Y=y+8+j*22; s.box(X,Y,26,14,[255,250,226]); s.box(X,Y+10,26,4,[214,206,170]); s.box(X+4,Y+3,18,4,[255,255,250]); } }
  if(G.pantalla!==undefined){ const x=column(G.pantalla), y=line(front-82), H=232; for(const d of [-144,124]) for(let j=y;j<low;j++) s.box(x+d,j,18,1,STEEL,(j%32>3?0.62:0.9)*day);                    // the big screen, with the score of the match
    s.box(x-216,y,432,H+16,DARK,1); s.box(x-206,y+8,412,H,[14,30,66],1); s.box(x-206,y+8,206,48,main,1); s.box(x,y+8,206,48,second,1); for(let j=y+8;j<y+8+H;j+=4) for(let i=-206;i<206;i++) s.over(x+i,j,[0,0,0],0.16);
    const say=(t,size,dy)=>signs.push({t,size,ink:'#ffe27a',x:x/S,y:(y+dy*2)/S+GTOP}); say(()=>M.score.join(' - '),27,62); say(()=>M.home.team.id+'  '+M.away.team.id,13,99); }
  const out={img:s.strips(), wide:w, high:h, y0:GTOP, top, hz, foot, front, gap:(G.franja||0)*M1, signs, people, crowd, ends:[0,1].map(side=>paintEnd((G.cabeceras||[])[side]||{},side,host,guest,G,day,hz,front))}; GROVE.clear(); return out;
}

/* the running track, if there is one: what it has at a place that is out past the hoardings, behind a goal (e) and on a long side (d) */
function track(G,e,d){
  const wide=(G.franja||0)*M1-4, l=Math.hypot(e,d)-2, lane=wide/6; return !G.pista||l<0||l>wide?null:l%lane<0.9?[240,236,226]:hex2rgb(G.pista);
}
/* --- what is behind a goal. The camera only turns, so from it this always looks the same. It is painted by angles: a column for each direction, and down it how far below
   the horizon things are seen. It is done as at the left end, from the outside in to the corner; e: how far behind the hoardings; z: how high; both in view units --- */
const M1=LEN/84, SIDE_M=78.4;                            // view units in a metre, and cells in one of the drawings of whoever sits there
function paintEnd(E,side,host,guest,G,day,hz,front){
  const C=G.colores||{}, P=G.paisaje||{}, tones=rgbs([].concat(C.grada||CONCRETE)), main=hex2rgb(C.muro||host.kit.shirt), RAIL=hex2rgb('#f2c14e'), WHITE=[244,245,242], full=G.lleno||0.85, wear=dressers(E.visita?guest:host,E.visita), lawn=hex2rgb(turf()[0]);
  const gap=(G.franja||0)*M1, corner=Math.atan2(DE+gap,DF+gap), margin=0.035, w=Math.ceil((WIDEST-corner+margin)*ARC), sin=Float32Array.from({length:w},(_,x)=>Math.sin(WIDEST-x/ARC)), tan=sin.map(v=>v/Math.sqrt(1-v*v)), last=Math.floor((WIDEST-corner)*ARC);          // last: the column of the corner, where the painting of the far side ends; past it only what sticks out
  const row=(x,e,z)=>Math.round(((EYE.up-z)*sin[x]/(DE+e)-NEAREST)*ARC), place=(e,d,z)=>{ const t=Math.atan2(DE+e,d), r=Math.hypot(DE+e,d); return [(WIDEST-t)*ARC, ((EYE.up-z)/r-NEAREST)*ARC, ARC/r]; };          // place: where something is seen, and the cells in a view unit there
  const h=row(0,0,0)+6, s=cells(w,h), rows=E.filas||0, high=highAt(front)-highAt(44-(G.franja||0)*STRETCH), floor=high-7.4, step=8.2, deep=15.7, at=r=>gap+4+r*deep, end=DF+gap-10, rim=new Int32Array(w).fill(1e9), roof=new Int32Array(w).fill(1e9);          // floor: that of the first row; step, deep: from each row to the next; end: how far away the stand goes; rim: where the wall in front begins in each column; roof: where the stand does
  for(let x=0;x<=last;x++) rim[x]=row(x,gap,high); for(let x=0;x<=last;x++) for(let r=0;r<=rows&&rows;r++) if(tan[x]*end>=DE+at(r)) roof[x]=Math.min(roof[x],r<rows?row(x,at(r)+deep,floor+r*step):row(x,at(r),floor+r*step+34));
  /* the land */
  const earth=hex2rgb(P.suelo||SOIL), air=[158,188,192], dirt=P.suelo?0.4:1, near=y=>clamp((rowOf(EYE.up-(NEAREST+y/ARC)*DF/Math.cos(corner))-hz)/(front-hz),0,1), metre=y=>(NEAREST+y/ARC)/EYE.up*ARC*M1*0.9, own=(P.semilla||0)*1000+side*500, hidden=(x0,x1,y)=>x1<0||x0>w||y>=roof[clamp(Math.round(x0),0,last)]&&y>=roof[clamp(Math.round(x1),0,last)];
  const tones2=Array.from({length:h+2>>1},(_,i)=>{ const t=near(i*2); return [mix(earth,air,(1-t)*0.4),0.025/(0.25+t),i*0.28/(0.3+t)]; });          // the same all along a row, for the distance is the same
  for(let x=0;x<last;x+=2) for(let y=0,to=Math.min(rim[x]+4,Math.max(roof[x],roof[x+1])+4);y<to;y+=2){ const [c,u,v]=tones2[y>>1]; s.box(x,y,2,2,c,(0.92+(0.4*noise(x*u+side*31,v)-0.2)*dirt)*day); }
  const put=settler(s,P,day,near,metre,hidden,()=>true,true), out=900, plots=(e,every)=>{ const l=[]; for(let d=DF*1.5;d>(DE+e)/Math.tan(WIDEST)-60;d-=every) l.push(d); return l; };
  if(P.cultivo){ const [g,r]=CROP[P.cultivo]; for(let e=out,i=0;e>gap+20;e-=r*M1*(1+e/900),i++) plots(e,g*M1).forEach((d,k)=>{ const [x,y,u]=place(e,d-(i%2)*g*M1/2,0); if(x<last&&!hidden(x-g*u*M1,x+g*u*M1,y-3*u*M1)) plant(s,P.cultivo,x,y,u*M1,i*400+k,day); }); }
  else for(let e=out,i=0;e>gap+30;e-=70+i%2*20,i++){ let d=DF*1.45-hash(i,own)*150; const to=(DE+e)/Math.tan(WIDEST)-60; for(let k=0;d>to;k++){ const [x,y,u]=place(e,d,0), wide=x<last+20&&x>-300?put(x,Math.round(y),own+i*97+k,false):12*u*M1; d-=wide/u/Math.sin(Math.atan2(DE+e,d))+(e<200?70:10)*hash(k,own+i); } }
  for(const [e,d,tall] of P.arboles?[[60,DF+150,150],[20,DF+44,120],[75,DF+40,165]]:[]){ const [x,y,u]=place(gap+e,d+gap,0); tree(s,pickOf(P.arboles,hash(side,e)),x,y,tall*u,own+e,day,true); }          // some trees in the corner, where the two paintings meet
  for(let x=last+1;x<w;x++) for(let y=Math.max(0,Math.round(((EYE.up-high)*Math.sqrt(1-sin[x]*sin[x])/(DF+gap)-NEAREST)*ARC));y<h;y++) s.px[y*w+x]=0;          // their feet are behind the wall of the far side
  /* the stand: each step, and the face of the one above; the stairs, and a wall behind the last row */
  const every=7*M1, wide=1.1*M1, stair=d=>rows&&((end-d)%every+every)%every<wide;
  for(let x=0;x<=last;x++) for(let r=rows;r>=0;r--){ const e=at(r), z=floor+r*step, far=(DE+e)/tan[x]; if(!rows||far>end) continue; if(r===rows){ const a=row(x,e,z+34), b=row(x,e,z-step); s.box(x,a,1,b-a,main,0.72*day); s.box(x,a,1,4,[213,221,226],0.9*day); continue; }
    const c=tones[Math.floor(Math.max(0,end-far)/every)%tones.length], up=stair(far), L=day*(0.94-0.012*r), a=row(x,e+deep,z), b=row(x,e,z), f=row(x,e,z-step); s.box(x,a,1,b-a,c,(up?1.1:0.9)*L); if(up) s.box(x,(a+b)>>1,1,3,c,0.7*L); s.box(x,b,1,f-b,c,(up?0.82:0.58)*L); s.box(x,b,1,2,c,1.16*L); }
  if(rows) for(let d=end;d>300;d-=every) for(const o of [0,wide]) for(let i=0;i<rows*24;i++){ const r=i/24, [x,y,u]=place(at(r),d-o,floor+r*step+14); if(x>=0&&x<last){ s.box(Math.round(x),Math.round(y),3,4,RAIL,0.95*day); if(!(i%24)) s.box(Math.round(x),Math.round(y),3,Math.round(14*u),RAIL,0.7*day); } }          // and their rails
  const seats=[]; for(let r=rows-1;r>=0;r--) for(let d=end-6-r%2*5,n=0;d>(DE+at(r))/Math.tan(WIDEST)-14;n++,d-=9.4+hash(n,r+side*9)*1.4){ const id=r*311+n+side*77, t=hash(id,1)/full; if(t<1&&!stair(d-3)&&!stair(d+3)) seats.push([r,d,id,t]); }          // the furthest first
  const sit=(s,half)=>{ for(const [r,d,id,t] of seats){ const up=half!==undefined&&id%2===half; if(half!==undefined&&!up) continue; const [x,y,u]=place(at(r)+deep*0.55,d,floor+r*step+(up?hash(id,14)*3.5:0));
    if(x>-60&&x<last+30) sitter(s,F.side+(up?3:t<0.4?0:t<0.76?1:t<0.93?2:3),x,y,wear(id),day*(1-0.015*r),u*M1*0.96/SIDE_M,rim); } };
  sit(s);
  /* the wall in front, and the ground from there to the hoardings */
  for(let x=0;x<=last;x++){ const a=rim[x], b=row(x,gap,0), k=ARC*sin[x]/(DE+gap)/S, d=(DE+gap)/tan[x], n=v=>Math.max(1,Math.round(v*k)); s.box(x,a,1,b-a,main,(((end-d)%59+59)%59<1?0.7:0.86)*day); s.box(x,a,1,n(6),RAIL,0.95*day); s.box(x,a,1,n(2),WHITE,day); s.box(x,a+n(6),1,n(4),main,0.6*day); s.box(x,b-n(8),1,n(8),main,0.6*day);
    for(let y=b,to=row(x,0,0)+1;y<to;y++){ const l=EYE.up/(NEAREST+y/ARC), e=l*sin[x]-DE, f=l*Math.sqrt(1-sin[x]*sin[x]), c=track(G,e,Math.max(0,f-DF)); s.set(x,y,c||lawn,c?(0.94+0.1*noise(x*0.15,y*0.15))*day:y-b<8?0.7:0.97); } }
  const all=s.done(), img=Array.from({length:Math.ceil(w/PIECE)},(_,i)=>{ const c=mk(Math.min(PIECE,w-i*PIECE),Math.min(h,row(Math.min(i*PIECE,last),0,0)+3)); c.getContext('2d').drawImage(all,-i*PIECE,0); return c; }); drop([all]);          // in pieces, each as high as it needs to be
  return {img, wide:w, sit, foot:x=>rim[x], rows, away:!!E.visita};
}

const LETTERS=new Map();                                 // lettering at full resolution, made the first time it is seen
function lettering({t,size,ink}){
  const k=t+size+ink; let g=LETTERS.get(k); if(g) return g;
  const f='700 '+size*R+'px Compas,sans-serif', m=(g=mk(1,1)).getContext('2d'); m.font=f; g.width=Math.ceil(m.measureText(t).width)+4; g.height=Math.ceil(size*R*1.2);
  m.font=f; m.textBaseline='middle'; m.fillStyle=ink; m.fillText(t,2,g.height*0.54); LETTERS.set(k,g); return g;
}
const drop=l=>{ for(const c of l) if(c) c.width=c.height=0; };          // a canvas that nobody will look at again: phones allow so many, and take their time to clear them
function paintGround(G,host,guest,wet){                  // kept while the same clubs meet on the same ground
  const l=G.club+wet, k=[host.id,guest.id,wet].join();
  if(painted[0]!==l){ drop([land]); land=paintLand(G.paisaje||{},wet); painted[0]=l; }
  if(painted[1]!==k){ if(stand) drop([...stand.img,...stand.ends.flatMap(e=>e.img)]); quiet(); stand=paintStand(G,host,guest,wet); painted[1]=k; }
}
/* how far from the goal the nearest of their own people are, along the far touchline: the scorer runs there */
function fansOf(side){
  if(!stand||M.demo) return 190; const mine=side.team===M.host, away=[190,250,310,370,430,490,550,610,670], line=goalMouth(side.dir).y;
  const n=away.map(d=>{ const c=(ax(line-side.dir*d)*BACK+EDGE)*S; return stand.people.reduce((k,p)=>k+(p[0]!==mine&&Math.abs(p[1]-c)<220?1:0),0); }), i=n.findIndex(v=>v>0&&v>=Math.max(...n)*0.6); return i<0?190:away[i];
}
/* A goal: the public of whoever scored gets up with their arms in the air, one half and then the other. Only the stretch that can be seen meanwhile, from the goal to where he runs */
function quiet(){ if(party) drop([...party,...party.ends||[]]); party=null; }          // everybody sits down again
function cheers(side){
  const mine=side.team===M.host; roar(mine?1:0.5,1); chant(mine?0.13:0.06); quiet(); if(!stand||M.demo) return;
  const v=look(), pens=M.phase==='pens', u=M.phase==='goal'?framing(M.to):cam, [l,r]=pens?[EDGE+LEN/2*BACK-W/2,EDGE+LEN/2*BACK+W/2]:[farSpan(v.t,v.F),farSpan(u.turn,u.lens)].reduce((a,b)=>[Math.min(a[0],b[0]),Math.max(a[1],b[1])]);
  const x0=Math.max(0,Math.round(l*S)-240), w=Math.min(stand.wide,Math.round(r*S)+240)-x0, y0=Math.max(0,Math.round((-64-stand.y0)*S)), h=Math.round((stand.front-stand.y0)*S)-y0, i=v.t>0?1:0, E=stand.ends[i], ex=Math.max(0,Math.floor((WIDEST-Math.abs(v.t)-Math.atan(W/2/v.F)-0.03)*ARC));
  const up=half=>{ const s=cells(w,h,x0,y0); stand.crowd(s,x0,x0+w,{half,away:!mine}); return s.done(); }, behind=half=>{ const s=cells(E.wide-ex,E.foot(ex),ex,0); E.sit(s,half); return s.done(); };
  const p=party=[]; p.x=x0/S; p.y=stand.y0+y0/S; p.till=clock+PARTY; p.at=clock+0.25; p.end=i; p.ex=ex; p.ends=null; p.todo=[()=>{ p[0]=up(0); },()=>{ p[1]=up(1); }]; if(!pens&&E.rows&&E.away!==mine&&ex<E.wide-300) p.todo.unshift(()=>{ p.ends=[behind(0)]; },()=>{ p.ends.push(behind(1)); });          // when the ball is already in the net, and each half in a picture of its own, so that a slow phone does not stop at the goal
}
const wholeGround=()=>stand?stand.top-52:-60;                             // where the view has to begin for the stand to fit whole, with some sky over it
const farSpan=(t,F)=>[-1,1].map(i=>EDGE+(LEN/2+DF*Math.tan(t+i*Math.atan(W/2/F)))*BACK);          // which stretch of the painting of the far side is seen when the camera is turned by t
function farSide(x0,x1,top){                             // that stretch of it, in its own units, from the row top down to the grass
  const a=Math.max(0,Math.floor(x0*S)), b=Math.min(stand.wide,Math.ceil(x1*S)), put=(g,gx,gy,l,r)=>{ const y=Math.max(0,Math.floor((top-gy)*S)), h=Math.min(g.height,Math.ceil((GRASS-gy)*S))-y, m=Math.max(l,gx), n=Math.min(r,gx+g.width)-m; if(n>0&&h>0) ctx.drawImage(g,m-gx,y,n,h,m/S,gy+y/S,n/S,h/S); };
  stand.img.forEach((g,i)=>put(g,i*STRIP,stand.y0,a,b)); if(party&&party[0]&&clock<party.till) put(party[Math.floor(clock*4.4)%2]||party[0],Math.round(party.x*S),party.y,a,b);
}
function drawSigns(put){ for(const g of stand.signs){ const m=()=>lettering(typeof g.t==='function'?{...g,t:g.t()}:g); put(g.x,()=>{ const c=m(), w=c.width/R, t=c.height/R; ctx.drawImage(c,g.x-w/2,g.y-t/2,w,t); }); } }
/* the mountains, out of focus, like whatever is far away. x: where the middle of the painting goes; k: how big; y: where the horizon is. To the sides it goes on as in a mirror */
function drawLand(x,y,k){ const w=LANDW*LANDK[0]*k, h=(GLOW-LTOP)*LANDK[1]*k, y0=y-(8-LTOP)*LANDK[1]*k; if(y0+h<TOP) return; x-=w/2; for(let n=Math.floor(-x/w);x+n*w<W;n++){ ctx.save(); ctx.translate(x+n*w+(n&1?w:0),y0); if(n&1) ctx.scale(-1,1); ctx.drawImage(land,0,0,w+0.5,h); ctx.restore(); } }
function drawFar(){                                      // before the grass, which covers their foot
  const v=look(); if(stand) drawLand(W/2-v.F*v.t,v.Y+v.F*(EYE.up-highAt(stand.hz))/DF,v.F/DF/BACK); else { ctx.fillStyle='#1b5a3c'; ctx.fillRect(0,TOP,W,VH); }          // behind the title, before the ground is painted
}
/* All there is around the pitch, as it is seen from the camera. The painting of the far side goes on in short stretches, each with its own size and slope */
function drawStand(){
  if(!stand) return; const v=look(), gap=stand.gap, reach=DF*(DE+gap)/(DF+gap)*BACK+1.5, middle=EDGE+LEN/2*BACK, [l,r]=farSpan(v.t,v.F), x0=Math.max(middle-reach,l), x1=Math.min(middle+reach,r), at=(x,z)=>pt((x-EDGE)/BACK,DF,z);          // reach: up to the corners, and a little under what is painted after them
  if(x1>x0){ const top=Math.min(...[x0,x1].map(x=>rowOf(EYE.up-(TOP-v.Y)/at(x,0)[2])))-2, mid=(Math.max(top,stand.y0)+GRASS)/2;                // mid: the row that comes out exact; a little above and below it hardly matters
    const on=(a,b,fn)=>{ const p=at(a,highAt(mid)), e=at(b,highAt(mid)), u=(e[0]-p[0])/(b-a), t=(e[1]-p[1])/(b-a), k=(p[2]+e[2])/2/BACK; ctx.save(); ctx.transform(u,t,0,k,p[0]-a*u,p[1]-a*t-mid*k); fn(); ctx.restore(); };
    for(let x=x0;x<x1;x+=18){ const b=Math.min(x1,x+18); on(x,b,()=>farSide(x,b+1.5,top)); }
    drawSigns((x,put)=>{ if(x>x0-70&&x<x1+70) on(x-9,x+9,put); }); }
  drawEnds();
}
function drawPublic(up){                                 // the same seen straight on, for a penalty: only the painting, with its row "up" at the top of the view
  if(up>GLOW-TOP-2||!stand) return; const x=q(W/2-EDGE-LEN/2*BACK), y=q(-up); drawLand(W/2,stand.hz-up,1);
  ctx.save(); ctx.translate(x,y); farSide(-x,W-x,TOP-y); drawSigns((sx,put)=>{ if(Math.abs(x+sx-W/2)<W/2+130) put(); }); ctx.restore();
}
function drawEnds(){                                     // what is behind the goals, in columns: each is a direction, so it only has to be moved and made bigger or smaller
  const v=look(), half=Math.atan(W/2/v.F)+0.01;
  for(const side of [0,1]){
    const E=stand.ends[side], dir=side?1:-1, turn=x=>dir*(WIDEST-x/ARC)-v.t, X=t=>q(W/2+v.F*Math.tan(t)), up=party&&clock<party.till&&party.end===side&&party.ends&&party.ends[Math.floor(clock*4.4)%party.ends.length];
    for(let x=0;x<E.wide;x+=64){ const n=Math.min(64,E.wide-x), t0=turn(x), t1=turn(x+n); if(Math.min(t0,t1)>half||Math.max(t0,t1)<-half) continue;
      const a=Math.min(X(t0),X(t1)), b=Math.max(X(t0),X(t1)), k=v.F/ARC/Math.cos((t0+t1)/2), y=v.Y+k*NEAREST*ARC, put=(g,gx)=>{ const y0=Math.max(0,Math.floor((TOP-y)/k)), h=Math.min(g.height,Math.ceil((H-y)/k)+1)-y0; if(h>0&&x>=gx) ctx.drawImage(g,x-gx,y0,Math.min(n,g.width-x+gx),h,0,y+y0*k,b-a,h*k); };
      ctx.save(); ctx.translate(side?b:a,0); if(side) ctx.scale(-1,1); const i=Math.floor(x/PIECE); put(E.img[i],i*PIECE); if(up) put(up,party.ex); ctx.restore(); }
  }
}
