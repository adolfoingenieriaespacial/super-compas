/* ---------- 5. GAME STATE ---------- */
let halfLen=120;             // seconds per half: with the keepers of LEVELS, about three goals in an even match
const PERIODS=[30,60,90,120,180];
const LADDER=[[0,'Fácil'],[0.75,'Intermedio'],[1,'Normal'],[2,'Difícil'],[3,'Experto']], DIFFS=Object.fromEntries(LADDER);       // a row of LEVELS each, or a point between two
let diff=1;
let tie=1;                   // a drawn friendly: 1, extra time and penalties; 0, it stays a draw
const MINUTES=[[0,45],[45,45],[90,15],[105,15]];            // the periods of a match: the minute each one starts at and how many it lasts. The last two are extra time
const periodLen=()=>M.half<3?halfLen:Math.max(20,halfLen/3);                         // and the seconds it takes to play it
/* How the other team plays at each level. In between, everything is a blend, so a cup can climb in small steps.
   speed: how fast they run    tackle: how often they win a duel    think: seconds between decisions
   wild: how far off their shots go    read: how soon they see a pass and cut it out    mark: how close they stay to your players
   theirs, yours: extra reach of each keeper    steady: how far off your shots go
   help: how often your player wins the ball just by getting close, without pressing anything
   duel: how often he wins it when you do press */
const LEVELS=[
  {speed:0.84, tackle:0.35, think:0.47, wild:46, read:0.20, mark:0.25, theirs:-17, yours:1,   steady:0.7, help:1.9,  duel:0.90},
  {speed:0.99, tackle:0.92, think:0.23, wild:16, read:0.68, mark:0.64, theirs:-7,  yours:-7,  steady:1.0, help:0.55, duel:0.60},
  {speed:1.03, tackle:1.10, think:0.18, wild:12, read:0.82, mark:0.82, theirs:-4,  yours:-8,  steady:1.1, help:0.4,  duel:0.52},
  {speed:1.09, tackle:1.40, think:0.13, wild:4,  read:1.00, mark:1.00, theirs:0,   yours:-11, steady:1.2, help:0.25, duel:0.45}
];
const MATES={speed:1, tackle:0.7, think:0.23, wild:16, read:0.60, mark:0.60};      // your own team-mates are the same at every level
function levelAt(v){
  v=clamp(v,0,LEVELS.length-1); const i=Math.min(Math.floor(v),LEVELS.length-2), o={};
  for(const k in LEVELS[0]) o[k]=lerp(LEVELS[i][k],LEVELS[i+1][k],v-i);
  return o;
}
let userTeam=null, oppTeam=null, mode='copa';
let tour=null;               // cup in progress: {user, stage, idx, group, semiOpp, finalOpp}
let liga=null;               // season in progress: {user, round, stage, table, rounds}
let msgT=0;

/* ---------- 6. MATCH ---------- */
let M=null, players=[], ball=null, cam={x:0,y:0}, pens=null;

function hex2rgb(h){ return [parseInt(h.slice(1,3),16), parseInt(h.slice(3,5),16), parseInt(h.slice(5,7),16)]; }
function shade(hex, f){
  const c=hex2rgb(hex), m=v=>Math.max(0,Math.min(255,Math.round(v*f)));
  return 'rgb('+m(c[0])+','+m(c[1])+','+m(c[2])+')';
}
function buildPal(side){
  const k=side.kit, g=Object.assign({}, side.team.gk), worn=[M.home.kit.shirt, M.away.kit.shirt];
  if(worn.some(c=>kitClash(c,g.shirt))) g.shirt=['#f2e14c','#35d0c0','#ff7a1a','#e04f9a'].find(c=>!worn.some(w=>kitClash(c,w)));
  const mk=(base,alt,shorts,socks,num)=>({
    base, lit:shade(base,1.28), dark:shade(base,0.66), alt,
    altDark:shade(alt,0.7), shorts, shortsDark:shade(shorts,0.68),
    socks, socksDark:shade(socks,0.7), socksTrim:shade(socks,1.45),
    shortsLit:shade(shorts,1.24), num
  });
  side.pal   = mk(k.shirt, k.alt, k.shorts, k.socks, k.num);
  side.pal.pattern = k.pattern;
  side.gkPal = mk(g.shirt, '#ffffff', g.shorts, '#242424', '#ffffff');
  side.gkPal.pattern='solid';
}
function kitClash(a,b){
  const A=hex2rgb(a), B=hex2rgb(b);
  return Math.hypot(A[0]-B[0], A[1]-B[1], A[2]-B[2]) < 125;
}
function makeSide(team, dir, isUser){
  const side={team, dir, isUser, list:[], kit:Object.assign({}, team.kit)};
  const add=(role,idx,num)=>{ const p={team,dir,isUser,role,idx,num,side,ace:role==='OUT'&&idx===ACE,x:CX,y:CY,vx:0,vy:0,face:{x:0,y:dir},
      slide:0,charge:0,down:0,cool:0,think:0,hold:0,kickT:0,jump:0,leap:0,dive:0,        // clocks of what he is doing
      rest:false,pace:0,run:0,meet:{x:CX,y:CY},eta:9,                                    // what he is up to when nobody steers him
      anim:Math.random(),gait:0,sp:0,hx:-dir,hy:0,lx:CX,ly:CY,way:dir<0?0:8,f:0,foot:-1,px:0,py:0,rx:0,ry:0,ex:0,ey:0,kick0:0}; side.list.push(p); return p; };       // his legs
  side.gk=add('GK',0,1); FORMATION.forEach((s,i)=>add('OUT',i,s.n));
  return side;
}
const other=side=> side===M.home?M.away:M.home;
const brain=p=> p.isUser?MATES:M.lv;
/* where a player belongs. The block follows the ball: wide and deep with it, narrow and behind it without it */
const NEAR=[[-60,72],[42,96],[-12,150],[115,112],[-135,122],[24,235]];          // places in front of a goal for a corner: across, out from the line
function slotPos(p){
  const s=FORMATION[p.idx], L=PITCH.y1-PITCH.y0, Wd=PITCH.x1-PITCH.x0, att=M.has===p.side;
  if(M.box>0 && p.idx>=(att?4:1)){                 // a corner: everybody in front of the goal
    const [cx,cy]=NEAR[(p.idx+2)%6], end=att===(p.dir<0)?PITCH.y0:PITCH.y1, out=end===PITCH.y0?1:-1; return {x:CX+cx+(att?0:8), y:end+out*(cy-(att?0:18))};
  }
  const prog=p.dir<0?(PITCH.y1-ball.y)/L:(ball.y-PITCH.y0)/L;                    // 0 own goal, 1 the other
  const fy=clamp((att?s.fy*0.62+prog*0.55-0.02:s.fy*0.55+prog*0.52-0.12)+(p.run>0?0.13:0),0.06,0.93), fx=p.dir<0?s.fx:1-s.fx;
  const x=CX+(fx-0.5)*Wd*(att?0.96:0.66)+(ball.x-CX)*(att?0.16:0.42);
  return {x:clamp(x,PITCH.x0+22,PITCH.x1-22), y:p.dir<0?PITCH.y1-fy*L:PITCH.y0+fy*L};
}
function newMatch(home, away, knockout, level, demo, step, host){          // knockout: a draw has to be settled; host: whose ground it is, the user's unless he is the visitor
  M={host:host||home, ground:groundOf(host||home), home:makeSide(home,-1,true), away:makeSide(away,1,false),
     score:[0,0], clock:0, half:1, knockout:!!knockout, lv:levelAt(level+(step||0)),
     phase:'kickoff', pt:2.4, over:false, dead:null, box:0, idle:0, demo:!!demo, scorer:null, has:null, mate:null,
     weather:demo?'seca':(Math.random()<0.2?'lluvia':(Math.random()<0.25?'sintética':'seca'))};
  if(M.ground.cesped&&M.weather!=='lluvia') M.weather=M.ground.cesped==='sintetico'?'sintética':'seca';       // a ground that is known has the turf it has
  if(M.ground.nombre&&!demo){ M.phase='sede'; M.pt=LOOK; }
  players=M.home.list.concat(M.away.list);
  buildPal(M.home); buildPal(M.away);
  const own=M.host===M.home.team?M.home:M.away, guest=other(own);
  if(kitClash(own.kit.shirt, guest.kit.shirt)){            // visitor changes strip
    const k=guest.kit, base=guest.team.kit;
    k.shirt=base.alt; k.alt=base.shirt; k.shorts=base.alt; k.num=base.shirt;
    if(kitClash(k.shirt, own.kit.shirt)){ k.shirt='#f2f2f2'; k.alt=base.shirt; k.shorts='#f2f2f2'; k.num=base.shirt; }
    buildPal(M.home); buildPal(M.away);
  }
  ball={x:CX,y:CY,z:0,vx:0,vy:0,vz:0,owner:null,last:null,to:null,age:9,cool:0,px:CX,py:CY};
  M.control=M.home.list[1+ACE];
  resetPositions(M.home);
  cam.x=camClamp(ax(ball.y)); cam.y=camClampY(ball.x);
  pens=null; msgT=0; SPR.clear(); KITS.clear(); if(demo) setTimeout(()=>{ if(M.demo) paintStadium(); },300); else paintStadium(); if(M.phase==='sede') openingShot(); else sfx.whistle();
}
function resetPositions(kickSide){
  Object.assign(ball,{x:CX,y:CY,z:0,vx:0,vy:0,vz:0,owner:null,last:null,to:null,age:9,cool:0.3});
  M.kickSide=kickSide; M.has=kickSide; M.dead=null; M.box=0; M.kicker=null; M.cross=false;
  for(const s of [M.home,M.away]) for(const p of s.list){
    Object.assign(p,{vx:0,vy:0,slide:0,charge:0,down:0,cool:0,hold:0,kickT:0,jump:0,leap:0,run:0,rest:true,pace:0,gait:0,sp:0,hx:-p.dir,hy:0,way:p.dir<0?0:8,foot:-1,rx:0,ry:0,ex:0,ey:0}); p.face={x:0,y:p.dir};
    if(p.role==='GK'){ p.x=CX; p.y=p.dir<0?PITCH.y1-18:PITCH.y0+18; }
    else {
      const t=slotPos(p), back=-p.dir;                                // everyone in his own half, the other side out of the circle
      p.x=t.x; p.y=CY+back*Math.max(26,(t.y-CY)*back);
      if(s!==kickSide && dist(p,ball)<BOX.arc+10) p.y=CY+back*(BOX.arc+14);
      if(s===kickSide && p.idx===ACE){ p.x=CX-10; p.y=CY+back*13; }
      if(s===kickSide && p.idx===6){ p.x=CX+80; p.y=CY+back*46; }
    }
    p.lx=p.x; p.ly=p.y;
  }
}

