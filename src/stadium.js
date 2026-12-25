/* ---------- 15b. STADIUMS ----------
   Draws any ground from its sheet. The sheets are in estadios/, one file for each club, and nothing in here
   knows about any of them. Whatever is built is fixed to the pitch and moves exactly with it; only the
   mountains and the sky, far away, stay almost still. A cell is half a unit, like those of the players.
   Heights are those of the view: 50 is the far touchline, and less is higher up. */
const STADIUMS={};
function estadio(sheet){ STADIUMS[sheet.club]=sheet; }
const groundOf=t=>STADIUMS[t.id]||STADIUMS['*'];         // a club without a sheet of its own plays on the plain ground
const RISE=70, SHOT=98;                                  // how far the camera goes up over the far touchline: in play, and in the opening shot
const GTOP=-86, GLOW=47;                                 // the top and the bottom of the painting
const BACK=kx(PITCH.x0-18);                              // the pace of the far side: what the pitch does there, the hoardings and the stands do too
const EDGE=86*BACK, MT=LEN/84*BACK, SPAN=LEN*BACK+EDGE*2;         // what is painted past each goal line, a metre along the touchline, and the whole width
const LANDW=400, STILL=0.05;                             // the mountains, and how little they move
const ENDW=64, ENDIN=37, ENDY=-24, ENDH=370;             // a stand behind a goal: its width, where it begins, its top and its height
const BEND=2.46;                                         // how much wider the same lane looks across the screen than into it
const ROW=8;                                             // cells from one row of people to the next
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
/* a sheet of cells to paint on */
function cells(w,h){
  const c=mk(w,h), g=c.getContext('2d'), im=g.createImageData(w,h), d=im.data;
  const set=(x,y,c,f)=>{ if(x<0||y<0||x>=w||y>=h) return; const o=(y*w+x)*4, k=f===undefined?1:f; d[o]=c[0]*k; d[o+1]=c[1]*k; d[o+2]=c[2]*k; d[o+3]=255; };
  const over=(x,y,c,a)=>{ if(x<0||y<0||x>=w||y>=h) return; const o=(y*w+x)*4; if(!d[o+3]) return; for(let i=0;i<3;i++) d[o+i]=lerp(d[o+i],c[i],a); };
  const box=(x,y,bw,bh,c,f)=>{ for(let j=0;j<bh;j++) for(let i=0;i<bw;i++) set(x+i,y+j,c,f); };
  return {w,h,set,over,box,done(){ g.putImageData(im,0,0); return c; }};
}
const line=v=>Math.round((v-GTOP)*2), column=m=>Math.round((EDGE+m*MT)*2);          // from a height of the view, and from metres along the pitch, to cells

/* --- far away: the sky, the clouds, the mountains and the sea --- */
function paintLand(P,wet){
  const w=LANDW*2, h=line(GLOW), s=cells(w,h), S=rgbs(wet?['#73879a','#b4c2ca']:['#3f93dc','#c4e4f4']), air=S[1], sea=P.mar, sill=4-(sea?sea.alto:0), low=line(sea?sill:8), foot=line(18), shore=sea?line(sill):foot;       // the mountains stand on the horizon when there is water before them
  const ranges=(P.cerros||[]).map((R,n)=>{ const seed=R.semilla||n*20+1, [lo,hi]=R.alto, wave=R.ondas||5, rough=R.rugoso===undefined?3:R.rugoso, peaks=R.cumbres||[];
    const top=Float32Array.from({length:w+36},(_,i)=>{ const x=(i-18)/2, t=x/LANDW; let v=lo+(hi-lo)*(noise(t*wave+seed,seed)*0.75+noise(t*wave*2.8+seed,seed+2)*0.25); for(const [at,tall,left,right] of peaks) v=Math.max(v,tall*Math.exp(-Math.pow(Math.abs((t*100-at)/(t*100<at?left:right)),1.45))); return sill-v-rough*(noise(x*0.05,seed+4)*0.7+noise(x*0.21,seed+5)*0.3); });
    return Object.assign({top:x=>top[x+18]},R); });
  const ridge=(n,x)=>Math.round((ranges[n].top(x)-GTOP)*2), below=(n,x)=>{ let y=shore; for(let i=n;i<ranges.length;i++) y=Math.min(y,ridge(i,x)); return y; };             // where a nearer range begins to cover what is behind
  const blues=steps(S[0],S[1],22), tint=Float32Array.from({length:101},(_,i)=>Math.pow(i/100,1.25)*22);
  for(let x=0;x<w;x++) for(let y=0,end=below(0,x);y<end;y++) s.set(x,y,blues[Math.round(tint[Math.round(clamp(y/low+grain(x,y)*0.05,0,1)*100)])]);
  const cloud=(cx,cy,k,seed)=>{                          // balls over a flat base, lit from the left
    const puffs=Array.from({length:6},(_,i)=>[cx+(i-2.5)*k*0.95+hash(i,seed)*k*0.7, cy-hash(i,seed+1)*k*0.6*(i>0&&i<5?1.5:0.4), k*(0.72+hash(i,seed+2)*0.62)*(i>0&&i<5?1:0.62)]);
    for(let y=Math.floor(cy-k*2.6);y<=cy+k*0.36;y++) for(let x=Math.floor(cx-k*4.4);x<cx+k*4.4;x++){ let v=0;
      for(const [px,py,r] of puffs){ const dx=(x-px)/r, dy=(y-py)/r; if(dx*dx+dy*dy<1) v=Math.max(v,0.67-0.35*dx-0.62*dy); }
      if(v>0) s.set(x,y,mix([176,205,226],[255,255,255],clamp(Math.round((v+grain(x,y)*0.16)*5)/5,0,1))); }
  };
  if(wet) for(let x=0;x<w;x++){ const base=line(-44+13*noise(x*0.017,61)+5*noise(x*0.07,63)); for(let y=0;y<base;y++){ const v=noise(x*0.016+y*0.004,y*0.045+5)*0.62+noise(x*0.05,y*0.12+9)*0.38+(base-y<7?-0.16:0); s.over(x,y,mix([92,108,122],[196,206,212],clamp(Math.round((v*1.5-0.25+grain(x,y)*0.12)*7)/7,0,1)),clamp((base-y)/16,0.25,0.92)); } }
  else { cloud(560,line(-61),13,5); cloud(150,line(-69),10,9); cloud(400,line(-76),8,14); cloud(700,line(-54),9,23); }
  ranges.forEach((R,n)=>{
    const tone=rgbs(R.tonos), haze=R.bruma||0;
    for(let x=0;x<w;x++){ const y0=ridge(n,x), fall=(R.top(x+17)-R.top(x-18))/17.5;
      for(let y=Math.max(0,y0),end=below(n+1,x);y<end;y++){ const t=(y-y0)/(shore-y0), u=x*0.5-fall*(y-y0)*0.42;                                           // gullies run downhill: they fan out from the peaks and meet in the valleys
        const rib=noise(u*0.11,t*2.2+n*7)-noise(u*0.11+0.34,t*2.2+n*7+0.1), fine=noise(u*0.34,t*6+n*5)-noise(u*0.34+0.4,t*6+n*5), k=t*(tone.length-1), i=Math.min(tone.length-2,Math.floor(k));
        let c=mix(tone[i],tone[i+1],k-i), f=1+(rib*0.62+fine*0.26)*(1-haze);
        if(R.siembros&&t>0.42+0.16*noise(x*0.03,77)){ const a=Math.floor((x+y*1.7)/17), b=Math.floor((y-x*0.12)/6), p=hash(a,b); if(p<0.62){ c=hex2rgb(['#86b45a','#a3c26a','#6fa352','#c2c07a','#5b9650'][Math.floor(p*8)]); f=(Math.floor(y-x*0.12)%6)?0.96+rib*0.3:0.84; } }
        f=1+Math.round((f-1)*9+grain(x,y)*0.9)/9; s.set(x,y,mix([c[0]*f,c[1]*f,c[2]*f],air,clamp(haze+(wet?0.34:0)+Math.max(0,t-0.6)*0.3,0,0.85))); } }
    if(R.antenas&&!wet) for(const [d,k] of [[-4,5],[0,8],[7,6]]){ const x=clamp(Math.round(R.antenas/100*w)+d,0,w-1), y=ridge(n,x); for(let j=0;j<k;j++) s.set(x,y-j,[150,120,120]); }
  });
  if(sea){ const [far,near]=rgbs(wet?['#9db0b6','#4f7480']:['#b4e0e6','#1f84a6']), deep=foot-shore;                 // light at the horizon, dashes of wind and boats
    for(let y=shore;y<foot;y++){ const t=(y-shore)/deep, c=mix(far,near,Math.pow(t,0.55)); for(let x=0;x<w;x++){ const v=noise(x*(0.1-0.055*t)+y*7.7,y*0.37+2)+grain(x,y)*0.12; s.set(x,y,c,v>0.74?1.16:v<0.27?0.9:1); } }
    for(let i=0,n=sea.barcos||0;i<n;i++){ const t=0.1+0.42*hash(i,71); boat(s,Math.round((i+0.2+0.6*hash(i,72))*w/n),Math.round(shore+t*deep),0.8+t*1.6,i+3,wet?0.8:1); } }
  for(let i=0;i<(P.neblina?(wet?9:5):0);i++){ const y0=line(wet?-44+i*5:-27+i*4.6), x0=-60+i*(wet?80:160)+hash(i,90)*50, len=170+hash(i,91)*150;       // banks of mist
    for(let y=-5;y<=5;y++) for(let x=0;x<len;x++){ const e=Math.min(1,Math.min(x,len-x)/60)*(1-Math.abs(y+2.5*noise(x*0.05,i*9))/7); if(e*0.8+grain(x,y+8)*0.5>0.3) s.over(Math.round(x0+x),y0+y,[236,244,248],wet?0.75:0.5); } }
  s.box(0,foot,w,h-foot,hex2rgb(P.suelo||SOIL),wet?0.8:1);
  return s.done();
}

