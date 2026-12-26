/* Packs the drawings that pack.py hands over, and writes them as text: node empaca.js steps-of-light < cells > text
   The model is the one that the game uses to unpack them, src/drawings.js. */
const fs=require('fs'), {unfold,PARTS,LIGHTS,chances}=new Function(fs.readFileSync(__dirname+'/../src/drawings.js','utf8')+';return {unfold,PARTS,LIGHTS,chances};')();
if(+process.argv[2]!==LIGHTS) throw Error('pack.py and drawings.js do not agree on the steps of light');
const d=fs.readFileSync(0), F=[]; let o=0;
while(o<d.length){ const x=d.readInt16LE(o), y=d.readInt16LE(o+2), w=d.readUInt16LE(o+4), h=d.readUInt16LE(o+6), front=d[o+8], n=w*h; o+=9; const [M,l,P,N,O]=[0,1,2,3,4].map(k=>new Uint8Array(k<4||front?d.subarray(o+k*n,o+k*n+n):n)); o+=n*(front?5:4);
  const L=new Uint8Array(n); for(let i=0;i<n;i++) if(M[i]){       // a cell that is nearly as bright as the one beside it is made the same: cleaner patches, and less to keep
    const v=l[i]/255*LIGHTS-0.5; let best=clamp(Math.round(v)), off=0.75; for(const [j,ok] of [[i-1,i%w>0],[i-w,i>=w]]) if(ok&&M[j]===M[i]&&Math.abs(v-L[j])<off){ off=Math.abs(v-L[j]); best=L[j]; } L[i]=best; }
  if(x<-128||x>127||y<-200||y>55||w>255||h>255) throw Error('a drawing does not fit in its label'); F.push({x,y,w,h,front,o:{M,L,P,N,O}}); }
function clamp(v){ return v<0?0:v>LIGHTS-1?LIGHTS-1:v; }
const copy=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,v.slice()]));
/* the chances to begin with are those of all the drawings together */
const yes=chances(n=>new Float64Array(n)), no=chances(n=>new Float64Array(n)), other=new Map(Object.keys(PARTS).map(k=>[no[k],yes[k]])); let choices=0;
for(const f of F) unfold((p,i,b)=>{ (b?other.get(p):p)[i]++; choices++; return b?1:0; },no,f.w,f.h,f.front,copy(f.o));
const start=chances(n=>new Uint8Array(n)); for(const k in PARTS) for(let i=0;i<PARTS[k];i++) start[k][i]=Math.max(1,Math.min(255,Math.round((no[k][i]+0.4)/(no[k][i]+yes[k][i]+0.8)*256)));
function writer(){                                       // the other half of reader(), in view.js
  let low=0, range=0xFFFFFFFF, held=0, many=1, begun=false; const out=[], put=v=>{ if(begun) out.push(v&255); begun=true; };
  const shift=()=>{ if(low<0xFF000000||low>=2**32){ const c=low>=2**32?1:0; put(held+c); while(--many) put(255+c); held=Math.floor(low/2**24)&255; } many++; low=(low%2**24)*256; };
  return {bit(p,i,b){ const q=p[i], m=(range>>>12)*q; if(b){ low+=m; range=range-m>>>0; p[i]=q-(q>>5); } else { range=m; p[i]=q+((4096-q)>>5); } while(range<2**24){ range=range*256>>>0; shift(); } return b?1:0; },
    end(){ for(let k=4;k>=0;k--){ const u=256**k, v=Math.floor((low+range-1)/u)*u; if(v>=low){ low=v; break; } } for(let k=0;k<5;k++) shift(); while(out.length&&!out[out.length-1]) out.pop(); return out; }};
}
const label=[], body=[]; for(const f of F){ const w=writer(), T=Object.fromEntries(Object.entries(start).map(([k,v])=>[k,Uint16Array.from(v,v=>v*16)])); unfold(w.bit,T,f.w,f.h,f.front,copy(f.o)); const s=w.end(); if(s.length>32767) throw Error('too long'); label.push(f.x+128,f.y+200,f.w,f.h,s.length&255,s.length>>8|(f.front?128:0)); body.push(...s); }
const all=Buffer.from([...Object.values(start).flatMap(a=>[...a]),...label,...body]); process.stdout.write(all.toString('base64'));
process.stderr.write(`${F.length} drawings, ${Math.round(body.length/F.length)} bytes each, ${Math.round(choices/F.length)} choices each, ${Math.round(all.length/1024)} KB\n`);