/* ---------- 7. BALL & KICKS ---------- */
const GRAV=520, ROLL=0.755;                         // pull of the ground; share of its speed a rolling ball loses per second
function kick(p, dx, dy, spd, lift, to){
  const d=Math.hypot(dx,dy)||1;
  p.kickT=p.kick0=to?0.17:0.3; p.f=0; p.rest=false;         // a pass is quicker than a shot
  const v=Math.max(110,Math.hypot(p.vx,p.vy)); p.way=wayOf(-dy,dx); p.foot=-1; p.rx=-p.vy/v*5; p.ry=p.vx/v*5;       // he puts his foot down ahead of him and goes over it
  ball.owner=null; ball.last=p; ball.to=to||null; ball.age=0; ball.cool=0.20;
  ball.vx=dx/d*spd; ball.vy=dy/d*spd; ball.vz=lift||0;
  ball.x=p.x+dx/d*10; ball.y=p.y+dy/d*10;
}
function head(p, dx, dy, spd, lift){                  // the same with his head, so his legs have nothing to do with it
  const {way,foot,rx,ry}=p; kick(p,dx,dy,spd,lift); Object.assign(p,{way,foot,rx,ry,kickT:0});
}
function goalMouth(dir){ return {x:CX, y: dir<0 ? PITCH.y0-8 : PITCH.y1+8}; }
function attackingTop(){ return M.home.dir<0 ? M.home : M.away; }   // side shooting at the y0 goal
function attackingBottom(){ return M.home.dir<0 ? M.away : M.home; }
function swapEnds(){
  for(const s of [M.home, M.away]){ s.dir=-s.dir; for(const p of s.list){ p.dir=s.dir; p.face={x:0,y:s.dir}; } }
}
function nearestOpp(p){
  let best=null,bd=1e9;
  for(const o of other(p.side).list){ if(o.role==='GK'||o.down>0) continue;
    const d=dist(p,o); if(d<bd){bd=d;best=o;} }
  return {p:best, d:bd};
}
const inside=(x,y)=>({x:clamp(x,PITCH.x0+12,PITCH.x1-12), y:clamp(y,PITCH.y0+12,PITCH.y1-12)});
/* how much room the rivals leave on the way to a point: the further along it, the more time they have to step in */
function laneGap(p,x,y){
  const dx=x-p.x, dy=y-p.y, L=dx*dx+dy*dy||1; let gap=99;
  for(const o of other(p.side).list){ if(o.role==='GK'||o.down>0) continue;
    const t=((o.x-p.x)*dx+(o.y-p.y)*dy)/L; if(t<0.06||t>1.05) continue;
    gap=Math.min(gap, Math.hypot(p.x+dx*t-o.x,p.y+dy*t-o.y)/(0.5+t*0.9)); }
  return gap;
}
function passValue(p, m, aim){                       // how good a pass from p to m would be; aim: where the thumb points
  const dx=m.x-p.x, dy=m.y-p.y, d=Math.hypot(dx,dy); if(m===p||m.role==='GK'||m.down>0||d<45||d>640) return -1e9;
  let s=clamp(dy*p.dir,-170,330)*0.42 + Math.min(nearestOpp(m).d,130)*0.75 + Math.min(laneGap(p,m.x,m.y),46)*1.7 - d*0.10;
  if(aim) s+=(dx*aim.x+dy*aim.y)/d*200;
  if(p===M.control && !onScreen(m)) s-=45;             // rather somebody you can see
  return s;
}
function bestPass(p, aim){
  let m=null, s=-1e8; for(const o of p.side.list){ const v=passValue(p,o,aim); if(v>s){ s=v; m=o; } }
  return {m,s};
}
function groundPass(p, m){                           // to his feet, or in front of him if he is running
  let x=m.x, y=m.y, v=0;
  for(let i=0;i<3;i++){ const d=Math.hypot(x-p.x,y-p.y); v=clamp(185+ROLL*d,220,560);
    const t=Math.min(1.6,-Math.log(Math.max(0.08,1-ROLL*d/v))/ROLL), a=inside(m.x+m.vx*t*0.85,m.y+m.vy*t*0.85); x=a.x; y=a.y; }
  kick(p, x-p.x, y-p.y, v, 6, m); sfx.pass();
}
function highPass(p, m){                             // over their heads, to land on him
  let x=m.x, y=m.y, d=0, t=1;
  for(let i=0;i<3;i++){ d=Math.hypot(x-p.x,y-p.y); t=clamp(d/470,0.65,1.5); const a=inside(m.x+m.vx*t*0.85,m.y+m.vy*t*0.85); x=a.x; y=a.y; }
  kick(p, x-p.x, y-p.y, d/t*1.06, GRAV/2*t, m); sfx.kick();
}
function shoot(p, power, aim){
  const g=goalMouth(p.dir), d=Math.hypot(g.x-p.x,g.y-p.y), keeper=other(p.side).gk, press=nearestOpp(p).d;
  const off=((5-p.team.tec)*5 + (1-power)*20 + d*0.055 + (press<30?14:0))*(p.isUser&&!M.demo?M.lv.steady:1) + (p.isUser?0:M.lv.wild);
  // the corner the keeper is furthest from, or the one you point at
  const side=aim&&Math.abs(aim.x)>0.4?Math.sign(aim.x):keeper.x>g.x?-1:1, tx=g.x+side*58+rnd(-off,off), tz=rnd(4,37)+rnd(-1,1)*off*0.4;
  const spd=(425+p.team.atk*24)*(0.62+0.38*power), t=d/spd;
  kick(p, tx-p.x, g.y-p.y, spd, clamp(tz/t+GRAV/2*t,20,330)); sfx.kick();
}