function boat(s,x,y,k,seed,f){                           // a small fishing boat; x: its bow, y: the water line
  const hull=one(rgbs(['#f3f5f7','#2e6fb3','#d8452f','#f0b93a','#1f8f7a']),hash(seed,1)), L=Math.round(20*k), D=Math.round(4*k), m=Math.round(L*0.4), T=Math.round(13*k), b=Math.round(6*k);
  s.box(x+2,y,L-3,2,[24,70,88],0.9*f); for(let j=0;j<D;j++) for(let i=j;i<L-j/2;i++) s.set(x+i,y-D+j,hull,(j?0.84:1.12)*f);
  s.box(x+m+2,y-D-b,b,b,[242,243,238],f); s.box(x+m+3,y-D-b+1,b-2,2,[58,84,104],f); for(let j=0;j<T;j++){ s.set(x+m,y-D-j,[92,80,68],f); s.set(x+m-Math.round(j*0.55),y-D-T+j,[110,100,90],f); }
}

/* --- trees, crops, houses, buildings and a church: they stand on the ground, so they are painted with the stands --- */
const LEAF={copa:['#79b85a','#3a7440','#5a4432'], cipres:['#4f8f57','#24523a','#5a4432'], palma:['#74bf5c','#33783c','#a58c66']};
function tree(s,kind,x,y,k,seed,f){                      // x,y: the foot, k: its height in cells
  const [l,d,t]=rgbs(LEAF[kind]), greens=steps(d,l,4), leaf=(X,Y,v)=>s.set(X,Y,greens[clamp(Math.round((v+grain(X,Y)*0.35)*4),0,4)],f);
  if(kind==='cipres'){ s.box(x-1,y-5,3,5,t,f); for(let j=0;j<k-4;j++){ const r=k*0.13*Math.pow(j/(k-4),0.62)*(1+0.22*(noise(j*0.32,seed)-0.5)); for(let i=-Math.ceil(r);i<=r;i++) leaf(x+i,y-k+j,0.55-i/(r||1)*0.5+(noise(i*0.5+seed,j*0.3)-0.5)*0.7); } return; }
  if(kind==='palma'){ const lean=(hash(seed,1)-0.5)*k*0.24, cx=x+lean, cy=y-k; for(let j=0;j<=k;j++){ const p=j/k, X=Math.round(x+lean*p*p); s.set(X,y-j,t,(j%4?1:0.78)*f); s.set(X+1,y-j,t,0.7*f); if(p<0.5) s.set(X-1,y-j,t,0.95*f); }
    for(let b=0;b<11;b++){ const a=-0.25+b/10*(Math.PI+0.5), len=k*(0.36+0.1*hash(seed,b+3)); for(let i=0;i<len;i++){ const p=i/len, X=cx+Math.cos(a)*i, Y=cy-Math.sin(a)*i*0.62+p*p*len*0.55, n=Math.round(3.4*Math.sin(Math.min(1,p*1.5+0.12)*Math.PI*0.62)*(1-p*0.55)); for(let j=0;j<=n;j++) leaf(Math.round(X),Math.round(Y)+j,0.95-j*0.24-p*0.25); } } return; }
  s.box(x-1,y-Math.round(k*0.4),3,Math.round(k*0.4),t,f);
  const B=[]; for(let i=0;i<7;i++) B.push(x+(hash(i,seed)-0.5)*k*0.62, y-k*(0.52+0.3*hash(i,seed+1)), k*(0.17+0.09*hash(i,seed+2)));          // balls of leaves
  for(let Y=Math.floor(y-k*1.08);Y<y-k*0.2;Y++) for(let X=Math.floor(x-k*0.6);X<=x+k*0.6;X++){ let v=-1, rim=0; for(let b=0;b<21;b+=3){ const dx=(X-B[b])/B[b+2], dy=(Y-B[b+1])/B[b+2], d=dx*dx+dy*dy; if(d<1.3&&d<(rim=rim||0.7+0.6*noise(X*0.5,Y*0.5))) v=Math.max(v,0.55-0.32*dx-0.42*dy); } if(v>-1) leaf(X,Y,v+(noise(X*0.45,Y*0.45+seed)-0.5)*0.5); }
}
function house(s,x,y,w,h,seed,f){                        // x,y: the bottom left corner
  const wall=one(rgbs(['#e9e2d0','#dcc9a4','#c9dbe2','#e6cfc0','#cfe0c0']),hash(seed,1)), roof=one(rgbs(['#a4483a','#9aa5ad','#b5583f','#86979f']),hash(seed,2)), top=9+Math.floor(hash(seed,3)*4), glass=[70,92,110], trim=[250,248,240];
  for(let j=0;j<h;j++) for(let i=0;i<w;i++) s.set(x+i,y-1-j,wall,(j>h-4?0.74:i>w-w*0.24?0.82:0.98)*f);
  for(let i=7;i<w-10;i+=17){ const door=hash(seed,i)<0.25; s.box(x+i-1,y-h+7,10,door?h-7:11,trim,0.94*f); s.box(x+i,y-h+8,8,door?h-8:9,door?[110,74,52]:glass,f); if(!door){ s.box(x+i,y-h+8,3,9,glass,1.35*f); s.box(x+i+4,y-h+8,1,9,trim,0.9*f); } }
  for(let j=0;j<top;j++) for(let i=j-5;i<w+5-j;i++) s.set(x+i,y-h-1-j,roof,((i+500)%5?1.06:0.84)*(1-0.02*j)*f); s.box(x-5,y-h-1,w+10,1,roof,0.6*f);
}

