/* ---------- 14c. HOME GROUNDS ----------
   Each club's stadium as you see it from the near touchline. A sheet says what the ground has and one
   painter builds any of them from its sheet, once, before the match. Its cells are half a unit wide, like
   those of the players. Heights are those of the view: 50 is the far touchline, and less is higher up. */
const GROUNDS={
  CAR:{name:'Estadio Fello Meza', city:'Cartago', land:'irazu', wall:26, full:0.94,
    far:{x:[126,578], rows:[3,6], boxes:1, roof:1, sign:'ESTADIO FELLO MEZA'}, ends:[7,7], sign:'CARTAGINÉS', lights:[118,586]},
  PZ:{name:'Estadio Municipal', city:'San Isidro de El General', land:'talamanca', turf:'sintética', wall:32, full:0.8,
    far:{x:[138,566], rows:[6], cuts:3, sign:'GUERREROS DEL SUR'}, ends:[0,0], sign:'PÉREZ ZELEDÓN', lights:[126,578]}
};
const RISE=70, SHOT=98;                                   // how far the camera goes up over the far touchline: in play, and in the opening shot
const GTOP=-86, GDEEP=126, STANDW=704, LANDW=440;         // the painting, in view units
const FARS=0.26, FARL=0.08;                               // how much of the camera's way the stand and the mountains move
let land=null, stand=null, painted=['',''];

const NOISE=Float32Array.from({length:4096},(_,i)=>hash(i%64+3,Math.floor(i/64)+11));
function noise(x,y){                                      // smooth, 0 to 1
  const i=Math.floor(x), j=Math.floor(y), u=x-i, v=y-j, a=u*u*(3-2*u), b=v*v*(3-2*v), at=(m,n)=>NOISE[((n&63)<<6)+(m&63)];
  return lerp(lerp(at(i,j),at(i+1,j),a),lerp(at(i,j+1),at(i+1,j+1),a),b);
}
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>v/16-0.47);
const mix=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
/* a sheet of cells to paint on; (0,0) is the top left corner of the painting */
function sheet(w,h){
  const c=mk(w,h), g=c.getContext('2d'), im=g.createImageData(w,h), d=im.data;
  const set=(x,y,c,f)=>{ if(x<0||y<0||x>=w||y>=h) return; const o=(y*w+x)*4, k=f===undefined?1:f; d[o]=c[0]*k; d[o+1]=c[1]*k; d[o+2]=c[2]*k; d[o+3]=255; };
  const over=(x,y,c,a)=>{ if(x<0||y<0||x>=w||y>=h) return; const o=(y*w+x)*4; if(!d[o+3]) return; for(let i=0;i<3;i++) d[o+i]=lerp(d[o+i],c[i],a); };
  const box=(x,y,bw,bh,c,f)=>{ for(let j=0;j<bh;j++) for(let i=0;i<bw;i++) set(x+i,y+j,c,f); };
  const art=(x,y,rows,ink,flip)=>rows.forEach((r,j)=>{ for(let i=0;i<r.length;i++){ const k=ink[r[i]]; if(k) set(x+(flip?r.length-1-i:i),y+j,k); } });
  return {w,h,set,over,box,art,done(){ g.putImageData(im,0,0); return c; }};
}
const cy=v=>Math.round((v-GTOP)*2);                       // from a height of the view to a row of cells