/* ---------- 8. PLAYER PHYSICS ---------- */
function speedOf(p){
  let s=p.role==='GK'?112+p.team.def*6:118+p.team.spd*8;
  if(p.ace) s*=1.05;                                // the ace is a shade quicker
  if(M.weather==='lluvia') s*=0.95; else if(M.weather==='sintética') s*=1.04;
  if(ball.owner===p) s*=0.9;                        // the ball slows everybody down, so a defender can catch up
  if(M.dead && !onScreen(p)) return s*2.2;          // nobody waits for a man who comes from the other end
  return p.isUser?s:s*M.lv.speed;
}
function accelTo(p, vx, vy){
  if(p.kickT>0) vx=vy=0;                            // one foot planted and the other through the ball: he cannot run on
  const a=(p.kickT>0?(p.kick0>0.2?700:420):p.role==='GK'?900:p===M.control?760:560)*DT, dx=vx-p.vx, dy=vy-p.vy, d=Math.hypot(dx,dy);
  if(d<=a){ p.vx=vx; p.vy=vy; } else { p.vx+=dx/d*a; p.vy+=dy/d*a; }
}
function steer(p, tx, ty, spd){
  const dx=tx-p.x, dy=ty-p.y, d=Math.hypot(dx,dy);
  if(d<4){ accelTo(p,0,0); return; }
  const v=spd*Math.min(1, d/26);
  if(p.gait===1 && v<60){                           // at a walk he goes straight where he faces, and turns with the next step
    const k=kx(p.x), a=Math.atan2(dx,-dy*k)*8/Math.PI, x=Math.sin(p.way*Math.PI/8), y=-Math.cos(p.way*Math.PI/8)/k, l=Math.hypot(x,y);
    p.turn=turned(a,p.way)>0.62?Math.round(a):p.way; accelTo(p, x/l*v, y/l*v); return;
  }
  accelTo(p, dx/d*v, dy/d*v);
}
/* Walk, jog or sprint to a place, and then stand there until the place has clearly moved.
   Without this everybody would keep shuffling after a target that changes a little all the time. */
function goTo(p, x, y, hurry){
  const d=Math.hypot(x-p.x,y-p.y);
  if(p.rest){ if(d<56&&!(hurry&&d>24)){ accelTo(p,0,0); return; } p.rest=false; }
  if(d<11){ p.rest=true; accelTo(p,0,0); return; }
  p.pace=hurry?2: p.pace===2?(d<115?1:2): p.pace===1?(d>220?2:d<34?0:1): d>220?2:d>84?1:0;
  steer(p, x, y, p.pace===2?speedOf(p)*0.94:p.pace===1?82:42);
}
function integrate(p){
  for(const k of ['slide','charge','cool','think','kickT','jump','run']) if(p[k]>0) p[k]-=DT;
  if(p.down>0){ p.down-=DT; if(p.leap>0) p.leap-=DT; else { p.vx*=0.8; p.vy*=0.8; } }
  p.x = clamp(p.x+p.vx*DT, PITCH.x0-22, PITCH.x1+22);
  p.y = clamp(p.y+p.vy*DT, PITCH.y0-26, PITCH.y1+26);
  if(ball.owner===p && p.role!=='GK'){
    p.x = clamp(p.x, PITCH.x0+12, PITCH.x1-12);
    if(p.x<GOAL.x0+6 || p.x>GOAL.x1-6) p.y = clamp(p.y, PITCH.y0+12, PITCH.y1-12);
  }
  const sp=Math.hypot(p.vx,p.vy);
  if(sp>12){ p.face.x=p.vx/sp; p.face.y=p.vy/sp; }
}
/* The legs follow the ground he really covers, not the speed he would like to have: nobody runs on the spot
   against a rival or a line. And the foot that lands stays where it landed: FEET says where each drawing has
   its planted foot, and whatever is missing between that and the grass is taken up by the legs (ex, ey), never by the foot.
   Here everything is measured on the grass, in view units: x to the right, y towards you. */
const CYCLE=[()=>0, ()=>GAIT[1][0], v=>170+(v-190)*0.5, v=>Math.min(450,290+(v-350)*0.37)];           // cm of ground per cycle at each gait: jogging and running, the faster the longer the stride
const GIVE=3.5;                                     // how far the legs can give before the foot has to slide
const wayOf=(x,y)=>Math.round(Math.atan2(y,x)*8/Math.PI);                                  // sixteenths of a turn: 0 right, 4 towards you, 8 left, -4 away
const turned=(a,b)=>Math.abs(((a-b+8)%16+16)%16-8);  // how far it is from one way to another
function viewOf(way){ const w=((way+8)%16+16)%16-8, m=w>4||w<-4?1:0; return [(m?(w>0?8:-8)-w:w)+4, m]; }       // which of the nine drawn views that is, and whether it is mirrored
/* The foot that carries him in gait g seen from w: 0 left, 1 right, -1 none; where the drawing has it, from the point under his hips; and
   where it ought to be at this very moment, because a drawing lasts for a sixteenth of the stride and he does not stop meanwhile. */
function stance(p, g, w){
  const m=viewOf(w)[1], c=Math.cos(w*Math.PI/8), n=Math.sin(w*Math.PI/8), kicks=p.kickT>0, at=(p.anim+m*0.5)*STEPS, f=kicks?p.f:Math.round(at)%STEPS;      // his right foot lands at 0 and the left one at a half; mirrored, it is the other way round
  const [side,u,v]=FEET[kicks?0:g][f], k=m?-v:v, x=u*c+k*n, y=u*n-k*c, one=kicks?0:GAIT[g][0]/STEPS/CM, late=(Math.round(at)-at)*one;
  return {f, foot:side<0?-1:side^m, x, y, tx:x+c*late, ty:y+n*late, c, n, one};
}
function legs(p){
  const gx=(p.ly-p.y)*KX*kx(p.x), gy=(p.x-p.lx)*KX, d=Math.hypot(gx,gy); p.lx=p.x; p.ly=p.y;
  if(d>10){ p.foot=-1; p.ex=p.ey=0; return; }       // put somewhere else, not walked there
  const s=p.sp+=(d*CM/RT-p.sp)*0.2, g=p.gait, k=g||p.kickT>0?0.2:1; p.hx+=(gx-p.hx)*k; p.hy+=(gy-p.hy)*k; p.px-=gx; p.py-=gy;       // the planted foot stays behind while he moves on
  const want= s>(g===3?345:375)?3 : s>(g>=2?160:190)?2 : s>(g>=1?28:48)?1 : 0, cycle=CYCLE[g||want](s);
  if(p.kickT>0){ p.gait=want; p.f=clamp(Math.floor((p.kick0-p.kickT)/0.3*4),0,3); p.anim=viewOf(p.way)[1]?0.42:0.92; }       // the leg that kicked is the next to come down
  else if(!want){ p.gait=0; p.foot=-1; for(const k of ['ex','ey','rx','ry']) p[k]*=0.75; return; }
  else {
    if(!g) p.anim=p.num%2?0.62:0.12;                // off he goes, with one leg or the other
    p.anim=(p.anim+d*CM/cycle)%1;
    const a=p.turn!==undefined&&want===1?p.turn:Math.atan2(p.hy,p.hx)*8/Math.PI, off=turned(a,p.way), way=off>0.62?Math.round(a):p.way; p.turn=undefined;       // he turns only when the change is clear, or he would flicker between two views
    const fits=(g,w)=>{ const t=stance(p,g,w); return t.foot!==p.foot||Math.hypot(p.px-t.tx,p.py-t.ty)<=(g===1?1:GIVE); };             // and when the foot he stands on allows it: as a rule, with the next step
    if(!g||fits(want,way)){ p.gait=want; p.way=way; } else if(fits(g,way)) p.way=way; else if(fits(want,p.way)) p.gait=want;
    else if(off>1.2){ p.anim=((p.foot?0:0.5)+Math.min(0.5,GAIT[want][1]+0.03))%1; p.gait=want; p.way=way; }                 // in a sharp turn he springs off that foot
  }
  const t=stance(p,p.gait,p.way), h=Math.hypot(p.hx,p.hy)||1, G=GAIT[p.gait]||[0,0], half=p.kickT>0?0:Math.min(G[1],0.5)/2/CM;
  const ax2=(p.hx/h*cycle-t.c*G[0])*half, ay2=(p.hy/h*cycle-t.n*G[0])*half;           // the legs should give as much before as after the middle of a step
  if(t.foot<0){ p.rx+=(ax2-p.rx)*0.35; p.ry+=(ay2-p.ry)*0.35; p.ex+=(p.rx+t.c*t.one/2-p.ex)*0.35; p.ey+=(p.ry+t.n*t.one/2-p.ey)*0.35; }       // and they get ready for it in the air
  else {
    if(t.foot!==p.foot){ p.px=t.tx+p.rx; p.py=t.ty+p.ry; }       // it lands
    p.rx=p.px-t.tx; p.ry=p.py-t.ty;
    if(p.gait===1&&half&&(p.anim+(t.foot?0:0.5))%1<0.12){ p.rx+=(ax2-p.rx)*0.15; p.ry+=(ay2-p.ry)*0.15; }                    // a walk has no moment in the air: he does it while both feet are down
    const e=Math.max(1,Math.hypot(p.rx,p.ry)/(p.kickT>0?5:GIVE)); p.rx/=e; p.ry/=e; p.px=t.tx+p.rx; p.py=t.ty+p.ry; p.ex=p.px-t.x; p.ey=p.py-t.y;
  }
  p.f=t.f; p.foot=t.foot;
}

