/* ---------- 2. CONSTANTS & HELPERS ---------- */
const $=id=>document.getElementById(id);
const cv=$('cv'), ctx=cv.getContext('2d');
const R=4;                                // canvas pixels per view unit
const VERSION='14, prueba 1';             // shown on the title screen; it goes up with every version worth keeping
const TOP=16;                             // the view starts at y 16
let VIEW=[320,208], ZOOM=1, W, VH, H;     // what you see of the pitch, in units. On a phone it is less, so that the players are bigger
let UI=1;                                 // and what keeps the map and the marks there at the size they always had
function zoom(z){ ZOOM=z; W=VIEW[0]/z; VH=VIEW[1]/z; H=TOP+VH; }             // under 1 the camera is further away: only for the look at the ground before a match
zoom(1);
const RT=1/60;                            // seconds in one step of the game
const STEP=RT*0.78;                       // legs and ball live a little slower than the clock on the wall: this is how much time passes for them
let DT=STEP, slow=1;                      // and slower still, for a moment, when there is a goal in the air
function pace(v){ slow=v; DT=STEP*v; }
const q=v=>Math.round(v*R*ZOOM)/R/ZOOM;   // snap to a canvas pixel
const PITCH={x0:60, x1:1000, y0:70, y1:2030};            // 40 by 84 metres: one unit is 4.28 cm
const CX=(PITCH.x0+PITCH.x1)/2, CY=(PITCH.y0+PITCH.y1)/2;
const GOAL={x0:CX-75, x1:CX+75, depth:34, barZ:46};
const BOX={deep:300, half:270, spot:200, arc:140, small:100, smallHalf:125};
const clamp=(v,a,b)=> v<a?a:(v>b?b:v);
const lerp=(a,b,t)=> a+(b-a)*t;
const rnd=(a,b)=> a+Math.random()*(b-a);
const dist=(a,b)=> Math.hypot(a.x-b.x, a.y-b.y);
/* The ways to line up, from the back to the front. Each man: from one touchline to the other, from his own goal to theirs, and his shirt.
   The 9 is always the last but one, and the three last ones are the furthest forward */
const FORMS={
  '4-3-3':  [[0.13,0.20,3],[0.37,0.15,4],[0.63,0.15,5],[0.87,0.20,2],[0.27,0.43,8],[0.50,0.35,6],[0.73,0.43,10],[0.15,0.70,11],[0.50,0.76,9],[0.85,0.70,7]],
  '4-4-2':  [[0.13,0.20,3],[0.37,0.15,4],[0.63,0.15,5],[0.87,0.20,2],[0.37,0.39,8],[0.63,0.39,6],[0.88,0.50,7],[0.12,0.50,11],[0.37,0.76,9],[0.63,0.70,10]],
  '4-2-3-1':[[0.13,0.20,3],[0.37,0.15,4],[0.63,0.15,5],[0.87,0.20,2],[0.31,0.40,8],[0.69,0.40,6],[0.50,0.57,10],[0.14,0.64,11],[0.50,0.77,9],[0.86,0.64,7]],
  '3-4-3':  [[0.25,0.16,4],[0.50,0.13,6],[0.75,0.16,5],[0.09,0.44,3],[0.91,0.44,2],[0.37,0.39,8],[0.63,0.44,10],[0.18,0.70,11],[0.50,0.77,9],[0.82,0.70,7]],
  '3-5-2':  [[0.25,0.16,4],[0.50,0.13,6],[0.75,0.16,5],[0.08,0.37,3],[0.92,0.37,2],[0.32,0.38,8],[0.68,0.38,7],[0.50,0.49,10],[0.62,0.77,9],[0.36,0.72,11]],
  '5-4-1':  [[0.09,0.25,3],[0.30,0.18,4],[0.50,0.12,6],[0.70,0.18,5],[0.91,0.25,2],[0.38,0.37,8],[0.62,0.41,10],[0.13,0.50,11],[0.50,0.74,9],[0.87,0.50,7]]
};
const ACE=8;                              // the striker