function building(s,x,y,w,h,seed,f){                     // flats and offices, a storey every twelve cells
  const wall=one(rgbs(['#e6e1d6','#cdd5db','#d8c3a6','#b7c5d1','#e2cfc4','#c9a58c']),hash(seed,1)), side=w-Math.round(w*0.24);
  for(let j=0;j<h;j++) for(let i=0;i<w;i++) s.set(x+i,y-1-j,wall,(i<side?0.98:0.74)*(j%12?1:0.84)*(j>h-3?1.06:1)*f);
  for(let j=3;j<h-8;j+=12) for(let i=4;i<w-7;i+=9) if(i>=side||i+6<side){ const v=hash(seed+i,j); s.box(x+i,y-j-7,6,7,v<0.1?[238,226,180]:[96,130,156],(v<0.5?0.74:1)*(i<side?1:0.78)*f); }
  const t=x+6+Math.floor(hash(seed,3)*(w-24)); if(hash(seed,4)<0.7){ s.box(t,y-h-8,8,8,[38,40,46],1.1*f); s.box(t+6,y-h-8,2,8,[38,40,46],0.7*f); } else for(let j=0;j<14;j++) s.set(t,y-h-1-j,[150,120,120],f);          // a water tank or an aerial
}
function church(s,x,y,f){                                // of a small town: x: its middle, y: its foot
  const wall=[246,240,224], roof=[172,72,54], trim=[212,170,92], dark=[58,46,44], blue=[92,132,166], arch=(cx,top,r,h,c)=>{ for(let j=0;j<h;j++) for(let i=-r;i<=r;i++) if(j>=r||Math.hypot(i,r-j)<=r+0.3) s.set(cx+i,top+j,c,f); };
  for(let j=0;j<56;j++){ const half=j<36?36:36-(j-36)*1.8; for(let i=-Math.floor(half);i<=half;i++) s.set(x+i,y-1-j,j>=36&&half-Math.abs(i)<3?roof:wall,(i>12?0.86:0.98)*f); }
  for(let j=0;j<84;j++) for(let i=-12;i<=12;i++) s.set(x+i,y-1-j,j===38||j===60||j===83?trim:wall,(i>6?0.84:i<-10?0.92:1.02)*f);
  for(let j=0;j<24;j++) for(let i=-Math.round(13-j*0.55);i<=13-j*0.55;i++) s.set(x+i,y-85-j,roof,(i>2?0.76:1.02)*(j%4?1:0.9)*f); s.box(x,y-120,2,12,trim,1.1*f); s.box(x-3,y-117,8,2,trim,1.1*f);
  arch(x,y-22,6,22,dark); s.box(x,y-20,1,20,trim,0.8*f); for(const d of [-25,25]) arch(x+d,y-26,4,16,blue); arch(x,y-54,4,12,blue); for(const d of [-5,5]) arch(x+d,y-80,3,16,dark);
}
const CROP={cafe:[19,16,'#5d9a4c','#1f5a34'], pina:[13,16,'#93b98c','#3f7256'], cana:[8,34,'#b5cf6a','#5c8a38']};             // the gap between plants, their height and their two greens
function plant(s,kind,x,y,k,seed,f){                     // x, y: the foot, k: its size
  const [,,L,D]=CROP[kind], greens=steps(hex2rgb(D),hex2rgb(L),8), put=(X,Y,v)=>s.set(Math.round(X),Math.round(Y),greens[clamp(Math.round(v*8),0,8)],f);
  if(kind==='cafe'){ const r=8.5*k; for(let Y=Math.floor(y-r*1.8);Y<=y;Y++) for(let X=Math.floor(x-r*1.1);X<=x+r*1.1;X++){ const dx=(X-x)/r, dy=(Y-y+r*0.85)/(r*0.9), n=noise(X*0.45,Y*0.45+seed); if(dx*dx+dy*dy<0.75+0.5*n){ if(hash(X,Y+seed)<0.05) s.set(X,Y,[214,44,40],f); else put(X,Y,Math.round((0.42-0.3*dx-0.42*dy+(n-0.5)*0.9)*4)/4); } } return; }        // a bush with its red cherries
  if(kind==='pina'){ for(let b=0;b<11;b++){ const a=0.12+b/10*2.9, n=(8+3*hash(seed,b))*k; for(let i=0;i<n;i++){ const p=i/n; put(x+Math.cos(a)*i,y-Math.sin(a)*i*0.85+p*p*2.5,0.15+p*0.9); if(p<0.6) put(x+Math.cos(a)*i+1,y-Math.sin(a)*i*0.85+p*p*2.5,p*0.7); } }
    if(hash(seed,3)<0.42){ const c=y-9*k, r=3.1*k; for(let Y=-Math.ceil(r*1.4);Y<=r*1.4;Y++) for(let X=-Math.ceil(r);X<=r;X++) if(X*X/r/r+Y*Y/r/r/2<1) s.set(Math.round(x+X),Math.round(c+Y),(X+Y)%3?[232,164,52]:[186,112,36],(1-X/r*0.18)*f); for(let i=-2;i<=2;i++) for(let j=0;j<5*k-Math.abs(i);j++) put(x+i*(1+j*0.2),c-r*1.4-j,0.5); } return; }
  for(let b=0;b<3;b++){ const h=(24+12*hash(seed,b))*k, at=x+(b-1)*3*k, lean=(hash(seed,b+4)-0.5)*7*k; for(let j=0;j<h;j++){ const p=j/h; put(at+lean*p*p,y-j,0.3+p*0.5+(j%6?0:0.3)); }                          // canes, with leaves that arch over and a pale plume
    for(let g=0;g<4;g++){ const from=h*(0.4+g*0.18), side=g%2?1:-1, n=9*k; for(let i=0;i<n;i++){ const p=i/n; put(at+lean*0.4+side*i,y-from-Math.sin(p*2.5)*4*k+p*3*k,0.9-p*0.5); } } if(hash(seed,b+8)<0.2) for(let j=0;j<8*k;j++) s.set(Math.round(at+lean+(hash(j,seed)-0.5)*3),Math.round(y-h-j),[236,224,206],f); }
}