/* ---------- 9. PLAYERS THINKING FOR THEMSELVES ---------- */
/* the first place where he can meet the ball, or cut off whoever has it, and how long he needs */
function plan(p){
  const v=speedOf(p), o=ball.owner; let x, y, t;
  if(o){ t=Math.min(dist(p,o)/(v*1.5),0.75); x=o.x+o.vx*t; y=o.y+o.vy*t+o.dir*9*Math.min(1,dist(p,o)/60); p.eta=Math.hypot(x-p.x,y-p.y)/v + ((p.y-o.y)*o.dir<0?0.45:0); }   // chasing from behind takes longer
  else {
    const land=ball.z>2||ball.vz>40?(ball.vz+Math.sqrt(ball.vz*ball.vz+2*GRAV*ball.z))/GRAV:0;                              // when it comes down
    x=ball.x; y=ball.y; t=0;
    for(let i=0;i<4;i++){ t=Math.max(land*0.92,Math.hypot(x-p.x,y-p.y)/v); const k=Math.min(t,land)+(1-Math.exp(-ROLL*Math.max(0,t-land)))/ROLL; x=ball.x+ball.vx*k; y=ball.y+ball.vy*k; }
    p.eta=t;
  }
  p.meet.x=clamp(x,PITCH.x0-4,PITCH.x1+4); p.meet.y=clamp(y,PITCH.y0-4,PITCH.y1+4);
}
function chasers(side){                               // who gets there first, and who second
  let a=null, b=null; for(const p of side.list){ if(p.role==='GK'||p.down>0) continue; plan(p); if(!a||p.eta<a.eta){ b=a; a=p; } else if(!b||p.eta<b.eta) b=p; }
  return {first:a, second:b};
}
function tryAutoTackle(p, help){
  const c=ball.owner; if(!c || c.role==='GK' || c.side===p.side || p.cool>0 || dist(p,ball)>16) return;
  const dx=p.x-c.x, dy=p.y-c.y, front=(dx*c.face.x+dy*c.face.y)/(Math.hypot(dx,dy)||1);          // from behind it is much harder
  const k=(help!==undefined?help:brain(p).tackle)*(front>0.2?1:front>-0.5?0.7:0.3);
  if(Math.random() < (0.95+(p.team.def-c.team.tec)*0.22)*DT*3.8*k){ if(!(p!==M.control && front<-0.5 && maybeFoul(p,c,0.14))) steal(p); }
}
function take(p){
  Object.assign(ball,{owner:p,last:p,to:null,z:0,vx:0,vy:0,vz:0,cool:0.18}); p.rest=false;
  p.think=rnd(1,2.6)*brain(p).think; p.aiTx=lerp(p.x,CX,0.25); p.aiTy=p.y+p.dir*160;           // a touch and a look before he does anything with it
}
function steal(p){
  const prev=ball.owner; take(p);
  if(prev){ prev.cool=0.5; prev.vx*=0.3; prev.vy*=0.3; }
  sfx.pass();
}
function aiOnBall(p){
  const g=goalMouth(p.dir), dx=g.x-p.x, dy=g.y-p.y, dg=Math.hypot(dx,dy), B=brain(p);
  if(p.think>0){ steer(p, p.aiTx, p.aiTy, speedOf(p)); return; }
  p.think=B.think*rnd(0.7,1.3); p.aiTx=p.x; p.aiTy=g.y;      // always somewhere to run, even if he gets the ball straight back
  const o=nearestOpp(p), wing=Math.abs(dx)>170&&Math.abs(dy)<250;
  if(M.cross){ M.cross=false; const m=inTheBox(p); if(m){ highPass(p,m); return; } }
  if(dg<350 && Math.abs(dx)<Math.abs(dy)*1.7+50){              // a shot
    if(Math.random() < clamp((dg<150?0.95:0.75-dg/560)*(o.d<34?1.2:0.9),0.05,1)){ shoot(p, clamp(1.1-dg/900,0.6,1), null); return; }
  }
  if(wing && Math.random()<0.45){ const m=inTheBox(p); if(m){ highPass(p,m); return; } }                  // a cross
  const best=bestPass(p), room=Math.min(laneGap(p,p.x+dx/dg*170,p.y+dy/dg*170),90);
  if(best.m && best.s > 146+room*0.8-(o.d<46?90:0)){ laneGap(p,best.m.x,best.m.y)<17&&dist(p,best.m)>190?highPass(p,best.m):groundPass(p,best.m); return; }
  // carry it: the way with the best mix of ground gained and room
  const to=Math.atan2(dy,dx); let bs=-1e9;
  for(const t of [-1.3,-0.9,-0.45,0,0.45,0.9,1.3]){
    const x=p.x+Math.cos(to+t)*95, y=p.y+Math.sin(to+t)*95; let gap=110;
    for(const r of other(p.side).list) if(r.down<=0) gap=Math.min(gap,Math.hypot(r.x+r.vx*0.35-x,r.y+r.vy*0.35-y));
    const s=Math.cos(t)*62+gap-(x<PITCH.x0+20||x>PITCH.x1-20?90:0); if(s>bs){ bs=s; p.aiTx=p.x+Math.cos(to+t)*150; p.aiTy=p.y+Math.sin(to+t)*150; }
  }
  const a=inside(p.aiTx,p.aiTy); p.aiTx=a.x; if(Math.abs(p.aiTx-CX)>70) p.aiTy=a.y;
  steer(p, p.aiTx, p.aiTy, speedOf(p));
}
function inTheBox(p){                                 // the best placed team-mate in front of their goal
  const g=goalMouth(p.dir); let m=null, s=-1e9;
  for(const o of p.side.list){ if(o===p||o.role==='GK'||o.down>0||Math.abs(o.y-g.y)>300||Math.abs(o.x-CX)>200||dist(o,p)<90) continue;
    const v=Math.min(nearestOpp(o).d,90)-dist(o,g)*0.25+rnd(0,25); if(v>s){ s=v; m=o; } }
  return m;
}
function shape(p){                                    // without the ball and not the one who goes for it
  const t=slotPos(p), att=M.has===p.side, c=ball.owner, own=goalMouth(-p.dir); let hurry=M.box>0;
  if(att){
    if(c && c.side===p.side && c.role!=='GK' && !(M.box>0)){
      const d=dist(p,c), ahead=(p.y-c.y)*p.dir;
      if(d<330 && p.idx!==ACE && ahead<150){          // come close enough for a short pass
        const s=(p.x>c.x?1:-1), k=d<200?0.45:0.3; t.x=lerp(t.x,c.x+s*125,k); t.y=lerp(t.y,c.y+p.dir*(p.idx>3?55:-45),k);
      }
      if(p.idx>3 && p.run<=0 && ahead>-60 && d<460 && Math.random()<DT*0.35) p.run=1.7;                     // a run behind the defence
      hurry=hurry||p.run>0;
    }
  } else {
    if(c && c.role!=='GK' && (c.y-p.y)*p.dir>-14 && dist(p,c)<60+brain(p).mark*50){ p.rest=false; steer(p,p.meet.x,p.meet.y,speedOf(p)); tryAutoTackle(p); return; }       // whoever dribbles into his area is met there
    const B=brain(p); let m=null, bd=175;                                                                  // the rival who is in his area
    for(const o of other(p.side).list){ if(o.role==='GK'||o===c) continue; const d=Math.hypot(o.x-t.x,o.y-t.y); if(d<bd){ bd=d; m=o; } }
    if(m){ const dx=own.x-m.x, dy=own.y-m.y, d=Math.hypot(dx,dy)||1; t.x=lerp(t.x,m.x+dx/d*26,B.mark); t.y=lerp(t.y,m.y+dy/d*26,B.mark); }
    if((p.y-ball.y)*p.dir>-20) hurry=true;            // caught on the wrong side of the ball: back at full speed
  }
  goTo(p, t.x, t.y, hurry);
}
function aiPlayer(p, role){
  if(p.down>0) return;
  if(p.role==='GK'){ aiGK(p); return; }
  if(ball.owner===p){ aiOnBall(p); return; }
  if(role==='chase'){ p.rest=false; steer(p, p.meet.x, p.meet.y, speedOf(p)); tryAutoTackle(p); return; }
  if(role==='cover'){                                 // a few steps behind, between the ball and his goal
    const own=goalMouth(-p.dir), dx=own.x-ball.x, dy=own.y-ball.y, d=Math.hypot(dx,dy)||1, k=Math.min(78,d*0.5);
    goTo(p, ball.x+dx/d*k, ball.y+dy/d*k, true); tryAutoTackle(p); return;
  }
  shape(p);
}
function aiGK(g){
  if(g.down>0) return;
  const line=g.dir<0?PITCH.y1:PITCH.y0, out=g.dir<0?-1:1, extra=M.demo?0:g.isUser?M.lv.yours:M.lv.theirs, top=speedOf(g);
  if(g.hold>0){                                       // he has it: a moment to look, and out it goes
    g.hold-=DT; steer(g, clamp(g.x,CX-60,CX+60), line+out*34, 42);
    if(g.hold<=0){ const b=bestPass(g); if(b.m&&(b.s>105||Math.random()<0.4)) groundPass(g,b.m); else { const far=g.side.list.filter(p=>p.idx>3&&p.role!=='GK'); highPass(g,far[Math.floor(Math.random()*far.length)]); } }
    return; }
  const bx=ball.x-CX, by=Math.max(10,(ball.y-line)*out), db=Math.hypot(bx,by), c=ball.owner;
  if(ball.age<0.05){ g.errX=rnd(-1,1)*(36-g.team.def*4-extra*0.7); g.react=rnd(0.07,0.25)-extra*0.006; }          // how well and how soon he reads this one
  if(!c && ball.vy*out<-140 && ball.last && ball.last.side!==g.side && ball.age>(g.react||0)){               // a shot on its way
    const t=(ball.y-g.y)/-ball.vy, x=ball.x+ball.vx*t*0.98+(g.errX||0)*Math.min(1,t*1.6);
    if(t>0 && t<1.4 && Math.abs(x-CX)<115){
      const d=x-g.x;
      if(t<0.36 && Math.abs(d)>16){                    // he throws himself
        const far=13+g.team.def*3+extra; g.dive=Math.sign(d); g.down=0.85; g.leap=t+0.04; g.vx=clamp(clamp(d,-far,far)/t,-270,270); g.vy=0; return; }
      steer(g, x, g.y, top*0.7); return;
    }
  }
  if(!c && !M.dead && ball.z<20 && by<BOX.small*1.6 && Math.abs(bx)<BOX.smallHalf*1.3 && Math.hypot(ball.vx,ball.vy)<230){                 // loose in front of him
    plan(g); if(!players.some(p=>p!==g&&p.eta<g.eta-0.1&&p.role!=='GK')){ steer(g, g.meet.x, g.meet.y, top*1.15); return; } }
  // between the ball and the middle of the goal, further out the further away it is, and out to meet whoever comes alone
  const alone=c && c.side!==g.side && by<235 && Math.abs(bx)<190 && !g.side.list.some(p=>p!==g&&p.down<=0&&(p.y-c.y)*out<0&&Math.abs(p.x-c.x)<60);
  if(c && c.side!==g.side && dist(g,ball)<20 && Math.random()<(2.4+g.team.def*0.5+extra*0.1)*DT){ take(g); g.hold=0.9; c.cool=0.6; sfx.save(); show('¡Atajada!','',0.8); return; }       // off his feet
  const r=alone?db*clamp(1-db/420,0.42,0.68):clamp(db*0.15,16,60);
  steer(g, clamp(CX+bx/db*r*1.2,GOAL.x0-6,GOAL.x1+6), line+out*clamp(by/db*r,12,110), alone?top*1.25:db<420?top:70);
}