/* ---------- 3. AUDIO ---------- */
let AC=null, muted=false, inDemo=false;
function unlock(){                        // phones only allow sound once a finger has been lifted
  try{
    if(!AC) AC=new (window.AudioContext||window.webkitAudioContext)();
    if(AC.state!=='running'){ const p=AC.resume(); if(p&&p.catch) p.catch(()=>{}); }
  }catch(e){}
}
for(const ev of ['pointerup','touchend','click','keydown']) addEventListener(ev,unlock);
const SOUNDS={                            // [pitch, length, shape, loudness, end pitch, delay]. Of noise, the pitch is where it is cut off
  kick:[[190,0.06,'square',0.06,120]], pass:[[140,0.05,'triangle',0.05]], save:[[90,0.12,'sawtooth',0.05,60]],
  whistle:[[1500,0.14,'square',0.04,1700],[1400,0.16,'square',0.04,1600,0.16]],
  goal:[[440,0.16,'square',0.04],[554,0.16,'square',0.04,0,0.09],[659,0.16,'square',0.04,0,0.18],[880,0.3,'square',0.04,0,0.3]],
  shot:[[270,0.11,'triangle',0.24,80],[2600,0.05,'noise',0.3,500]], thud:[[150,0.17,'triangle',0.24,50],[900,0.12,'noise',0.4,160]], fall:[[120,0.15,'triangle',0.12,45],[600,0.14,'noise',0.2,120]],
  post:[[700,0.09,'square',0.05,400]], ui:[[520,0.05,'square',0.04]]
};
const sfx={};
for(const name in SOUNDS) sfx[name]=()=>{
  if(muted||inDemo||!AC||AC.state!=='running') return;
  try{ for(const [f,d,shape,v,f2,at] of SOUNDS[name]){
    const t=AC.currentTime+(at||0), hiss=shape==='noise', o=hiss?AC.createBufferSource():AC.createOscillator(), g=AC.createGain(), k=hiss?AC.createBiquadFilter():o;
    if(hiss){ o.buffer=murmur(); o.connect(k); } else o.type=shape;
    k.frequency.setValueAtTime(f,t); if(f2) k.frequency.linearRampToValueAtTime(f2,t+d);
    g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(0.0001,t+d);
    k.connect(g); g.connect(AC.destination); o.start(t); o.stop(t+d+0.02);
  } }catch(e){}
};
/* The public. Thousands of voices at once are noise with the shape of a mouth: two bands, lower for an «uuuh» and higher for a shout.
   They are always there, get louder when a goal is near, and go quiet as soon as the match is not on the screen. */