/* --- the public, facing the pitch and from the side: h hair, s skin, d skin in shade, c shirt, a sleeve, k cap, w scarf --- */
const FRONT=['...hhhh... ...hssh... ...dssd... ...ssss... ....dd.... ..cccccc.. .cccccccc. cccccccccc cccccccccc acccccccca sccccccccs cccccccccc',
  '...hhhh... ..hhsshh.. ..hdssdh.. ..hssssh.. ..hhddhh.. ..hcccch.. .cccccccc. cccccccccc cccccccccc acccccccca sccccccccs cccccccccc',
  '...kkkk... ...kkkkk.. ...dssd... ...ssss... ....dd.... ..cccccc.. .cccccccc. cccccccccc cccccccccc acccccccca sccccccccs cccccccccc',
  '.s......s. .s.hhhh.s. .a.hssh.a. .c.dssd.c. .c.ssss.c. .cc.dd.cc. ..cccccc.. ..cccccc.. ..cccccc.. ..cccccc.. .cccccccc. .cccccccc.',
  'wwwwwwwwww swwwwwwwws a..hhhh..a c..hssh..c c..dssd..c cc.ssss.cc .cc.dd.cc. ..cccccc.. ..cccccc.. ..cccccc.. .cccccccc. .cccccccc.',
  '........s. ...hhhh.s. ...hssh.a. ...dssd.c. ...ssss.c. ....dd.cc. ..ccccccc. .ccccccc.. cccccccc.. accccccc.. sccccccc.. cccccccc..'].map(f=>f.split(' '));
const PROFILE=['..hhhh... ..hhsss.. ..hhdss.. ...ssss.. ...dd.... ..cccc... .cccccc.. .ccccccc. .cccccaa. .ccccccss .cccccc.. .ccccccc.',
  '..kkkk... ..kkkkkk. ..hhdss.. ...ssss.. ...dd.... ..cccc... .cccccc.. .ccccccc. .cccccaa. .ccccccss .cccccc.. .ccccccc.',
  '.......s. ..hhhh.s. ..hhsssa. ..hhdssc. ...sssc.. ...ddcc.. ..ccccc.. .ccccc... .ccccc... .ccccc... .cccccc.. .ccccccc.'].map(f=>f.split(' '));
function publicOf(club,foe){                             // what people wear: mostly the shirt of the club, with its pattern
  const a=club.kit, A=hex2rgb(a.shirt), B=hex2rgb(a.alt), plain=rgbs(['#ece7db','#3c4a6e','#b9a07e','#6b7480',a.alt,a.shirt]), P=a.pattern;
  const skins=rgbs(SKINS), hairs=rgbs(HAIR), worn=(i,j)=>P==='stripes'?((i>>1)&1?B:A):P==='hoops'?((j>>1)&1?B:A):P==='sash'?(Math.abs(i-(j-5)*1.3)<1.3?B:A):A;
  return (s,art,x,y,L,id,flip,cut)=>{ const fan=hash(id,2)<(foe?0.8:0.66), own=one(plain,hash(id,3)), skin=one(skins,hash(id,4)), hair=one(hairs,hash(id,5));
    art.forEach((r,j)=>{ if(y+j>=cut) return; for(let i=0;i<r.length;i++){ const k=r[i]; if(k==='.') continue; const c=k==='h'?hair:k==='s'||k==='d'?skin:k==='k'?A:k==='w'?((i>>1)&1?B:A):fan?worn(i,j):own; s.set(flip?x+r.length-1-i:x+i,y+j,c,L*(k==='d'?0.7:k==='a'?0.82:1)*(1.1-i*0.022)*(j>8?0.84:1)); } }); };
}