/* ---------- 10. USER CONTROL ----------
   Two buttons, no manual player switching.
     attack   A = shoot when in range, long ball otherwise     B = pass along the ground
     defence  A = slide (longer reach, riskier)                B = body tackle (quicker, surer)
   A pass goes to the team-mate the wheel points at, and the arrow shows which one that is.
   What you press while a pass is on its way to your player is kept, and he does it with his first touch. */
let prevPass=false, prevShoot=false, early=null;          // early: what is being kept, {p: for whom, low: a pass along the ground}
const coming=p=> !ball.owner&&ball.to===p;
function pointing(){ const s=axis(); return s.d>0.25&&!M.demo?{x:s.y/s.d,y:-s.x/s.d}:null; }      // right on screen is -y, down is +x (near touchline)
function passTarget(p){
  const aim=pointing(), b=bestPass(p,aim);
  if(!(M.mate && passValue(p,M.mate,aim)>b.s-26)) M.mate=b.m;                                       // the arrow does not jump about
  return M.mate;
}
function longTarget(p){
  const aim=pointing(); let m=inTheBox(p), s=m?150:-1e9;
  for(const o of p.side.list){ const d=dist(p,o); if(o===p||o.role==='GK'||o.down>0||d<150||d>820) continue;
    const v=clamp((o.y-p.y)*p.dir,-100,520)*0.45+Math.min(nearestOpp(o).d,140)*0.8+(aim?((o.x-p.x)*aim.x+(o.y-p.y)*aim.y)/d*190:0); if(v>s){ s=v; m=o; } }
  return m;
}
function inShootRange(p){
  const g=goalMouth(p.dir), dx=Math.abs(p.x-CX), dy=Math.abs(g.y-p.y);
  return Math.hypot(dx,dy) < 370 && dx < dy*1.8+60;
}
function userPass(p, low){
  const m=low?passTarget(p):longTarget(p);
  if(m){ low?groundPass(p,m):highPass(p,m); return; }
  kick(p, (CX-p.x)*0.001, p.dir, low?300:400, low?10:150); sfx.kick();
}
function knockLoose(by, victim){
  const a=Math.atan2(by.face.y, by.face.x)+rnd(-0.6,0.6);
  ball.owner=null; ball.last=by; ball.to=null; ball.cool=0.16;
  ball.vx=Math.cos(a)*150; ball.vy=Math.sin(a)*150; ball.vz=26;
  if(victim){ victim.down=0.75; victim.vx=victim.vy=0; }
  sfx.save();
}
function maybeFoul(by, victim, prob){
  if(Math.random() >= prob*(M.weather==='lluvia'?1.35:1)) return false;
  const team=other(by.side);
  if(victim){ victim.down=0.9; victim.vx=victim.vy=0; }
  setDead('freekick', team, victim?victim.x:ball.x, victim?victim.y:ball.y);
  show('Falta', 'Tiro libre para '+team.team.short, 1.5);
  return true;
}
function userControl(near){
  const side=M.home, c=near.first;
  // control always sits with whoever has the ball, is about to get it, or is nearest to it
  if(ball.owner && ball.owner.side===side && ball.owner.role!=='GK') M.control=ball.owner;
  else if(!ball.owner && ball.to && ball.to.side===side && ball.to.role!=='GK') M.control=ball.to;
  else if(c && (M.control.down>0 || c.eta<M.control.eta-0.22)) M.control=c;                         // with a margin, so that it cannot flicker
  const p=M.control; if(early && (early.p!==p || !coming(p)&&ball.owner!==p)) early=null;              // it was cut out on the way
  if(M.dead && M.dead.taker===p){ prevPass=IN.pass(); prevShoot=IN.shoot(); return; }               // he walks to the ball by himself
  const s=axis(), a={x:s.y, y:-s.x, d:s.d}, B=IN.pass(), A=IN.shoot();
  M.idle = s.d<0.05 && !A && !B && !early ? M.idle+RT : 0;
  if(p.down>0){ prevPass=B; prevShoot=A; return; }
  if(M.demo || M.idle>(M.lv.help>1.2?0.8:2.5)){ prevPass=prevShoot=false; aiPlayer(p, M.has===side&&!ball.owner||ball.owner&&ball.owner.side!==side||p===c?'chase':'shape'); return; }     // nobody touching the controls
  if(coming(p) && p.slide<=0){                          // a pass is on its way: he goes to meet it
    if(ball.age>0.12){ if(B && !prevPass) early={p,low:true}; else if(A && !prevShoot) early={p,low:false}; }      // a double tap on the pass before does not count
    passTarget(p); steer(p, p.meet.x, p.meet.y, speedOf(p)); prevPass=B; prevShoot=A; return;
  }
  p.rest=false;
  if(p.slide<=0 && p.charge<=0){ if(a.d>0.05) accelTo(p, a.x*speedOf(p), a.y*speedOf(p)); else accelTo(p,0,0); }

  if(ball.owner===p){                                   // ---- attacking ----
    passTarget(p);                                      // keeps the arrow up to date
    const low=B&&!prevPass||early&&early.low, high=A&&!prevShoot||early&&!early.low; early=null;
    if(low) userPass(p, true);
    else if(high){ if(inShootRange(p)) shoot(p, 1, a.d>0.2?a:null); else userPass(p, false); }
  }else if((A && !prevShoot || B && !prevPass) && p.cool<=0){        // ---- defending ----
    const t=ball.owner||ball, d=dist(p,t), to=d<95&&d>1?{x:(t.x+(t.vx||0)*0.1-p.x)/d,y:(t.y+(t.vy||0)*0.1-p.y)/d}:p.face;      // towards the ball when it is within reach
    const v=A&&!prevShoot?(M.weather==='lluvia'?215:260):300; if(v===300){ p.charge=0.30; p.cool=0.8; } else { p.slide=0.45; p.cool=1.05; }       // B: body tackle, A: slide
    p.vx=to.x*v; p.vy=to.y*v;
  }
  if(p.slide<=0 && p.charge<=0) tryAutoTackle(p, M.lv.help);
  // contact: neither move hands you the ball, you still have to collect it
  if(p.slide>0 || p.charge>0){
    const reach = p.slide>0 ? (M.weather==='lluvia'?17:21) : 16, carrier=ball.owner;
    if(carrier && carrier.role!=='GK' && carrier.side!==side && dist(p,carrier)<reach){
      const behind=(p.x-carrier.x)*carrier.face.x+(p.y-carrier.y)*carrier.face.y<-6;          // from behind he hardly sees the ball
      if(Math.random()<M.lv.duel*(behind?0.6:1)){ knockLoose(p, p.charge>0?carrier:null); p.slide=Math.min(p.slide,0.12); }
      else { if(!maybeFoul(p, carrier, (p.slide>0?0.2:0.11)*(behind?1.6:1))) p.cool=1.1; p.slide=Math.min(p.slide,0.2); p.vx*=0.35; p.vy*=0.35; }        // beaten: the rival is gone
      p.charge=0;
    } else if(!ball.owner && dist(p,ball)<reach && ball.cool<=0 && ball.z<16) take(p);                // sliding onto a loose ball is fine
  }
  prevPass=B; prevShoot=A;
}