/* --- what lies behind: sky, clouds, mountains and the town --- */
const RANGES={                                            // from the back to the front: [height at x], tones from the ridge down, how much air there is in between, fields
  irazu:[
    {top:x=>-30+10*noise(x*0.02,3)-6*noise(x*0.06,9), tone:['#6f9a9c','#8db3ac'], air:0.45, cut:0.6},
    {top:x=>{ const d=(x-158)/(x<158?150:205); return 2-49*Math.exp(-Math.pow(Math.abs(d),1.45))-3.2*noise(x*0.05,1)-1.4*noise(x*0.21,5)+(Math.abs(x-162)<9?2.2-Math.abs(x-162)*0.18:0); }, tone:['#7d8a72','#3f7d52','#5c9a56'], air:0.2, cut:1, fields:1},
    {top:x=>2-9*noise(x*0.03,21)-2*noise(x*0.11,23), tone:['#3c7f47','#4d9450'], air:0.05, cut:0.8}],
  talamanca:[
    {top:x=>-33-13*noise(x*0.018+4,31)-7*noise(x*0.05,33)-3*Math.abs(noise(x*0.16,35)*2-1), tone:['#5f8fb4','#86aebf'], air:0.35, cut:0.7},
    {top:x=>-16-15*noise(x*0.021+9,41)-6*noise(x*0.06,43)-1.6*noise(x*0.2,45), tone:['#3f7f86','#5a9b8c'], air:0.2, cut:0.85},
    {top:x=>3-14*noise(x*0.026+2,51)-3*noise(x*0.09,53), tone:['#2f7a4c','#4a9a54'], air:0.04, cut:0.9}]
};
const CYPRESS=['....l....','....l....','...ll....','...lld...','...lld...','..llld...','..lldd...','..llldd..','.lllldd..','.llldddd.','.lllldd..','.llllddd.','lllllddd.','.llldddd.','lllldddd.','....t....','....t....'];
const PALM=['....ll...ll....','..llll.lll.ll..','.ll..llllll.ll.','ll..lll.l.ll..l','l..ll..tl..ll.l','..ll..tt.l..l..','..l...t..l.....','......t........','.....tt........','.....t.........','.....t.........','.....t.........','....tt.........','....t..........','....t..........'];
const TREE=['...lll...','..lllll..','.lllllld.','llllllldd','lllllddd.','.llldddd.','..ldddd..','....t....','....t....'];
function paintLand(kind,wet){
  const w=LANDW*2, h=GDEEP*2, s=sheet(w,h), sky=wet?['#73879a','#b4c2ca']:['#3f93dc','#c4e4f4'], S=sky.map(hex2rgb), low=cy(8);
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const t=clamp(y/low+BAYER[(y&3)*4+(x&3)]*0.05,0,1); s.set(x,y,mix(S[0],S[1],Math.round(Math.pow(t,1.25)*22)/22)); }
  const cloud=(cx,cyy,k,seed)=>{                        // balls of cloud over a flat base, lit from the left
    const puffs=Array.from({length:6},(_,i)=>[cx+(i-2.5)*k*0.95+hash(i,seed)*k*0.7, cyy-hash(i,seed+1)*k*0.6*(i>0&&i<5?1.5:0.4), k*(0.72+hash(i,seed+2)*0.62)*(i>0&&i<5?1:0.62)]), lit=[255,255,255], dim=[176,205,226];
    for(let y=Math.floor(cyy-k*2.6);y<=cyy+k*0.36;y++) for(let x=Math.floor(cx-k*4.4);x<cx+k*4.4;x++){ let v=0;
      for(const [px,py,r] of puffs){ const dx=(x-px)/r, dy=(y-py)/r, d=dx*dx+dy*dy; if(d<1) v=Math.max(v,0.55-0.35*dx-0.62*dy+0.12); }
      if(v>0) s.over(x,y,mix(dim,lit,clamp(Math.round((v+BAYER[(y&3)*4+(x&3)]*0.16)*5)/5,0,1)),1); }
  };
  if(wet) for(let x=0;x<w;x++){ const base=cy(-44+13*noise(x*0.017,61)+5*noise(x*0.07,63)); for(let y=0;y<base;y++){ const v=noise(x*0.016+y*0.004,y*0.045+5)*0.62+noise(x*0.05,y*0.12+9)*0.38+(base-y<7?-0.16:0); s.over(x,y,mix([92,108,122],[196,206,212],clamp(Math.round((v*1.5-0.25+BAYER[(y&3)*4+(x&3)]*0.12)*7)/7,0,1)),clamp((base-y)/16,0.25,0.92)); } }
  else { cloud(620,cy(-60),13,5); cloud(120,cy(-70),10,9); cloud(420,cy(-76),8,14); cloud(800,cy(-52),9,23); }
  const air=S[1];
  RANGES[kind].forEach((R,n)=>{
    const T=R.tone.map(hex2rgb), foot=cy(n===2?20:12);
    for(let x=0;x<w;x++){ const top=Math.round((R.top(x/2)-GTOP)*2), fall=(R.top(x/2+9)-R.top(x/2-9))/18;
      for(let y=Math.max(0,top);y<foot;y++){
        const t=(y-top)/(foot-top), u=x*0.5-fall*(y-top)*0.42, k=n===2?0.13:0.1;                     // gullies run downhill: they fan out from the peaks and meet in the valleys
        const rib=noise(u*k,t*2.2+n*7)-noise(u*k+0.34,t*2.2+n*7+0.1), fine=noise(u*k*3.1,t*6+n*5)-noise(u*k*3.1+0.4,t*6+n*5);
        let c=T.length>2?(t<0.34?mix(T[0],T[1],t/0.34):mix(T[1],T[2],(t-0.34)/0.66)):mix(T[0],T[1],t), f=1+(rib*0.62+fine*0.26)*R.cut;
        if(R.fields&&t>0.5+0.16*noise(x*0.03,77)){                                                                                  // the vegetable plots on the slopes of the volcano
          const a=Math.floor((x+y*1.7)/17), b=Math.floor((y-x*0.12)/6), p=hash(a,b); if(p<0.62){ c=hex2rgb(['#86b45a','#a3c26a','#6fa352','#c2c07a','#5b9650'][Math.floor(p*8)]); f=0.96+rib*0.3; if((Math.floor(y-x*0.12)%6)===0) f*=0.86; } }
        f=1+(Math.round((f-1)*9+BAYER[(y&3)*4+(x&3)]*0.9)/9);
        const veil=R.air+(wet?0.34:0)+Math.max(0,t-0.55)*0.35*(n<2?1:0);
        s.set(x,y,mix([c[0]*f,c[1]*f,c[2]*f],air,clamp(veil,0,0.85)));
      } }
    if(kind==='irazu'&&n===1){                                                                                                       // the aerials at the summit, and the mist the town is known for
      if(!wet) for(const [x,k] of [[334,5],[338,8],[345,6]]){ const y=Math.round((R.top(x/2)-GTOP)*2); for(let j=0;j<k;j++) s.set(x,y-j,[150,120,120]); }
      for(let i=0;i<(wet?9:5);i++){ const y0=cy(wet?-44+i*5:-25+i*4.6), x0=(wet?-40:-60)+i*(wet?80:172)+hash(i,90)*50, len=170+hash(i,91)*150; for(let y=-5;y<=5;y++) for(let x=0;x<len;x++){ const e=Math.min(1,Math.min(x,len-x)/60)*(1-Math.abs(y+2.5*noise(x*0.05,i*9))/7); if(e*0.8+BAYER[((y+8)&3)*4+(x&3)]*0.5>0.3) s.over(Math.round(x0+x),y0+y,[236,244,248],wet?0.75:0.55); } }
    }
  });
  // the town at the foot of it all: it shows over the walls and through the gaps between the stands
  const tone=(a,b,t)=>({l:hex2rgb(a),d:hex2rgb(b),t:hex2rgb(t)}), dim=wet?0.8:1, cool=kind==='irazu', at=cy(cool?10:15), earth=hex2rgb(cool?'#3f8046':'#3d8a4a');
  for(let x=0;x<w;x++) for(let y=at-3;y<h;y++) s.set(x,y,earth,(0.78+0.4*noise(x*0.22,y*0.3))*dim);
  const wood=cool?[[CYPRESS,tone('#3f7f4c','#2a5f3c','#5a4432')],[TREE,tone('#57984e','#3a7440','#5a4432')]]:[[PALM,tone('#5aa84f','#3c7f3f','#a58c66')],[TREE,tone('#4f9f4c','#2f7440','#6b5138')]];
  const plant=(y,gap,seed)=>{ for(let i=0,x=2;x<w;i++){ const [a,ink]=wood[hash(i,seed)<0.45?0:1]; s.art(Math.round(x),y-a.length+Math.floor(hash(i,seed+1)*5),a,ink,hash(i,seed+2)<0.5); x+=gap+hash(i,seed+3)*gap*2.6; } };
  const street=(y0,big,gap,sd)=>{ for(let i=0,x=-6;x<w;i++){ const bw=13+big*4+Math.floor(hash(i,sd+1)*13), bh=6+big*3+Math.floor(hash(i,sd+2)*4), y=y0+Math.floor(hash(i,sd+3)*6), wall=hex2rgb(['#e9e2d0','#d9c7a4','#c9dbe2','#e6cfc0','#cfe0c0'][Math.floor(hash(i,sd+5)*5)]), roof=hex2rgb(['#a4483a','#8f9aa2','#b5583f','#7d8f98'][Math.floor(hash(i,sd+4)*4)]);
    s.box(x,y-bh,bw,bh,wall,0.96*dim); s.box(x+bw-3,y-bh,3,bh,wall,0.78*dim); for(let j=0;j<4;j++) s.box(x-1,y-bh-4+j,bw+2,1,roof,(1.14-j*0.12)*dim);
    for(let j=2;j<bw-4;j+=5) s.box(x+j,y-bh+2,2,3,[62,78,92]); s.box(x,y,bw,1,earth,0.55);
    x+=bw+Math.floor(hash(i,sd+6)*(hash(i,sd+7)<0.5?gap:4)); } };
  plant(at,13,111); street(at+1,0,26,100); plant(at+11,cool?9:17,121);
  if(cool){ plant(at+21,7,131); plant(at+31,8,141); } else { street(at+17,1,16,150); plant(at+30,15,131); }
  return s.done();
}