/* --- what there is around the stands. hidden: whether something from x0 to x1, and up to y, is wholly behind one of them --- */
function paintAround(s,P,low,hidden,day){
  const w=s.w, earth=hex2rgb(P.suelo||SOIL), dirt=P.suelo?0.4:1, own=(P.semilla||0)*1000, wood=P.arboles||[], nave=P.iglesia===undefined?-1e4:column(P.iglesia), clear=(x0,x1)=>x1<nave-42||x0>nave+42;
  for(let x=0;x<w;x++) if(!hidden(x,x,line(8))) for(let y=line(8);y<low;y++) s.set(x,y,earth,(0.92+(0.4*noise(x*0.12,y*0.2)-0.2)*dirt)*day);
  for(let x=0;x<w;x++) for(let j=line(8)-Math.round(noise(x*0.05,3)*9+noise(x*0.21,5)*5);j<line(8);j++) s.set(x,j,earth,(0.98+(0.36*noise(x*0.3,j*0.35)-0.18)*dirt)*day);
  const grow=(y,gap,seed,k0)=>{ if(wood.length) for(let i=0,x=-10;x<w+10;i++){ const kind=one(wood,hash(i,seed)), k=(kind==='cipres'?64:kind==='palma'?62:46)*(k0+hash(i,seed+1)*0.5), foot=y+Math.floor(hash(i,seed+2)*8); if(!hidden(x-k*0.6,x+k*0.6,foot-k*1.1)&&clear(x-k*0.3,x+k*0.3)) tree(s,kind,Math.round(x),foot,Math.round(k),seed+i*7,day); x+=gap*(0.5+hash(i,seed+3)); } };
  const street=(y,seed)=>{ if(P.casas) for(let i=0,x=-30;x<w;i++){ const bw=52+Math.floor(hash(i,seed)*44), foot=y+Math.floor(hash(i,seed+2)*8); if(hash(i,seed+1)<P.casas&&!hidden(x-5,x+bw+5,foot-44)&&clear(x,x+bw)) house(s,x,foot,bw,24+Math.floor(hash(i,seed+3)*8),seed+i*5,day); x+=bw+9+Math.floor(hash(i,seed+4)*26); } };
  grow(line(9),74,own+111,0.8);
  if(P.edificios) for(let i=0,x=-20;x<w;i++){ const bw=48+Math.floor(hash(i,own+401)*46), bh=(3+Math.floor(hash(i,own+402)*4))*12+5; if(hash(i,own+403)<P.edificios&&!hidden(x,x+bw,line(13)-bh)&&clear(x,x+bw)) building(s,x,line(13),bw,bh,own+400+i*3,day); x+=bw+5+Math.floor(hash(i,own+404)*46); }
  street(line(12),own+200); grow(line(17),96,own+121,0.7);
  if(P.cultivo){ const [gap,tall]=CROP[P.cultivo], y0=line(16), y1=line(33); for(let y=y0,i=0;y<y1;i++){ const k=0.6+0.5*(y-y0)/(y1-y0); for(let x=(i%2)*gap*k/2,n=0;x<w;n++){ if(!hidden(x-gap,x+gap,y-tall*k)&&clear(x-4,x+4)) plant(s,P.cultivo,Math.round(x),y,k,i*400+n,day); x+=gap*k*(0.92+0.16*hash(n,i)); } y+=Math.round(8*k+1); } }
  street(line(31),own+300); if(nave>0) church(s,nave,line(32),day); grow(line(40),104,own+131,0.75);
}

const LETTER={A:'69F99',B:'E9E9E',C:'78887',D:'E999E',E:'F8E8F',F:'F8E88',G:'78B97',H:'99F99',I:'E444E',J:'1119E',K:'9ACA9',L:'8888F',M:'9FF99',N:'9DB99',O:'69996',P:'E9E88',Q:'699A5',R:'E9EA9',S:'7861E',T:'E4444',U:'99996',V:'99966',W:'99FF9',X:'99699',Y:'99716',Z:'F124F'};
function spell(t,mid,rows){                              // a word written with the seats, five rows high and four seats for each letter: 2 in a letter, 1 around it, 0 far from it
  const n=t.length*5-1, from=Math.round(mid-n*4), up=Math.max(0,(rows-5)>>1), at=Array.from({length:5},(_,j)=>Array.from({length:n+2},(_,k)=>1+(k&&k<=n&&(k-1)%5<4?parseInt((LETTER[t[Math.floor((k-1)/5)]]||'00000')[4-j],16)>>(3-(k-1)%5)&1:0)));
  return (x,r)=>(at[r-up]||[])[Math.floor((x-from)/8)+1]||0;
}