/* ---------- 11. RULES ---------- */
function setDead(type, side, x, y){
  Object.assign(ball,{x:clamp(x,PITCH.x0-6,PITCH.x1+6),y:clamp(y,PITCH.y0-6,PITCH.y1+6),z:0,vx:0,vy:0,vz:0,owner:null,to:null,cool:0.35});
  let best=null,bd=1e9;
  for(const p of side.list){ if((p.role==='GK')!==(type==='goalkick')||p.down>0) continue;
    const d=dist(p,ball); if(d<bd){bd=d;best=p;} }
  M.dead={type, side, taker:best||side.list[3], t:type==='corner'?2:0.9}; M.has=side; M.box=type==='corner'?4.2:0;
  const label={throwin:'Saque de banda', corner:'Tiro de esquina', goalkick:'Saque de meta', freekick:'Tiro libre'}[type];
  show(label, side.team.short, 1.0);
  sfx.whistle();
}
function scoreGoal(scoringSide){
  const i = scoringSide===M.home?0:1;
  M.score[i]++; sfx.goal();
  M.scorer=scoringSide;
  const near=scoringSide.list.filter(p=>p.role!=='GK').sort((a,b)=>dist(a,ball)-dist(b,ball))[0];
  M.hero=ball.last && ball.last.side===scoringSide && ball.last.role!=='GK' ? ball.last : near;
  M.phase='goal'; M.pt=3.4;
  show('¡GOOOL!', 'de '+scoringSide.team.short, 1.4, 'gol');       // then the celebration can be seen
  M.nextKick = other(scoringSide);
}
function keeperSaves(g){                                // the ball has just crossed his line: does he get to it?
  if(ball.owner || (ball.cool>0 && ball.last===g) || (ball.py-g.y)*(ball.y-g.y)>0 || Math.abs(ball.y-ball.py)<0.4) return false;
  const x=lerp(ball.px, ball.x, clamp((g.y-ball.py)/((ball.y-ball.py)||1),0,1)), d=Math.abs(x-g.x), flying=g.down>0, reach=(flying?22:17)-(ball.z>30?6:0);
  if(d>reach || ball.z>50 || (flying&&g.leap<=-0.1)) return false;
  const spd=Math.hypot(ball.vx,ball.vy), out=g.dir<0?-1:1;
  if(spd>330 && Math.random()<(flying?0.8:0.45)){       // pushed away: round the post if it was going in the corner, or back into play
    const s=x<g.x?-1:1; ball.last=g; ball.to=null; ball.cool=0.25; ball.vz=70; ball.x=x; ball.y=g.y;
    if(Math.abs(x-CX)>30 && Math.random()<0.6){ const tx=CX+Math.sign(x-CX)*100, ty=(g.dir<0?PITCH.y1:PITCH.y0)-out*4, L=Math.hypot(tx-x,ty-g.y)||1; ball.vx=(tx-x)/L*300; ball.vy=(ty-g.y)/L*300; ball.vz=30; }
    else { ball.vx=s*rnd(110,220); ball.vy=out*rnd(90,190); }
    if(!flying){ g.down=0.5; g.dive=s; g.leap=0; }
  } else { take(g); ball.x=g.x; ball.y=g.y; g.hold=flying?1.3:0.9; }
  sfx.save(); show('¡Atajada!','',0.8); return true;
}
function updateBall(){
  if(ball.cool>0) ball.cool-=DT;
  ball.age+=DT; ball.px=ball.x; ball.py=ball.y;          // where it was a moment ago, for saves and goals
  if(ball.owner){
    const o=ball.owner, bob=o.role==='GK'?0:Math.sin(o.anim*Math.PI*4)*1.4;
    ball.x=o.x+o.face.x*(10+bob); ball.y=o.y+o.face.y*(10+bob)+2;
    ball.z=0; ball.vx=ball.vy=ball.vz=0;
    if(M.phase==='play' && o.role!=='GK' && ball.x>GOAL.x0 && ball.x<GOAL.x1){     // walking it in is a goal too
      if(ball.y<PITCH.y0) scoreGoal(attackingTop()); else if(ball.y>PITCH.y1) scoreGoal(attackingBottom());
    }
    return;
  }
  const air = ball.z>1;
  ball.x+=ball.vx*DT; ball.y+=ball.vy*DT;
  ball.vz-=GRAV*DT; ball.z+=ball.vz*DT;
  if(ball.z<=0){ ball.z=0; if(ball.vz<-40){ ball.vz=-ball.vz*0.42; } else ball.vz=0; }
  const fr = Math.exp(-(air?0.12:ROLL)*DT);
  ball.vx*=fr; ball.vy*=fr;
  if(Math.hypot(ball.vx,ball.vy)<6){ ball.vx*=0.9; ball.vy*=0.9; }
  if(ball.to && ball.age>3) ball.to=null;
  if(keeperSaves(M.home.gk) || keeperSaves(M.away.gk)) return;
  // goals and woodwork (where exactly it crossed the line)
  for(const [line,side] of [[PITCH.y0,attackingTop()],[PITCH.y1,attackingBottom()]]){
    if((ball.py-line)*(ball.y-line)>0 || ball.py===ball.y || (ball.py-CY)*(ball.y-line)<0) continue;      // only from the pitch outwards
    const x=lerp(ball.px, ball.x, clamp((line-ball.py)/(ball.y-ball.py),0,1));
    if(ball.z<GOAL.barZ+3 && Math.min(Math.abs(x-GOAL.x0),Math.abs(x-GOAL.x1))<4.5){ sfx.post(); ball.y=line-(ball.y-line); ball.vy*=-0.55; ball.vx=(x-CX>0?1:-1)*rnd(-120,60); ball.to=null; return; }
    if(x>GOAL.x0 && x<GOAL.x1 && ball.z<GOAL.barZ){ scoreGoal(side); return; }
  }
  if(M.phase!=='play') return;
  // out of play
  const lastSide = ball.last?ball.last.side:M.home, rival = other(lastSide);
  if(ball.x<PITCH.x0-4 || ball.x>PITCH.x1+4){ setDead('throwin', rival, clamp(ball.x,PITCH.x0+4,PITCH.x1-4), clamp(ball.y,PITCH.y0+14,PITCH.y1-14)); return; }
  for(const [line,out,atk] of [[PITCH.y0,-1,attackingTop()],[PITCH.y1,1,attackingBottom()]]){
    if((ball.y-line)*out<=6) continue;
    if(lastSide===atk) setDead('goalkick', other(atk), CX+Math.sign(ball.x-CX)*50, line-out*48);
    else setDead('corner', atk, ball.x<CX?PITCH.x0+8:PITCH.x1-8, line-out*10);
    return;
  }
  if(M.dead || ball.cool>0) return;                       // a restart belongs to the team that won it
  // whoever is next to it
  let p=null, bd=14; for(const o of players){ if(o.down>0||o.cool>0) continue; const d=dist(o,ball)-(o===ball.to?4:0); if(d<bd){ bd=d; p=o; } }
  if(!p) return;
  const spd=Math.hypot(ball.vx,ball.vy), mine=ball.last&&p.side===ball.last.side, g=goalMouth(p.dir);
  if(ball.z>=18){                                         // too high for the feet: a header, at goal or away from it
    if(p.role==='GK' || ball.z>44 || ball.vz>0) return;
    const dg=dist(p,g), own=goalMouth(-p.dir); p.jump=0.4; p.cool=0.35;
    if(dg<270 && Math.abs(p.x-CX)<170){ head(p, CX+rnd(-85,85)-p.x, g.y-p.y, 360, rnd(-20,60)); ball.cool=0.06; sfx.kick(); }
    else if(dist(p,own)<330){ head(p, rnd(-0.9,0.9), p.dir, 300, 150); sfx.pass(); }
    return;
  }
  if(p.role==='GK'){ if(spd<330){ take(p); p.hold=0.9; } return; }
  if(mine ? spd<540 : Math.random() < clamp(0.35+brain(p).read*0.55-(spd-240)/900,0.12,0.95)) take(p);
  else { p.cool=0.4; if(spd>260 && Math.random()<0.55){ const a=Math.atan2(ball.vy,ball.vx)+rnd(-0.9,0.9); ball.vx=Math.cos(a)*spd*0.5; ball.vy=Math.sin(a)*spd*0.5; ball.vz=60; ball.last=p; ball.to=null; ball.cool=0.2; sfx.save(); } }        // off his shin, or straight past him
}

