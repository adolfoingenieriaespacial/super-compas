/* ---------- 2. CONSTANTS & HELPERS ---------- */
const $=id=>document.getElementById(id);
const cv=$('cv'), ctx=cv.getContext('2d');
const R=4;                                // canvas pixels per view unit
const VERSION='2, en prueba';             // shown on the title screen; it goes up with every version worth keeping
let W=320, VH=208, H=224;                 // the view: 320 by 208 units lying down; 256 wide and taller on an upright phone
const TOP=16;                             // the view starts at y 16
const RT=1/60;                            // seconds in one step of the game
let PACE=0.78, DT=RT*PACE;                // legs and ball live a little slower than the clock on the wall: DT is how much time passes for them
const TRY=[[0.68,'Más lento'],[0.78,'Nuevo'],[1,'Versión 1']];      // only while the pace is being tried out: to change it in the middle of a match
function setPace(v){ PACE=v; DT=RT*v; }
const q=v=>Math.round(v*R)/R;             // snap to a canvas pixel
const PITCH={x0:60, x1:1000, y0:70, y1:2030};            // 40 by 84 metres: one unit is 4.28 cm
const CX=(PITCH.x0+PITCH.x1)/2, CY=(PITCH.y0+PITCH.y1)/2;
const GOAL={x0:CX-75, x1:CX+75, depth:34, barZ:46};
const BOX={deep:300, half:270, spot:200, arc:140, small:100, smallHalf:125};
const clamp=(v,a,b)=> v<a?a:(v>b?b:v);
const lerp=(a,b,t)=> a+(b-a)*t;
const rnd=(a,b)=> a+Math.random()*(b-a);
const dist=(a,b)=> Math.hypot(a.x-b.x, a.y-b.y);
/* 4-3-3. fx: from one touchline to the other, fy: from the own goal to the other, n: shirt number */
const FORMATION=[
  {fx:0.13,fy:0.20,n:3},{fx:0.37,fy:0.15,n:4},{fx:0.63,fy:0.15,n:5},{fx:0.87,fy:0.20,n:2},
  {fx:0.27,fy:0.43,n:8},{fx:0.50,fy:0.35,n:6},{fx:0.73,fy:0.43,n:10},
  {fx:0.15,fy:0.70,n:11},{fx:0.50,fy:0.76,n:9},{fx:0.85,fy:0.70,n:7}
];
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
const SOUNDS={                            // [pitch, length, shape, loudness, end pitch, delay]
  kick:[[190,0.06,'square',0.06,120]], pass:[[140,0.05,'triangle',0.05]], save:[[90,0.12,'sawtooth',0.05,60]],
  whistle:[[1500,0.14,'square',0.04,1700],[1400,0.16,'square',0.04,1600,0.16]],
  goal:[[440,0.16,'square',0.06],[554,0.16,'square',0.06,0,0.09],[659,0.16,'square',0.06,0,0.18],[880,0.3,'square',0.06,0,0.3]],
  post:[[700,0.09,'square',0.05,400]], ui:[[520,0.05,'square',0.04]]
};
const sfx={};
for(const name in SOUNDS) sfx[name]=()=>{
  if(muted||inDemo||!AC||AC.state!=='running') return;
  try{ for(const [f,d,shape,v,f2,at] of SOUNDS[name]){
    const t=AC.currentTime+(at||0), o=AC.createOscillator(), g=AC.createGain();
    o.type=shape; o.frequency.setValueAtTime(f,t); if(f2) o.frequency.linearRampToValueAtTime(f2,t+d);
    g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(0.0001,t+d);
    o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t+d+0.02);
  } }catch(e){}
};

/* ---------- 4. INPUT ----------
   A press is latched until the next game step, so a quick tap is never lost on a slow phone. */
const keys={}, touch={jx:0, jy:0, A:false, B:false}, latch={A:false, B:false};
const KA=['KeyK','KeyX','Enter'], KB=['KeyJ','KeyZ','Space'];
const MOVE={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],KeyW:[0,-1],KeyS:[0,1],KeyA:[-1,0],KeyD:[1,0]};
const IN={ shoot:()=> latch.A||touch.A||KA.some(k=>keys[k]), pass:()=> latch.B||touch.B||KB.some(k=>keys[k]) };
function axis(){
  let mx=touch.jx, my=touch.jy;
  for(const k in MOVE) if(keys[k]){ mx+=MOVE[k][0]; my+=MOVE[k][1]; }
  const d=Math.hypot(mx,my); if(d>1){ mx/=d; my/=d; }
  return {x:mx, y:my, d:Math.min(1,d)};
}