/* --- everything that is built along the far touchline --- */
function paintStand(G,host,guest,wet){
  const w=Math.ceil(SPAN*2), s=cells(w,line(GLOW)), h=s.h, day=wet?0.8:1, C=G.colores||{}, full=G.lleno||0.85;
  const main=hex2rgb(C.muro||host.kit.shirt), second=hex2rgb(host.kit.alt), tones=rgbs([].concat(C.grada||CONCRETE)), GREY=tones[1]?hex2rgb(CONCRETE):tones[0], RAIL=hex2rgb('#f2c14e'), STEEL=hex2rgb('#d5dde2'), ZINC=hex2rgb(C.techo||'#d5dde2'), DARK=hex2rgb('#101a2b');
  const ours=publicOf(host), theirs=publicOf(guest,true), P=G.paisaje||{}, signs=[], people=[];
  const low=line(37.4-(G.franja||0)*7), wall=low-11;                                                     // the foot and the top of the wall in front of the public
  const tall=T=>T.pisos.reduce((a,b,i)=>a+(b==='palcos'?15:b*ROW+(i?8:0)),T.techo?38:15), roofs=(G.gradas||[]).map(T=>[column(T.desde),column(T.hasta),wall-tall(T)]), hidden=(x0,x1,y)=>roofs.some(([a,b,t])=>x0>=a&&x1<=b&&y>=t);
  paintAround(s,P,low,hidden,day);
  const lawn=rgbs(turf()); for(let y=low;y<h;y++) for(let x=0;x<w;x++) s.set(x,y,lawn[Math.floor((x/2/BACK-86)/62)&1],y<low+3?0.7:0.97);
  if(G.pista){ const tone=hex2rgb(G.pista), front=line(37.4), a=column(0)-ENDIN*BACK*2, b=column(84)+ENDIN*BACK*2, deep=front-low-2, lane=deep/6; for(let y=low;y<front;y++) for(let x=0;x<w;x++){ const d=Math.hypot(Math.max(0,a-x,x-b)/BEND,front-y); if(d<=deep) s.set(x,y,Math.floor(d/lane)!==Math.floor((d+1)/lane)?[240,236,226]:tone,(0.94+0.1*noise(x*0.3,y*0.6))*day); } }          // it turns behind the goals, where drawEnds takes over
  s.box(0,wall,w,11,main,0.98*day); s.box(0,wall,w,1,RAIL,day); s.box(0,low-2,w,2,main,0.72*day);

  /* a block of terrace: rows of concrete, stairs with their yellow rails, and the public */
  const terrace=(x0,x1,foot,rows,every,from,roof,seed,foe,word)=>{
    const lit=r=>(roof?(r<1?0.95:r<2?0.84:0.7-0.018*r):1)*day, stair=x=>{ const k=((x-x0-(every>>1))%every+every)%every; return k<11?k:-1; }, block=x=>tones[(Math.floor((x-x0-(every>>1))/every)+1)%tones.length];
    for(let y=foot-rows*ROW;y<foot;y++){ const k=foot-1-y, r=(k/ROW)|0, e=k%ROW; for(let x=x0;x<x1;x++){ const p=stair(x); const at=word&&p<0?word(x,r):0; if(at>1) s.set(x,y,[244,245,242],(e?1:0.8)*lit(r+from)); else if(word&&p<0&&e>0&&e<7&&(x-x0)%8>0) s.set(x,y,block(x),(e===6?1.12:e<3?0.8:0.96)*lit(r+from)); else s.set(x,y,p===0||p===10?RAIL:word?GREY:p<0?block(x):GREY,(p===0||p===10?(e<4?1:0.82):p>0?((k%4)>2?1.24:0.92):e===ROW-1?1.16:e<2?0.64:0.86)*lit(r+from)); } }
    for(let r=rows-1;r>=0;r--) for(let x=x0+(r%2)*5-2,n=0;x<x1-9;n++){ const id=seed*131+r*57+n, t=hash(id,1)/full, y=foot-r*ROW-12+Math.round(hash(id,6)*1.4);
      if(t<1&&stair(x+1)<0&&stair(x+8)<0&&x>=x0&&!(word&&[1,5,8].some(i=>word(x+i,r)))){ const away=!!foe&&x>foe[0]&&x<foe[1], one=[x,y,lit(r+from),id,hash(id,7)<0.5]; people.push([away,...one]);
        (away?theirs:ours)(s,FRONT[t<0.42?0:t<0.6?1:t<0.7?2:t<0.84?3:t<0.92?4:5],...one,foot-r*ROW+(r?3:0)); }
      x+=10+Math.round(hash(id,8)*1.6); }
  };
  const ink=C.letras||(lumOf(C.muro||host.kit.shirt)>150?'#12203c':'#ffffff'), write=(t,x,y,size)=>signs.push({t,size,ink,x:x/2,y:y/2+GTOP});

  (G.gradas||[]).forEach((T,n)=>{
    const X0=column(T.desde), X1=column(T.hasta), len=X1-X0, gaps=T.entradas||0, every=Math.round((T.escaleras||7)*MT*2), foe=T.visita&&T.visita.map(column); let y=wall, from=0, suites=0, band;
    T.pisos.forEach((rows,i)=>{
      if(rows==='palcos'){ s.box(X0,y-14,len,14,DARK,1); const [a,b]=(T.palcos||[T.desde,T.hasta]).map(column); for(let x=a;x<b;x++){ const k=(x-a)%30; if(k<2) s.box(x,y-13,1,12,STEEL,0.8*day); else for(let j=0;j<12;j++) s.set(x,y-13+j,(k+j)%17<2&&j<9?[104,150,186]:[40,64,94]); }
        for(let x=a+8;x<b-8;x+=(x-a)%30===8?11:19) if(hash(x,5+suites)<0.75){ s.box(x+1,y-10,4,2,[52,38,30],1); s.box(x+1,y-8,4,3,[206,160,124],0.8); s.box(x-1,y-5,8,4,hash(x,6+suites)<0.5?main:second,0.72); }
        s.box(X0,y-15,len,1,STEEL,0.75*day); y-=15; from+=1; suites+=7; return; }
      if(i){ s.box(X0,y-8,len,8,GREY,0.5*day); s.box(X0,y-8,len,1,GREY,day); s.box(X0,y-1,len,1,GREY,0.34*day); for(let x=X0;x<X1;x++){ s.set(x,y-12,RAIL,0.9*day); if((x-X0)%9===0) s.box(x,y-11,1,3,RAIL,0.8*day); } y-=8; from+=1; }
      for(let k=0;k<=gaps;k++) terrace(X0+Math.round(len*k/(gaps+1))+(k?13:0),X0+Math.round(len*(k+1)/(gaps+1))-(k<gaps?13:0),y,rows,every,from,T.techo,n*40+i*9+k+3,foe,T.butacas&&!i?spell(T.butacas,X0+len/2,rows):null);
      for(let k=1;k<=gaps;k++){ const p=X0+Math.round(len*k/(gaps+1))-13, H=rows*ROW; s.box(p,y-H,26,H,DARK,1); for(let j=0;j<H;j++) s.box(p+3,y-1-j,20,1,GREY,(j%4?0.4:0.66)*(1-j/(H*1.4))*day); s.box(p,y-H,2,H,GREY,1.1*day); s.box(p+24,y-H,2,H,GREY,0.6*day); }          // a way in
      y-=rows*ROW; from+=rows;
    });
    if(T.techo){
      s.box(X0,y-13,len,13,DARK,0.9); for(let x=X0;x<X1;x++){ const k=(x-X0)%26, z=k<13?k:25-k; s.set(x,y-1-(z*0.85|0),STEEL,0.5*day); s.set(x,y-13,STEEL,0.5*day); s.set(x,y-1,STEEL,0.42*day); } y-=13;
      const foot=wall-T.pisos[0]*ROW; for(let x=X0+(every>>1)+40;x<X1-10;x+=every){ s.box(x,y,2,foot-y,STEEL,0.88*day); s.box(x+2,y,2,foot-y,STEEL,0.55*day); }
      const a=X0-14, L=len+28; s.box(a,y-17,L,17,main,0.98*day); s.box(a,y-17,L,1,[255,255,255],0.95*day); s.box(a,y-2,L,2,main,0.6*day); band=y-8; y-=17;
      for(let j=0;j<8;j++) for(let x=a+j;x<a+L-j;x++) s.set(x,y-1-j,ZINC,((x-X0)%9===0?0.8:1.02-j*0.02)*day);
      if(T.techo==='solar') for(let x=X0+8;x<X1-46;x+=52) for(let j=1;j<7;j++) for(let i=0;i<44;i++) s.set(x+i-j,y-1-j,i%11===0||j===4?[120,150,196]:[30,52,104],day);          // its solar panels
    } else { s.box(X0,y-14,len,14,main,0.95*day); s.box(X0,y-15,len,1,STEEL,day); s.box(X0,y-2,len,2,main,0.6*day); band=y-7; y-=15; }
    for(let j=y+(T.techo?17:0);j<low;j++){ s.box(X0-5,j,5,1,GREY,0.98*day); s.box(X1,j,5,1,GREY,0.7*day); }                            // its side walls
    const named=t=>t.replace('{CLUB}',host.short.toUpperCase()), names=(T.letreros||[]).map(named), many=(m)=>Math.max(1,Math.round((T.hasta-T.desde)/m)); if(names.length) for(let k=0,m=many(14);k<m;k++) write(names[k%names.length],X0+len*(k+0.5)/m,band,T.techo?6.6:5.4);
    if(T.muro) for(let k=0,m=many(18);k<m;k++) write(named(T.muro),X0+len*(k+0.5)/m,wall+6,4.4);
    for(let i=0,m=many(6);i<m;i++){ const x=X0+Math.round(len*(i+0.2+hash(i,121+n)*0.6)/m); if(T.butacas&&Math.abs(x+10-X0-len/2)<T.butacas.length*20+16) continue; const y1=wall-4-Math.floor(hash(i,122)*Math.max(4,T.pisos[0]*ROW-34)), away=foe&&x>foe[0]&&x<foe[1], [A,B]=away?rgbs([guest.kit.shirt,guest.kit.alt]):[main,second], c=i%3?A:B, d=i%3?B:A; s.box(x,y1-26,1,26,[70,60,50],1); for(let k=1;k<20;k++) for(let j=0;j<13;j++) s.set(x+k,y1-26+j+Math.round(Math.sin(k*0.4+i)*1.4),j<4||j>8?c:d,(0.92+0.14*Math.cos(k*0.4+i))*day); }        // flags
  });
  for(const m of G.torres||[]){ const x=column(m), top=line(-58); for(let j=top+20;j<low;j++){ s.box(x-2,j,2,1,STEEL,0.98*day); s.set(x,j,STEEL,0.8*day); s.box(x+1,j,2,1,STEEL,0.55*day); }
    s.box(x-20,top,41,22,DARK,1); for(let j=0;j<4;j++) for(let i=0;i<5;i++){ s.box(x-18+i*8,top+2+j*5,6,3,[255,250,226]); s.box(x-13+i*8,top+3+j*5,1,2,[214,206,170]); } }
  if(G.pantalla!==undefined){ const x=column(G.pantalla), y=line(-32); for(const d of [-34,31]) for(let j=y;j<low;j++) s.box(x+d,j,4,1,STEEL,(j%9?0.62:0.9)*day);                    // the big screen, with the score of the match
    s.box(x-52,y,104,54,DARK,1); s.box(x-49,y+3,98,48,[14,30,66],1); s.box(x-49,y+3,49,11,main,1); s.box(x,y+3,49,11,second,1); for(let j=y+3;j<y+51;j+=2) for(let i=-49;i<49;i++) s.over(x+i,j,[0,0,0],0.16);
    const say=(t,size,dy)=>signs.push({t,size,ink:'#ffe27a',x:x/2,y:(y+dy)/2+GTOP}); say(()=>M.score.join(' - '),12.5,28); say(()=>M.home.team.id+'  '+M.away.team.id,6,44); }
  return {img:s.done(), signs, people, ours, theirs, ends:[0,1].map(side=>paintEnd((G.cabeceras||[])[side]||{},side,host,guest,G,day))};
}