/* --- the stands --- the public is what gives them colour: bare concrete is an empty seat */
function paintStand(G,host,guest,wet){
  const w=STANDW*2, h=GDEEP*2, s=sheet(w,h), a=host.kit, b=guest.kit, rgb=l=>l.map(hex2rgb), pick=(l,t)=>l[Math.floor(t*l.length)], day=wet?0.8:1;
  const CLUB=rgb([a.shirt,a.shirt,a.shirt,a.alt,a.shirt,a.alt,'#e9e4d8','#3c4a6e']), FOE=rgb([b.shirt,b.shirt,b.alt,b.shirt,'#e9e4d8']), skins=rgb(SKINS), hairs=rgb(HAIR);
  const GREY=hex2rgb('#99a19c'), RAIL=hex2rgb('#f2c14e'), main=hex2rgb(a.shirt), second=hex2rgb(a.alt), steel=hex2rgb('#d5dde2'), dark=hex2rgb('#101a2b');
  /* a block of terrace between two columns. foot(x) is where the first row stands, step(x) how high each row is */
  const terrace=(x0,x1,foot,step,rows,o)=>{
    const lit=r=>o.roof?(r<1?0.95:r<2?0.8:0.62-0.012*r):1;
    for(let x=x0;x<x1;x++){ const f=foot(x), st=step(x);
      for(let y=Math.round(f-rows*st);y<f;y++){ const k=(f-1-y)/st, r=Math.floor(k), e=k-r; s.set(x,y,GREY,(e>0.78?1.12:e<0.22?0.66:0.86)*lit(r+(o.from||0))*day); } }
    const stair=x=>{ const k=((x-x0+(o.shift||0))%o.every+o.every)%o.every; return k<5?k:-1; };
    for(let x=x0;x<x1;x++){ const k=stair(x); if(k<0) continue; const f=foot(x), st=step(x); for(let y=Math.round(f-rows*st);y<f;y++){ const e=((f-1-y)/st)%1; s.set(x,y,k===0||k===4?RAIL:GREY,(k===0||k===4?(e<0.5?1:0.82):(e>0.5?1.22:0.9))*lit(Math.floor((f-1-y)/st)+(o.from||0))*day); } }
    for(let r=rows-1;r>=0;r--) for(let x=x0-2+3*(r%2),n=0;x<x1-3;n++){                  // back rows first
      const id=n+(o.seed||0)*97, t=hash(id,r+1), foe=o.foe&&x>o.foe[0]&&x<o.foe[1], f=foot(clamp(x+3,x0,x1-1))-r*step(clamp(x+3,x0,x1-1)), y=Math.round(f)-8+Math.round(hash(id,r+40)*1.2);
      if(t<(o.full||G.full)&&stair(x+3)<0&&x>=x0&&x+7<=x1){ const u=t/(o.full||G.full), man=FANS[u<0.5?0:u<0.85?1:u<0.95?2:3], shirt=pick(foe?FOE:CLUB,hash(id,r+11)), skin=pick(skins,hash(id,r+21)), hair=pick(hairs,hash(id,r+31)), scarf=foe?[FOE[0],FOE[2]]:[main,second], L=lit(r+(o.from||0))*day;
        man.forEach((line,j)=>{ for(let i=0;i<7;i++){ const k=line[i]; if(k==='.'||y+j>=Math.round(f)+(r?2:0)) continue; s.set(x+i,y+j,k==='h'?hair:k==='s'?skin:k==='w'?scarf[(i>>1)&1]:shirt,L*(1.16-i*0.06)*(j>4?0.8:1)); } }); }
      x+=6+Math.round(hash(id,r+7)*2);
    }
  };
  const W0=cy(G.wall), wallAt=(x0,x1,foot,deep,c)=>{ for(let x=x0;x<x1;x++){ const f=Math.round(foot(x)), d=Math.round(deep(x)); for(let y=0;y<d;y++) s.set(x,f+y,y<1?RAIL:c,(y<1?1:y>d-3?0.72:0.98)*day); } };
  const F=G.far, X0=F.x[0]*2, X1=F.x[1]*2, flat=()=>W0, five=()=>5;
  /* the ground in front of the stands, and a low wall all the way round */
  const lawn=rgb(turf());
  for(let x=0;x<w;x++) for(let y=W0+9;y<h;y++) s.set(x,y,lawn[(x>>5)&1],y<W0+12?0.7:0.96);
  wallAt(0,w,flat,()=>10,main);
  /* the two ends come towards you: they grow and open out as they leave the corner */
  G.ends.forEach((rows,side)=>{
    const wide=(side?STANDW-F.x[1]:F.x[0])*2-26, near=x=>side?(x-(w-wide))/wide:(wide-x)/wide, foot=x=>W0+near(x)*15, step=x=>5+near(x)*1.5, x0=side?w-wide:0, x1=side?w:wide; if(!rows) return;
    for(let x=x0;x<x1;x++){ const y=Math.round(foot(x)-rows*step(x)); for(let j=0;j<8;j++) s.set(x,y-8+j,j<1?steel:main,(j<1?1:0.8)*day); }
    terrace(x0,x1,foot,step,rows,{every:92,shift:20,seed:3+side,foe:side?[w-wide+20,w-wide*0.42]:null}); wallAt(x0,x1,foot,x=>10+near(x)*3,main);
    const e=side?x0:x1-4; for(let y=Math.round(foot(e)-rows*step(e))-8;y<W0+10;y++) s.box(e,y,4,1,GREY,(side?0.7:0.95)*day);        // its side wall
  });
  /* the main stand */
  const cuts=F.cuts||0, len=X1-X0, tall=F.rows.reduce((p,c)=>p+c*5,0)+(F.rows.length-1)*5;
  let y=W0, from=0;
  F.rows.forEach((rows,i)=>{
    if(i){ s.box(X0,y-5,len,5,GREY,0.5*day); s.box(X0,y-5,len,1,GREY,1.0*day); s.box(X0,y-1,len,1,GREY,0.34*day); for(let x=X0;x<X1;x++) if((x-X0)%6===0) s.set(x,y-7,RAIL,0.8*day),s.set(x,y-6,RAIL,0.8*day); y-=5; from+=1; }
    for(let k=0;k<=cuts;k++){ const p0=X0+Math.round(len*k/(cuts+1))+(k?7:0), p1=X0+Math.round(len*(k+1)/(cuts+1))-(k<cuts?7:0), top=y;
      terrace(p0,p1,()=>top,five,rows,{every:cuts?66:104,shift:cuts?-22:14,seed:7+i*3+k,from,roof:F.roof}); }
    for(let k=1;k<=cuts;k++){ const p=X0+Math.round(len*k/(cuts+1))-7; s.box(p,y-rows*5,14,rows*5,dark,1); for(let j=0;j<rows*5;j++) s.box(p+2,y-1-j,10,1,GREY,(j%3?0.42:0.66)*(1-j/(rows*7))*day); s.box(p,y-rows*5,1,rows*5,GREY,1.1*day); s.box(p+13,y-rows*5,1,rows*5,GREY,0.6*day); }
    y-=rows*5; from+=rows; if(i<F.rows.length-1) for(let x=X0;x<X1;x++) s.set(x,y-6,RAIL,0.9*day);
  });
  if(F.boxes){ s.box(X0,y-9,len,9,dark,1); for(let x=X0+len*0.2|0;x<X0+len*0.8;x++){ const k=(x-X0)%19; for(let j=1;j<8;j++) s.set(x,y-9+j,k<2?[232,238,242]:k===5+j%3?[96,140,176]:[38,60,88],k<2?0.75*day:1); if(k>7&&k<12&&hash(Math.floor((x-X0)/19),5)<0.7) s.set(x,y-4,[196,150,116],0.7),s.set(x,y-3,main,0.7),s.set(x,y-2,main,0.7); } s.box(X0,y-10,len,1,steel,0.7*day); y-=10; }
  if(F.roof){
    s.box(X0,y-9,len,9,dark,0.9); for(let x=X0;x<X1;x++){ const k=(x-X0)%18, z=k<9?k:17-k; s.set(x,y-1-z*0.8|0,steel,0.52*day); s.set(x,y-9,steel,0.5*day); s.set(x,y-1,steel,0.42*day); } y-=9;
    for(let x=X0+34;x<X1-20;x+=92) for(let j=y;j<W0-20;j++) s.set(x,j,steel,0.86*day),s.set(x+1,j,steel,0.55*day);
    const x0=X0-10, x1=X1+10; s.box(x0,y-12,x1-x0,12,main,0.98*day); s.box(x0,y-12,x1-x0,1,[255,255,255],0.95*day); s.box(x0,y-1,x1-x0,1,main,0.6*day); y-=12;
    for(let j=0;j<7;j++) for(let x=x0+j;x<x1-j;x++) s.set(x,y-1-j,steel,((x-X0)%7===0?0.82:1.02-j*0.02)*day); y-=7;
  } else { s.box(X0,y-9,len,9,main,0.95*day); s.box(X0,y-10,len,1,steel,day); s.box(X0,y-1,len,1,main,0.6*day); y-=10; }
  for(let j=y+(F.roof?20:0);j<W0+10;j++){ s.box(X0-3,j,3,1,GREY,0.98*day); s.box(X1,j,3,1,GREY,0.7*day); }
  /* flags among the public, and the lights */
  for(let i=0;i<9;i++){ const x=X0+30+Math.floor(hash(i,121)*(len-60)), y1=W0-3-Math.floor(hash(i,122)*Math.max(8,F.rows[0]*5-18)), c=i%3?main:second, d=i%3?second:main; for(let j=0;j<15;j++) s.set(x,y1-j,[70,60,50]); for(let j=0;j<8;j++) for(let k=1;k<13;k++) s.set(x+k,y1-15+j+Math.round(Math.sin(k*0.55+i)*0.9),j<3||j>5?c:d,(0.92+0.14*Math.cos(k*0.55+i))*day); }
  for(const u of G.lights){ const x=u*2, top=cy(-58); for(let j=top+14;j<W0+4;j++){ s.set(x-1,j,steel,0.98*day); s.set(x,j,steel,0.8*day); s.set(x+1,j,steel,0.55*day); }
    s.box(x-13,top,27,15,dark,1); for(let j=0;j<4;j++) for(let i=0;i<5;i++){ s.box(x-12+i*5,top+1+j*3+(j>1?1:0),4,2,[255,250,226]); s.set(x-12+i*5+3,top+2+j*3+(j>1?1:0),[214,206,170]); } }
  /* lettering, at full resolution */
  const c=mk(STANDW*R,GDEEP*R), g=c.getContext('2d'); g.imageSmoothingEnabled=false; g.drawImage(s.done(),0,0,STANDW*R,GDEEP*R); g.scale(R,R); g.textAlign='center'; g.textBaseline='middle';
  const ink=(t)=>lumOf(a.shirt)>150?a.alt:'#ffffff', write=(t,x,v,size,col)=>{ g.font='700 '+size+'px Compas,sans-serif'; g.fillStyle=col; g.fillText(t,x,v-GTOP); }, mid=(F.x[0]+F.x[1])/2, top=y/2+GTOP;
  const v=F.roof?top+3.5+3.1:top+2.9; for(const d of [-1,0,1]) write(d&&F.roof?G.sign:F.sign,mid+d*(F.x[1]-F.x[0])*0.34,v,F.roof?5.4:4.6,ink());
  for(let i=-1;i<=1;i++) write(G.sign,mid+i*150,G.wall+2.9,3.9,ink());
  return c;
}
function paintGround(G,host,guest,wet){
  const l=G.land+wet, s=[G.name,wet,guest.id].join();
  if(painted[0]!==l){ land=paintLand(G.land,wet); painted[0]=l; }
  if(painted[1]!==s){ stand=paintStand(G,host,guest,wet); painted[1]=s; }
}
const lumOf=v=>{ const c=hex2rgb(v); return c[0]*0.3+c[1]*0.59+c[2]*0.11; };