/* ---------- 12. MATCH UPDATE ---------- */
function updateMatch(){
  if(msgT>0 && (msgT-=RT)<=0) hideMsg();
  if(M.phase==='sede'){                                  // first a look at the ground; any button goes on
    const A=IN.shoot()||IN.pass(); if(A&&!prevShoot) M.pt=0; prevShoot=prevPass=A; M.pt-=RT;
    for(const p of players) legs(p);
    if(M.pt>0) openingShot(); else { M.phase='kickoff'; M.pt=1.8; sfx.whistle(); show('Atacás hacia la '+attackWord(),'',2.2); }
    return;
  }
  if(M.phase==='kickoff'){
    M.pt-=RT;
    if(M.pt<=0){ M.phase='play'; take(M.kickSide.list[1+ACE]); }
    else { for(const p of players){ integrate(p); legs(p); } cameraUpdate(); return; }
  }
  if(M.phase==='goal'){
    M.pt-=RT;
    if(!ball.owner){                                   // the net stops the ball
      ball.x+=ball.vx*DT; ball.y+=ball.vy*DT; ball.vz-=GRAV*DT; ball.z=Math.max(0,ball.z+ball.vz*DT);
      if(ball.y<PITCH.y0-22||ball.y>PITCH.y1+22){ ball.y=clamp(ball.y,PITCH.y0-22,PITCH.y1+22); ball.vx*=0.8; }
      ball.x=clamp(ball.x,GOAL.x0+5,GOAL.x1-5);
    }
    let i=0; for(const p of players){                    // his team-mates run to the scorer, the others stop where they are
      if(p.side===M.scorer && p.role!=='GK' && p!==M.hero && i<6 && dist(p,M.hero)<620){ i++; steer(p, M.hero.x+Math.cos(i*1.05)*31, M.hero.y+Math.sin(i*1.05)*31, speedOf(p)); }
      else accelTo(p,0,0);
      integrate(p); legs(p);
    }
    if(M.pt<=0){ resetPositions(M.nextKick); M.phase='kickoff'; M.pt=1.6; }
    cameraUpdate(); return;
  }
  if(M.phase==='half'){
    M.pt-=RT;
    if(M.pt<=0){
      if(M.half===4){ startPens(); return; }
      M.half++; M.clock=0; swapEnds(); resetPositions(M.half%2?M.home:M.away);
      M.phase='kickoff'; M.pt=2.2; sfx.whistle(); show(['Segundo tiempo','Tiempo extra','Segundo tiempo extra'][M.half-2], 'Ahora atacás hacia la '+attackWord(), 2.2); }
    return;
  }
  if(M.phase==='ft'){ M.pt-=RT; if(M.pt<=0) finishMatch(M.score[0]>M.score[1]); return; }
  if(M.phase==='pens'){ updatePens(); return; }

  if(M.box>0 && (!M.kicker || ball.owner!==M.kicker)){ M.box-=DT; M.kicker=null; }        // they wait in front of the goal until the corner is taken
  if(M.dead){                                            // somebody walks to the ball and puts it back in play
    M.dead.t-=DT;
    const tk=M.dead.taker; steer(tk, ball.x, ball.y, speedOf(tk));
    if((M.dead.t<=0 && dist(tk,ball)<26) || M.dead.t<-3){
      const corner=M.dead.type==='corner'; M.cross=corner&&(tk.side!==M.home||M.demo); M.kicker=corner?tk:null; M.dead=null; take(tk);
      if(tk.role==='GK') tk.hold=0.5;                    // or he would stand there holding it
    }
  }
  if(ball.owner) M.has=ball.owner.side; else if(ball.to) M.has=ball.to.side;

  const near=[chasers(M.home),chasers(M.away)];
  userControl(near[0]);
  for(const p of players){
    const {first,second}=near[p.side===M.home?0:1], c=ball.owner;
    if((p===M.control && p.role!=='GK') || (M.dead && p===M.dead.taker)){ /* the thumbs, or walking to the ball */ }
    else {
      let role='shape';
      if(M.dead){ /* everybody back to his place */ }
      else if(c ? c.side!==p.side : ball.to ? ball.to===p || (ball.to.side!==p.side && ball.age>(1-brain(p).read)*0.55) : true){
        if(p===first || p===ball.to) role='chase';
        else if(p===second && c) role=(p.isUser&&M.lv.help>1.2)||dist(c,goalMouth(-p.dir))<330?'chase':'cover';         // two at once near the goal
      }
      aiPlayer(p, role);
    }
    integrate(p);
  }
  for(let i=0;i<players.length;i++) for(let j=i+1;j<players.length;j++){           // nobody walks through anybody
    const a=players[i], b=players[j], dx=b.x-a.x, dy=b.y-a.y, d=Math.hypot(dx,dy);
    if(d>0 && d<13){ const push=(13-d)/2; a.x-=dx/d*push; a.y-=dy/d*push; b.x+=dx/d*push; b.y+=dy/d*push; }
  }
  for(const p of players) legs(p);
  updateBall();
  cameraUpdate();

  if(M.phase!=='play') return;
  M.clock+=RT;
  if(M.clock>=periodLen()){                              // a draw that has to be settled goes on: extra time, all of it, and then penalties
    const level=M.score[0]===M.score[1], on=M.half%2===1||(M.knockout&&level);
    M.phase=on?'half':'ft'; M.pt=2.4; sfx.whistle();
    if(!on) show('Final del partido','',2.4); else if(M.half%2) show(M.half===1?'Medio tiempo':'Cambio de lado','',2.4);
    else show('Empate '+M.score.join(' a '),M.half===2?'Se juega tiempo extra':'Se define en penales',2.4);
  }
}
const LOOK=4.2;                                          // seconds of opening shot
function openingShot(){                                  // along the stand to the middle, and then down to the pitch
  const t=1-M.pt/LOOK, ease=v=>{ v=clamp(v,0,1); return v*v*(3-2*v); };
  cam.x=LEN/2-380*(1-ease(t/0.76)); cam.y=lerp(-SHOT,camClampY(CX),ease((t-0.76)/0.24));
}
function cameraUpdate(){                                 // follows the ball, and shows a little more of where the play is going
  const f=M.phase==='goal'&&M.pt<=2.2?M.hero:ball, o=ball.owner, ahead=M.phase!=='play'||!o||o.role==='GK'?0:-o.dir*W*0.13;
  cam.x=lerp(cam.x, camClamp(ax(f.y)+ahead-(o||M.phase!=='play'?0:ball.vy*0.2*KX)), 0.09);
  cam.y=lerp(cam.y, camClampY(f.x), 0.09);
}
function finishMatch(won){
  M.over=true; M.won=won;
  if(M.demo) startDemo(); else matchEnded();
}