/* --- what is behind a goal, painted as at the left end: its columns run along the goal line, and drawEnds gives them the slant of the pitch --- */
function paintEnd(E,side,host,guest,G,day){
  const w=ENDW*2, h=ENDH*2, s=cells(w,h), y0=Math.round((TOPY-5.4-ENDY)*2), C=G.colores||{}, tones=rgbs([].concat(C.grada||CONCRETE)), main=hex2rgb(C.muro||host.kit.shirt), RAIL=hex2rgb('#f2c14e'), rows=E.filas||0, deep=14, rise=7, people=publicOf(E.visita?guest:host,E.visita), full=G.lleno||0.85, P=G.paisaje||{}, wood=P.arboles, track=G.pista?Math.round(((G.franja||0)*14-2)*BEND):0, edge=w-track, clay=hex2rgb(G.pista||SOIL);        // track: the cells it takes, between the goal and everything else
  const earth=hex2rgb(P.suelo||SOIL); for(let y=y0;y<h;y++) for(let x=0;x<w-6;x++) s.set(x,y,earth,(0.66+0.4*noise(x*0.12,y*0.12))*day);
  for(let y=y0-10;y<h;y++){ s.box(edge-6,y,4,1,main,(y>y0?0.98:0.8)*day); s.set(edge-2,y,RAIL,day); s.set(edge-1,y,[20,50,30],0.7); }                     // the wall, seen from above
  if(track) for(let y=y0-1;y<h;y++) for(let x=edge;x<w;x++){ const d=w-1-x, lane=track/6; s.set(x,y,Math.floor(d/lane)!==Math.floor((d+1)/lane)?[240,236,226]:clay,(0.94+0.1*noise(x*0.3,y*0.3))*day); }
  for(let r=0;r<rows;r++){ const x1=edge-8-r*deep; for(let y=y0-10-r*rise;y<h;y++) for(let i=0;i<deep;i++) s.set(x1-1-i,y,tones[Math.max(0,Math.floor((y-y0)/150))%tones.length],(i<1?1.14:i>deep-3?0.6:0.88)*day); }
  if(rows) s.box(edge-13-rows*deep,y0-16-rows*rise,5,h,main,0.8*day);
  const items=[], sat=[]; for(let r=0;r<rows;r++) for(let y=y0+4+(r%2)*4,n=0;y<h+60;n++){ const id=r*311+n+side*77, t=hash(id,1)/full; if(t<1&&(y-y0)%150>13) items.push([y,r,id,t]); y+=9+Math.round(hash(id,8)*2); }
  if(!rows&&P.cultivo) for(let x=edge-16,i=0;x>-10;x-=CROP[P.cultivo][0]+5,i++) for(let y=y0+4+CROP[P.cultivo][1]+(i%2)*5;y<h+40;y+=CROP[P.cultivo][0]*0.8) items.push([y,-2,i*900+Math.round(y),x]);
  else if(!rows&&wood) for(let i=0,y=y0+10;y<h+90;i++){ items.push([y,-1,i]); y+=22+Math.floor(hash(i,31+side)*30); }
  items.sort((a,b)=>a[0]-b[0]);
  for(const [y,r,id,t] of items) if(r===-2) plant(s,P.cultivo,t,Math.round(y),1.1,id,day); else if(r<0) tree(s,one(wood,hash(id,33)),12+Math.floor(hash(id,34+side)*(edge-52)),y,Math.round(40+hash(id,35)*22),id*7+side,day); else { const one=[edge-8-r*deep-11,y-22-r*rise,day*(1-0.02*r),id]; sat.push(one); people(s,PROFILE[t<0.55?0:t<0.72?1:2],...one,false,1e9); }
  return {img:s.done(), people:sat, dress:people, away:!!E.visita};
}