let noiseBuf=null, fans=null, shout=0, mouth=0;            // shout: what is left of it, 0 to 1; mouth: 0 a murmur, 1 «aaah», -1 «uuuh»
function murmur(){
  if(noiseBuf) return noiseBuf;
  const n=AC.sampleRate*4, d=(noiseBuf=AC.createBuffer(1,n,AC.sampleRate)).getChannelData(0), wave=Array.from({length:33},()=>rnd(0.72,1.18)); wave[32]=wave[0];
  for(let i=0;i<n;i++){ const k=i/n*32, j=Math.floor(k); d[i]=(Math.random()*2-1)*lerp(wave[j],wave[j+1],k-j); }
  return noiseBuf;
}
function crowd(heat, on){                                // called with every picture
  if(!AC||AC.state!=='running'||(!on&&!fans)) return;
  try{
    if(!fans){ const s=AC.createBufferSource(), g=AC.createGain(), far=AC.createBiquadFilter(); s.buffer=murmur(); s.loop=true; g.gain.value=0; far.frequency.value=2100; g.connect(far); far.connect(AC.destination);
      const band=(f,q,v)=>{ const b=AC.createBiquadFilter(), a=AC.createGain(); b.type='bandpass'; b.frequency.value=f; b.Q.value=q; a.gain.value=v; s.connect(b); b.connect(a); a.connect(g); return b.frequency; };
      fans={g:g.gain, low:band(430,1.1,1), high:band(980,1.6,0.6)}; band(2600,0.8,0.05); s.start(); }
    shout*=0.988; if(shout<0.02) mouth=0; const t=AC.currentTime, up=Math.max(0,mouth), v=on?0.035+heat*0.075+shout*0.3:0;
    fans.g.setTargetAtTime(v,t,on?0.09:0.04); fans.low.setTargetAtTime(430+heat*70+(up*270+Math.min(0,mouth)*120)*shout,t,0.08); fans.high.setTargetAtTime(980+heat*120+(up*330+Math.min(0,mouth)*260)*shout,t,0.08);
  }catch(e){}
}
function roar(v, m){ if(!inDemo&&v>shout){ shout=v; mouth=m; } }
function chant(v){                                       // and over the noise, some of them can be made out: «¡gooool!»
  if(muted||inDemo||!AC||AC.state!=='running') return;
  try{ const t=AC.currentTime+0.12, out=AC.createGain(); out.gain.setValueAtTime(0,t); out.gain.linearRampToValueAtTime(v,t+0.25); out.gain.setValueAtTime(v,t+1.3); out.gain.linearRampToValueAtTime(0,t+2.7); out.connect(AC.destination);
    const mouths=[[480,5,1],[860,6,0.55]].map(([f,q,k])=>{ const b=AC.createBiquadFilter(), a=AC.createGain(); b.type='bandpass'; b.frequency.value=f; b.Q.value=q; a.gain.value=k; b.connect(a); a.connect(out); return b; });
    for(let i=0;i<9;i++){ const o=AC.createOscillator(), f=[146,164,196,220,247][i%5]*rnd(0.975,1.025), at=t+rnd(0,0.14); o.type='sawtooth'; o.frequency.setValueAtTime(f*0.86,at); o.frequency.linearRampToValueAtTime(f,at+0.22); o.frequency.setValueAtTime(f,t+1.5); o.frequency.linearRampToValueAtTime(f*0.8,t+2.7); for(const m of mouths) o.connect(m); o.start(at); o.stop(t+2.8); }
  }catch(e){}
}
const gasp=()=>roar(0.5,-1);
function buzz(ms){ if(!muted&&!inDemo&&touchUI&&navigator.vibrate) try{ navigator.vibrate(ms); }catch(e){} }           // phones that can

/* ---------- 4. INPUT ----------
   A press is latched until the next game step, so a quick tap is never lost on a slow phone.
   On a keyboard there is one key for each thing, and whoever plays can choose another: [which one it is, what is written on it]. */
const keys={}, touch={jx:0, jy:0, A:false, B:false, C:false}, latch={A:false, B:false, C:false};
const USUAL={A:['KeyA','A'], B:['KeyS','S'], C:['Space','Espacio'], up:['ArrowUp','↑'], down:['ArrowDown','↓'], left:['ArrowLeft','←'], right:['ArrowRight','→']};
const WAYS={up:[0,-1], down:[0,1], left:[-1,0], right:[1,0]}, CAPS={Space:'Espacio',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',ShiftLeft:'Mayús',ShiftRight:'Mayús',Backspace:'Borrar'};
let binds={...USUAL};
const bound=code=>Object.keys(binds).find(k=>binds[k][0]===code), isDown=k=>!!keys[binds[k][0]];
const usable=code=>/^(Key[A-Z]|Digit\d|Numpad\w+|Arrow\w+|Space|Enter|Shift\w+|Backspace|Backslash|Bracket\w+|Semicolon|Quote|Backquote|Comma|Period|Slash|Minus|Equal|Intl\w+|Home|End|Page\w+|Insert|Delete)$/.test(code);          // the others belong to the browser
const written=(code,key)=>CAPS[code]||(/^Numpad\d/.test(code)?'Num '+code[6]:key==='Dead'?'Tilde':key.length===1?key.toUpperCase():key);
function rebind(k,code,name){ const other=bound(code); if(other) binds[other]=binds[k]; binds[k]=[code,name]; }          // if another thing had that key, they trade
const IN={ shoot:()=> latch.A||touch.A||isDown('A'), pass:()=> latch.B||touch.B||isDown('B'), change:()=> latch.C||touch.C||isDown('C'), any:()=> IN.shoot()||IN.pass()||IN.change() };
function axis(){
  let mx=touch.jx, my=touch.jy;
  for(const k in WAYS) if(isDown(k)){ mx+=WAYS[k][0]; my+=WAYS[k][1]; }
  const d=Math.hypot(mx,my); if(d>1){ mx/=d; my/=d; }
  return {x:mx, y:my, d:Math.min(1,d)};
}