/* ---------- 13. PENALTY SHOOTOUT (played, not simulated) ----------
   Tap a side of the goal, or aim with the stick or arrows and press A.
   When the other side kicks you are the keeper and dive the same way.      */
function startPens(){
  M.phase='pens';
  pens={a:[], b:[], turn:0, phase:'ready', t:1.0, dir:0, kdir:0, sel:0,
        anim:0, res:null, done:false, winner:null};
  show('Penales','',1.0); sfx.whistle();
}
const PEN_KICK=0.32, PEN_FLY=0.42;                   // seconds of run-up, and of flight
function penUserKicks(){ return pens.turn%2===0; }
function penResolve(){
  const userKicks=penUserKicks();
  const gkTeam = userKicks ? M.away.team : M.home.team;
  const shTeam = userKicks ? M.home.team : M.away.team;
  let scored;
  if(pens.kdir===pens.dir) scored = Math.random() < 0.22 + (5-gkTeam.def)*0.04 + shTeam.atk*0.02;
  else scored = Math.random() < 0.94;
  pens.res=scored;
}
function penSettled(){
  const ga=pens.a.filter(Boolean).length, gb=pens.b.filter(Boolean).length;
  const na=pens.a.length, nb=pens.b.length, rem=n=>Math.max(0,5-n);
  if(na<=5 && nb<=5 && (ga>gb+rem(nb) || gb>ga+rem(na))) return ga>gb?0:1;
  if(na>=5 && nb>=5 && na===nb && ga!==gb) return ga>gb?0:1;
  return null;
}
function penPick(side){
  if(!pens || pens.phase!=='aim') return;
  const other=[-1,0,1][Math.floor(Math.random()*3)];
  if(penUserKicks()){ pens.dir=side; pens.kdir=other; } else { pens.kdir=side; pens.dir=other; }
  penResolve();
  pens.phase='anim'; pens.t=1.95; pens.anim=0;
}
function updatePens(){
  pens.t-=DT;
  if(pens.done){ if(pens.t<=0) finishMatch(pens.winner===0); return; }
  if(pens.phase==='ready'){
    if(pens.t<=0){ pens.phase='aim'; pens.t=5.0; pens.sel=0; pens.res=null; }
    prevShoot=IN.shoot(); return;
  }
  if(pens.phase==='aim'){
    const st=axis();
    pens.sel = st.x>0.35 ? 1 : (st.x<-0.35 ? -1 : 0);
    const A=IN.shoot();
    if((A && !prevShoot) || (pens.t<=0 && !penUserKicks())) penPick(pens.sel);
    prevShoot=A; return;
  }
  if(pens.phase==='anim'){
    const at=s=>pens.anim<s&&pens.anim+DT>=s;
    if(at(PEN_KICK)) sfx.kick();
    if(at(PEN_KICK+PEN_FLY)){ (penUserKicks()?pens.a:pens.b).push(pens.res); pens.res?sfx.goal():sfx.save(); }
    pens.anim+=DT;
    if(pens.t<=0){
      const w=penSettled();
      if(w!==null){ pens.done=true; pens.winner=w; pens.t=2.4; return; }           // the last kicker and the last keeper stay in the picture
      pens.turn++; pens.phase='ready'; pens.t=1.0;
    }
    prevShoot=IN.shoot();
  }
}