const LETTERS=new Map();                                 // lettering at full resolution, made the first time it is seen
function lettering({t,size,ink}){
  const k=t+size+ink; let g=LETTERS.get(k); if(g) return g;
  const f='700 '+size*R+'px Compas,sans-serif', m=(g=mk(1,1)).getContext('2d'); m.font=f; g.width=Math.ceil(m.measureText(t).width)+4; g.height=Math.ceil(size*R*1.2);
  m.font=f; m.textBaseline='middle'; m.fillStyle=ink; m.fillText(t,2,g.height*0.54); LETTERS.set(k,g); return g;
}
function paintGround(G,host,guest,wet){                  // kept while the same clubs meet on the same ground
  const l=G.club+wet, k=[host.id,guest.id,wet].join();
  if(painted[0]!==l){ land=paintLand(G.paisaje||{},wet); painted[0]=l; }
  if(painted[1]!==k){ stand=paintStand(G,host,guest,wet); painted[1]=k; }
}
/* the far side, with the camera over the point "at" of the length of the pitch */
/* how far from the goal the nearest of their own people are, along the far touchline: the scorer runs there */
function fansOf(side){
  if(!stand||M.demo) return 190; const mine=side.team===M.host, away=[190,250,310,370,430,490,550,610,670], line=goalMouth(side.dir).y;
  const n=away.map(d=>{ const c=(ax(line-side.dir*d)*BACK+EDGE)*2; return stand.people.reduce((k,p)=>k+(p[0]!==mine&&Math.abs(p[1]-c)<110?1:0),0); }), i=n.findIndex(v=>v>0&&v>=Math.max(...n)*0.6); return i<0?190:away[i];
}
/* A goal: the public of whoever scored gets up with their arms in the air, one half and then the other. Only the stretch that can be seen meanwhile */
function cheers(side){
  const mine=side.team===M.host; roar(mine?1:0.5,1); chant(mine?0.13:0.06); if(!stand||M.demo) return;
  const at=M.phase==='pens'?LEN/2:cam.x, x0=Math.round((at*BACK+EDGE-W/2)*2)-480, w=W*2+960;
  party=[0,1].map(k=>{ const s=cells(w,line(GLOW)); for(const [away,x,y,L,id,flip] of stand.people) if(away!==mine&&id%2===k&&x>x0&&x<x0+w-10) (away?stand.theirs:stand.ours)(s,FRONT[3+id%3],x-x0,y-4,L,id,flip,y+8); return s.done(); });
  party.x=x0/2; party.till=clock+PARTY; party.ends=stand.ends.map(E=>E.away===mine?null:[0,1].map(k=>{ const s=cells(ENDW*2,ENDH*2); for(const [x,y,L,id] of E.people) if(id%2===k) E.dress(s,PROFILE[2],x,y-4,L,id,false,y+9); return s.done(); }));
}
function drawStand(up,at){
  if(up>GLOW-TOP-2||!stand) return;
  const x=q(W/2-EDGE-at*BACK), y=q(GTOP-up), h=GLOW-GTOP;
  ctx.drawImage(land,0,0,LANDW*2,line(9),q((W-LANDW)/2-(at-LEN/2)*STILL),y,LANDW,9-GTOP);                    // from there down, the stands and the ground they are on hide it
  const top=line(-59); ctx.drawImage(stand.img,0,top,stand.img.width,line(GLOW)-top,x,y+top/2,stand.img.width/2,h-top/2);
  if(party&&clock<party.till){ const g=party[Math.floor(clock*4.4)%2]; ctx.drawImage(g,x+party.x,y,g.width/2,g.height/2); }
  for(const g of stand.signs) if(Math.abs(x+g.x-W/2)<W/2+90){ const m=lettering(typeof g.t==='function'?{...g,t:g.t()}:g), w=m.width/R, t=m.height/R; ctx.drawImage(m,q(x+g.x-w/2),q(g.y-up-t/2),w,t); }
  drawBoards(37.4-up,x);
}
function drawEnds(){                                     // strip by strip, each with the scale the pitch has at that depth
  for(const side of [0,1]){
    const edge=side?LEN+ENDIN:-ENDIN; if(!stand||Math.abs(edge-cam.x)>W/2+40) continue;
    const layers=[stand.ends[side].img], up=party&&clock<party.till&&party.ends[side]; if(up) layers.push(up[Math.floor(clock*4.4)%2]);
    for(let y=Math.max(ENDY,Math.floor((TOP+cam.y)/2)*2);y<Math.min(H+cam.y,ENDY+ENDH);y+=2){ const k=kx(PITCH.x0+(y-TOPY)/KY), x=(edge-cam.x)*k+W/2, w=ENDW*k, v=(y-ENDY)*2;
      if(side){ ctx.save(); ctx.translate(x+w,0); ctx.scale(-1,1); } for(const g of layers) ctx.drawImage(g,0,v,ENDW*2,4,side?0:x-w,y-cam.y,w,2.05); if(side) ctx.restore(); }
  }
}
