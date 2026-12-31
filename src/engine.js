/* ---------- 5. GAME STATE ---------- */
let halfLen=120;             // seconds per half: with the keepers of LEVELS, about four goals in an even match
const PERIODS=[30,60,90,120,180];
const LADDER=[[0,'Fácil'],[0.75,'Intermedio'],[1,'Normal'],[2,'Difícil'],[3,'Experto']], DIFFS=Object.fromEntries(LADDER);       // a row of LEVELS each, or a point between two
let diff=1;
let tie=1;                   // a drawn friendly: 1, extra time and penalties; 0, it stays a draw
const MINUTES=[[0,45],[45,45],[90,15],[105,15]];            // the periods of a match: the minute each one starts at and how many it lasts. The last two are extra time
const periodLen=()=>M.rescue?M.rescue.secs:M.half<3?halfLen:Math.max(20,halfLen/3);  // and the seconds it takes to play it
/* How the other team plays at each level. In between, everything is a blend, so a cup can climb in small steps.
   speed: how fast they run    tackle: how often they win a duel    think: seconds between decisions
   wild: how far off their shots go    read: how soon they see a pass and cut it out    mark: how close they stay to your players
   theirs, yours: extra reach of each keeper    steady: how far off your shots go
   help: how often your player wins the ball just by getting close, without pressing anything
   duel: how often he wins it when you do press: the other times the rival sees him come and takes it away
   tell: seconds that a tackle of theirs takes to get to the ball, which is what you have to dodge it
   In a penalty. guess: how often their goalkeeper goes to the right side    late: how often he waits to see it    slip: how far off he can be
   glove: how much your goalkeeper covers    nerve: how hard and how near the post they kick, how little it shows, and whether they see where you go
   and the side you leave open. Also how close to the middle their goalkeeper stays */
const LEVELS=[
  {speed:0.84, tackle:0.35, think:0.47, wild:46, read:0.20, mark:0.25, theirs:-15, yours:3,   steady:0.7, help:1.9,  duel:0.90, tell:0.62, guess:0.44, late:0.15, slip:24,   glove:20,   nerve:0},
  {speed:0.99, tackle:0.92, think:0.23, wild:16, read:0.68, mark:0.64, theirs:-2,  yours:-2,  steady:1.0, help:0.55, duel:0.60, tell:0.47, guess:0.58, late:0.30, slip:13,   glove:15,   nerve:0.4},
  {speed:1.03, tackle:1.10, think:0.18, wild:12, read:0.82, mark:0.82, theirs:1,   yours:-3,  steady:1.1, help:0.4,  duel:0.52, tell:0.41, guess:0.68, late:0.38, slip:9.5,  glove:13,   nerve:0.7},
  {speed:1.09, tackle:1.40, think:0.13, wild:4,  read:1.00, mark:1.00, theirs:4,   yours:-6,  steady:1.2, help:0.25, duel:0.45, tell:0.35, guess:0.78, late:0.48, slip:6,    glove:11.5, nerve:1}
];
const MATES={speed:1, tackle:0.7, tell:0.42, think:0.23, wild:16, read:0.60, mark:0.60};      // your own team-mates are the same at every level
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
let M=null, players=[], ball=null, cam={turn:0,lens:1000,up:0}, pens=null;          // cam: how much it is turned to one side, how long its lens is, and how much lower than usual everything is in the picture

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
/* What one man can do that the rest cannot, and everybody sees who he is by the mark over his head. The striker of each club is its star: he runs more and finishes better. Two more have one of these:
     fast    a winger who outruns the rest, and how much
     bend    a 10 whose shots bend: how much more than those of others, with the wheel. When the machine has him, curl is how much his bend, and late, how much later the goalkeeper sees where they go
     reach   a defender who gets to balls that nobody else would: how much further his foot goes
     fly     a goalkeeper who flies: how much further */
const GIFT={fast:1.1, bend:1.5, curl:200, late:0.2, reach:6, fly:4};
function makeSide(team, dir, isUser, form){
  const side={team, dir, isUser, list:[], kit:Object.assign({}, team.kit), way:EASY, rush:0};
  const add=(role,num)=>{ const ace=num===9, p={team,dir,isUser,role,idx:0,num,side,name:team.men[num-1],ace,gift:ace?'star':team.gifts[num]||'',x:CX,y:CY,vx:0,vy:0,face:{x:0,y:dir},
      slide:0,charge:0,down:0,cool:0,think:0,hold:0,kickT:0,hop:0,wall:0,lost:0,trick:0,burst:0,        // clocks of what he is doing. wall: he has just given a short pass and goes on running, to get it back; lost: a rival has gone past him; trick: until his next feint; burst: a sprint after a ball he has pushed ahead
      lunge:null,feint:null,low:null,course:{x:0,y:dir},                                 // going for the ball, or taking it away from whoever does; on the grass, sliding or getting up (goDown); and which way he has been running, a moment behind his face
      act:null,air:null,will:null,fed:null,                                              // a finish in the air, or a move of the goalkeeper: under way, planned, whether the machine wants one; and who gave him the ball
      rest:false,pace:0,run:0,meet:{x:CX,y:CY},eta:9,                                    // what he is up to when nobody steers him
      anim:Math.random(),gait:0,sp:0,hx:-dir,hy:0,lx:CX,ly:CY,way:dir<0?0:8,f:0,foot:-1,px:0,py:0,rx:0,ry:0,ex:0,ey:0,kick0:0,step:null,stepT:0}; side.list.push(p); return p; };       // his legs
  side.gk=add('GK',1); for(let n=2;n<12;n++) add('OUT',n); lineUp(side,form);
  return side;
}
function lineUp(side, form){                            // each one to his place, before a match or in the middle of one. at: which one it is, back: whether he is a defender
  FORMS[form].forEach((s,i)=>{ const p=side.list.find(p=>p.num===s[2]); p.idx=i; p.at=s; p.back=s[1]<0.3; });
  side.list.sort((a,b)=>(b===side.gk)-(a===side.gk)||a.idx-b.idx); side.form=form;
}
const other=side=> side===M.home?M.away:M.home;
/* What a team is like when the machine has it: plays, in teams.js. The score changes some of them in the second half (all: 1 everybody goes forward, -1 nobody does).
   Yours has no ideas of its own: they are for you to have */
const EASY={press:0, wide:0, long:0, cross:0, late:0, all:0};
function temper(side){
  const w=side.isUser&&!M.demo?EASY:{...EASY,...side.team.plays}, i=side===M.home?0:1, up=M.score[i]-M.score[1-i];
  return M.half<2||up*w.late>=0?w:w.late>0?{...w,press:0.4,all:1}:{...w,press:-1,all:-1};
}
/* And which of the three who are furthest forward each defender keeps an eye on, when the ball only comes long: the nearest one */
function watchmen(){
  for(const s of [M.home,M.away]){ const free=s.list.filter(p=>p.back); for(const p of s.list) p.watch=null; for(const o of other(s).list.slice(-3)){ const p=free.sort((a,b)=>Math.abs(a.at[0]+o.at[0]-1)-Math.abs(b.at[0]+o.at[0]-1))[0]; if(p){ p.watch=o; free.shift(); } } }
}
const brain=p=> p.isUser?MATES:M.lv;
/* where a player belongs. The block follows the ball: wide and deep with it, narrow and behind it without it */
const limit=w=>w.press<0?1+w.press*0.45:9;              // how far from their own goal they go after it, those who wait: 0 to 1
const joins=p=>JOIN[p.side.form]&&p.at[1]>0.4&&p.num!==9?0.13:0;          // and with five at the back, the two on the wings and the 10 go up when their side has the ball: otherwise the 9 would be on his own
const comesOut=p=>!p.isUser&&p.back&&p.num===6&&!HOLD[p.side.form]?0.23*clamp(1.5-Math.abs(ball.x-CX)/300,0,1):0;          // the machine's centre back to spare, the one in the middle, comes out to meet a ball that is in the middle too: whoever plays goes for it with his own. If the sheet of the formation says so he stays, and that is its price
const NEAR=[[-60,72],[42,96],[-12,150],[115,112],[-135,122],[24,235]];          // places in front of a goal for a corner: across, out from the line
function slotPos(p){
  const [sx,sy]=p.at, w=p.side.way, L=PITCH.y1-PITCH.y0, Wd=PITCH.x1-PITCH.x0, att=M.has===p.side;
  if(M.box>0 && p.idx>=(att?4:1)){                 // a corner: everybody in front of the goal
    const [cx,cy]=NEAR[(p.idx+2)%6], end=att===(p.dir<0)?PITCH.y0:PITCH.y1, out=end===PITCH.y0?1:-1; return {x:CX+cx+(att?0:8), y:end+out*(cy-(att?0:18))};
  }
  const prog=p.dir<0?(PITCH.y1-ball.y)/L:(ball.y-PITCH.y0)/L;                    // 0 own goal, 1 the other
  const fy=clamp((att?(sy+joins(p))*0.62+prog*(sy<0.45?0.55+Math.min(0,w.press)*0.25:0.55)-0.02:(sy+comesOut(p))*0.55+Math.min(prog,limit(w))*0.52-0.12+Math.max(0,w.press)*0.1)+(p.run>0?0.13:0)+w.all*0.07,0.06,0.93), fx=p.dir<0?sx:1-sx;
  const x=CX+(fx-0.5)*Wd*(att?0.96+w.wide*0.12:0.66+w.wide*0.1)+(ball.x-CX)*(att?0.16-w.wide*0.06:0.42-w.wide*0.14);
  return {x:clamp(x,PITCH.x0+22,PITCH.x1-22), y:p.dir<0?PITCH.y1-fy*L:PITCH.y0+fy*L};
}
function newMatch(home, away, knockout, level, demo, step, host, saving, where){          // knockout: a draw has to be settled; host: whose ground it is, the user's unless he is the visitor; saving: a match that is nearly over, one of RESCUES; where: the ground of somebody else, when it is nobody's of the two
  M={host:host||home, where:where||host||home, ground:groundOf(where||host||home), home:makeSide(home,-1,true,demo?home.form:home.line), away:makeSide(away,1,false,away.form),
     score:[0,0], clock:0, half:1, knockout:!!knockout, lv:levelAt(level+(step||0)),
     phase:'kickoff', pt:2.4, over:false, dead:null, box:0, idle:0, demo:!!demo, scorer:null, has:null, mate:null,
     next:null, mine:false, tried:[], triedT:0, flash:0,                                  // who the third button would give you, whether it is you who chooses, and the ones you have just been through
     news:'',                                                                            // what the score has just done to the other team, to be told
     had:0,                                                                              // for a moment after losing the ball the third button changes nobody: whoever presses it then wanted a feint, and came late
     wise:0,                                                                             // how much of what you play goes long: rivals who have seen it a few times in a row wait for it
     heat:0, chance:false, spare:0.8, shake:0, bits:[], goals:[], saved:-9,                             // how near a goal is; what flies about; the goals, to be told afterwards; when a keeper last let one go
     weather:demo?'seca':(Math.random()<0.2?'lluvia':(Math.random()<0.25?'sintética':'seca'))};
  if(saving) Object.assign(M,{rescue:saving, half:2, score:saving.score.slice(), weather:saving.rain?'lluvia':'seca'});
  if(M.ground.cesped&&M.weather!=='lluvia') M.weather=M.ground.cesped==='sintetico'?'sintética':'seca';       // a ground that is known has the turf it has
  if(M.where.ground&&!demo&&!saving){ M.phase='sede'; M.pt=LOOK; }
  players=M.home.list.concat(M.away.list);
  buildPal(M.home); buildPal(M.away);
  const own=M.host===M.home.team?M.home:M.away, guest=other(own);
  if(kitClash(own.kit.shirt, guest.kit.shirt)){            // visitor changes strip
    const k=guest.kit, base=guest.team.kit, light=lumOf(base.away||base.alt)>150;
    k.shirt=base.away||base.alt; k.alt=base.shirt; k.shorts=k.shirt; k.num=!base.away?base.shirt:!light?'#ffffff':lumOf(base.shirt)>150?'#14213d':base.shirt; if(base.away&&k.pattern!=='sash') k.pattern='solid';
    if(kitClash(k.shirt, own.kit.shirt)){ k.shirt='#f2f2f2'; k.alt=base.shirt; k.shorts='#f2f2f2'; k.num=base.shirt; }
    buildPal(M.home); buildPal(M.away);
  }
  ball={x:CX,y:CY,z:0,vx:0,vy:0,vz:0,owner:null,last:null,to:null,age:9,cool:0,px:CX,py:CY};
  M.control=M.home.list[1+ACE]; watchmen();
  resetPositions(M.score[0]>M.score[1]?M.away:M.home);
  zoom(1); pointAt(ball);
  pens=null; msgT=0; drop(SPR.values()); SPR.clear(); KITS.clear(); if(demo) setTimeout(()=>{ if(M.demo) paintStadium(); },300); else paintStadium(); if(M.phase==='sede') openingShot(); else sfx.whistle();
}
function resetPositions(kickSide){
  Object.assign(ball,{x:CX,y:CY,z:0,vx:0,vy:0,vz:0,owner:null,last:null,to:null,age:9,cool:0.3});
  late=null; M.kickSide=kickSide; M.has=kickSide; M.dead=null; M.box=0; M.kicker=null; M.cross=false; M.mine=false; M.tried=[];
  const was=M.away.way.all; for(const s of [M.home,M.away]){ s.way=temper(s); s.rush=0; } if(M.away.way.all!==was&&!M.rescue) M.news={1:'Se vienen con todo','-1':'Se meten todos atrás'}[M.away.way.all]||'';
  for(const s of [M.home,M.away]) for(const p of s.list){
    Object.assign(p,{vx:0,vy:0,slide:0,charge:0,down:0,cool:0,hold:0,kickT:0,hop:0,wall:0,lost:0,trick:0,burst:0,lunge:null,feint:null,low:null,step:null,act:null,air:null,fed:null,run:0,rest:true,pace:0,gait:0,sp:0,hx:-p.dir,hy:0,way:p.dir<0?0:8,foot:-1,rx:0,ry:0,ex:0,ey:0}); p.face={x:0,y:p.dir};
    if(p.role==='GK'){ p.x=CX; p.y=p.dir<0?PITCH.y1-18:PITCH.y0+18; }
    else {
      const t=slotPos(p), back=-p.dir;                                // everyone in his own half, the other side out of the circle
      p.x=t.x; p.y=CY+back*Math.max(26,(t.y-CY)*back);
      if(s!==kickSide && dist(p,ball)<BOX.arc+10) p.y=CY+back*(BOX.arc+14);
      if(s===kickSide && p.idx===ACE){ p.x=CX-10; p.y=CY+back*13; }
      if(s===kickSide && p.num===10){ p.x=CX+80; p.y=CY+back*46; }
    }
    p.lx=p.x; p.ly=p.y;
  }
}

/* ---------- 7. BALL & KICKS ---------- */
const GRAV=520, ROLL=0.755;                         // pull of the ground; share of its speed a rolling ball loses per second
function kick(p, dx, dy, spd, lift, to){
  const d=Math.hypot(dx,dy)||1;
  p.kickT=p.kick0=to?0.17:0.3; p.f=0; p.rest=false;         // a pass is quicker than a shot
  const v=Math.max(110,Math.hypot(p.vx,p.vy)); p.way=wayOf(...asSeen(p,dx,dy)); p.foot=-1; [p.rx,p.ry]=asSeen(p,p.vx/v*5,p.vy/v*5);       // he puts his foot down ahead of him and goes over it
  ball.owner=null; ball.last=ball.by=p; ball.to=to||null; ball.age=0; ball.cool=0.20; ball.how=''; ball.snap=0; ball.lead=null; ball.lob=ball.seen=false; ball.curl=ball.spin=0;       // by, how: who gave it the last kick, and what kind of kick it was. lead: the place ahead of him, in a pass into space; lob: over the goalkeeper
  if(to){ to.air=to.will=null; to.fed={by:p.num, name:p.name, high:lift>60, at:M.clock}; }
  ball.vx=dx/d*spd; ball.vy=dy/d*spd; ball.vz=lift||0;
  ball.x=p.x+dx/d*10; ball.y=p.y+dy/d*10;
}
function head(p, dx, dy, spd, lift){                  // out of danger with his head, so his legs have nothing to do with it
  const {way,foot,rx,ry}=p; kick(p,dx,dy,spd,lift); Object.assign(p,{way,foot,rx,ry,kickT:0,act:{k:'nod',t:0,x:p.x,y:p.y,up:clamp(ball.z-31,0,10),left:dy>0,done:true}});
}
const inBox=p=> Math.abs(p.x-CX)<BOX.half && Math.min(p.y-PITCH.y0,PITCH.y1-p.y)<BOX.deep;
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
const calmly=p=>Math.abs(goalMouth(p.dir).y-p.y)>560?Math.min(0,p.side.way.long):0;          // whoever plays short is in no hurry until he is near
function passValue(p, m, aim){                       // how good a pass from p to m would be; aim: where the thumb points
  const dx=m.x-p.x, dy=m.y-p.y, d=Math.hypot(dx,dy); if(m===p||m.role==='GK'||m.down>0||d<45||d>640) return -1e9;
  const w=p.side.way; let s=clamp(dy*p.dir,-170,330)*(0.42+calmly(p)*0.16+(p.side.rush>0?0.14:0)) + Math.min(nearestOpp(m).d,130)*0.75 + Math.min(laneGap(p,m.x,m.y),46)*1.7 - d*0.10 + w.cross*(Math.abs(m.x-CX)>230?38:-12);
  if(aim) s+=(dx*aim.x+dy*aim.y)/d*200;
  if(p===M.control && !onScreen(m)) s-=45;             // rather somebody you can see
  if(p===M.control && m.wall>0) s+=170;                // and the one who gave it to him and goes on running, before anybody else, unless the thumb clearly points at another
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
function highPass(p, m, cross){                      // over their heads, to land on him; a cross hangs longer, so that he can go up for it
  let x=m.x, y=m.y, d=0, t=1;
  for(let i=0;i<3;i++){ d=Math.hypot(x-p.x,y-p.y); t=cross?clamp(d/400,0.92,1.5):clamp(d/470,0.65,1.5); const a=inside(m.x+m.vx*t*0.85,m.y+m.vy*t*0.85); x=a.x; y=a.y; }
  kick(p, x-p.x, y-p.y, d/t*1.06, GRAV/2*t, m); sfx.kick();
}
/* Into space: seven metres ahead of him, where he has most time over whoever could get there, or could cut the ball out on its way. He starts first, and the others
   have to see it. T: how long he needs; the ball gets there a little before */
const LEAD=165, EARLY=0.86, runTo=(m,q)=>Math.hypot(q.x-m.x,q.y-m.y)/speedOf(m)+0.2, rollFor=(d,t)=>clamp(ROLL*d/(1-Math.exp(-ROLL*Math.max(0.1,t))),200,600);           // rollFor: how fast it has to leave to cover d in t
function space(p, m, aim){
  const g=goalMouth(p.dir), foes=other(p.side).list.filter(o=>o.down<=0&&!(o.lost>0)); let best=null, s=-1e9;
  for(const L of [LEAD,LEAD*0.65]) for(const t of [-1.1,-0.75,-0.38,0,0.38,0.75,1.1]){
    const q=inside(m.x+Math.sin(t)*L, m.y+Math.cos(t)*L*p.dir), least=Math.abs(q.x-CX)<150?110:40; if((g.y-q.y)*p.dir<least) q.y=g.y-p.dir*least;           // not into the hands of the goalkeeper
    const T=runTo(m,q), dx=q.x-p.x, dy=q.y-p.y, d=Math.hypot(dx,dy), v=rollFor(d,T*EARLY); let spare=0.8;
    for(const o of foes){ const w=speedOf(o); spare=Math.min(spare,Math.hypot(o.x-q.x,o.y-q.y)/w+0.3-T); for(const k of [0.25,0.5,0.75]) spare=Math.min(spare,(Math.hypot(p.x+dx*k-o.x,p.y+dy*k-o.y)-10)/w+0.25+Math.log(Math.max(0.1,1-ROLL*d*k/v))/ROLL); }
    const u=spare+Math.cos(t)*0.25+L/LEAD*0.2+(aim?((q.x-m.x)*aim.x+(q.y-m.y)*aim.y)/L*0.1:0); if(u>s){ s=u; best=Object.assign(q,{T,spare}); } }
  return best;
}
const send=(x,y,T)=>{ const d=Math.hypot(x-ball.x,y-ball.y)||1, v=rollFor(d,T); ball.vx=(x-ball.x)/d*v; ball.vy=(y-ball.y)/d*v; };          // the ball, along the grass to there in T
function into(m, q){ ball.lead=q; m.rest=false; m.burst=q.T+0.2; send(q.x,q.y,q.T*EARLY); }                                                       // and into space, for m to run after it
function shoot(p, power, aim, first, low){             // low: placed along the ground
  const g=goalMouth(p.dir), d=Math.hypot(g.x-p.x,g.y-p.y), keeper=other(p.side).gk, press=nearestOpp(p).d;
  const off=((5-p.team.tec)*5 + (1-power)*20 + d*0.055 + (press<30?14:0))*(p.isUser&&!M.demo?M.lv.steady:1)*(p.ace?0.88:1) + (p.isUser?0:M.lv.wild);
  // the corner the keeper is furthest from, or the one you point at
  const side=aim&&Math.abs(aim.x)>0.4?Math.sign(aim.x):keeper.x>g.x?-1:1, tx=g.x+side*58+rnd(-off,off), tz=low?rnd(3,14):rnd(4,37)+rnd(-1,1)*off*0.4;
  const spd=(425+p.team.atk*24)*(0.62+0.38*power)*(p.ace?1.05:1), t=d/spd;
  const F=LATE.for, spin=p.gift==='bend'&&(M.demo||!p.isUser)&&t>F?GIFT.curl:0, off0=side*spin*(F*F/2+F*(t*1.1-F));          // whoever bends it aims further in, and it goes out to the corner on its way
  kick(p, tx-off0-p.x, g.y-p.y, spd, clamp(tz/t+GRAV/2*t,20,330)); sfx.shot(); ball.spin=-side*p.dir*spin; if(spin) ball.snap=GIFT.late; ball.how=M.clock-M.saved<2.5?'de rebote':first?'de primera':spin?'de comba':!inBox(p)?'desde fuera del área':'';
}
function turnBall(d){                                 // to one side, without going any slower
  const b=ball, v=Math.hypot(b.vx,b.vy), nx=-b.vy/v, ny=b.vx/v, x=b.vx+nx*d, y=b.vy+ny*d, k=v/Math.hypot(x,y); b.vx=x*k; b.vy=y*k; b.curl=nx*d/DT;
}
function lob(p, aim){                                 // over the goalkeeper: just high enough to clear him, and down again under the bar. The further out he has come, the easier
  const g=goalMouth(p.dir), k=other(p.side).gk, off=((5-p.team.tec)*4+(nearestOpp(p).d<30?12:4))*(p.isUser&&!M.demo?M.lv.steady:1)*(p.ace?0.88:1), side=aim&&Math.abs(aim.x)>0.4?Math.sign(aim.x):k.x>g.x?-1:1, tx=g.x+side*rnd(8,42)+rnd(-off,off);
  const L=Math.hypot(tx-p.x,g.y-p.y), G=L-10, K=clamp(((k.x-p.x)*(tx-p.x)+(k.y-p.y)*(g.y-p.y))/L-10,30,G-25), over=rnd(53,60), z=rnd(6,28)+rnd(-1,1)*off*0.4, v=clamp(Math.sqrt(GRAV/2*K*(G-K)/(over-z*K/G)),150,330);
  kick(p, tx-p.x, g.y-p.y, v*1.05, z*v/G+GRAV/2*G/v); sfx.kick(); ball.how='de globo'; ball.lob=true;
}

/* ---------- 7b. FINISHING IN THE AIR ----------
   One button and four ways to do it: the one that suits how the ball comes and which way he is going. Pressed early he goes up for it;
   pressed late he waits for it to come down. ahead, z: where the ball meets him in the drawing, from his hips towards the goal and up
   from the grass; lo, hi: how low and how high he can reach it; lead: seconds from the take-off to the ball; rest: and until he is up again. */
const AIR={
  over:  {ahead:13, z:34, lo:20, hi:45, lead:0.30, rest:0.95, spd:1.06, miss:1.2, how:'de chilena',  name:'Chilena'},
  nod:   {ahead:6,  z:31, lo:28, hi:45, lead:0.20, rest:0.26, spd:0.84, miss:1.0, how:'de cabeza',   name:'Cabezazo'},
  fly:   {ahead:16, z:16, lo:9,  hi:28, lead:0.24, rest:0.80, spd:0.96, miss:0.9, how:'de palomita', name:'Palomita'},
  volley:{ahead:18, z:17, lo:6,  hi:25, lead:0.16, rest:0.28, spd:1.10, miss:1.1,  how:'de volea',    name:'Volea'}
};
/* Where and how he can finish: the first place on the way of the ball that he can get to. With the wheel towards their goal, a diving header;
   away from it, a bicycle kick. was: how it was going to be, which is kept while there is hardly a difference; wish: what the machine fancies. */
function airPlan(p, was, wish){
  const v=speedOf(p)*1.05, a=p===M.control?pointing():null, want=!a||Math.abs(a.y)<0.5?wish:a.y*p.dir>0?'fly':'over'; let {x,y,z,vx,vy,vz}=ball, plan=null;
  if(z<3&&vz<30) return null;                        // along the grass it is an ordinary shot
  for(let t=STEP;t<1.8;t+=STEP){
    const f=Math.exp(-(z>1?0.12:ROLL)*STEP); x+=vx*STEP; y+=vy*STEP; vz-=GRAV*STEP; z+=vz*STEP; if(z<=0){ z=0; vz=vz<-40?-vz*0.42:0; } vx*=f; vy*=f;
    if(y<PITCH.y0||y>PITCH.y1||x<PITCH.x0||x>PITCH.x1||plan&&t>plan.t+(want?0.3:0.1)) return plan;
    const g=goalMouth(p.dir), L=Math.hypot(g.x-x,g.y-y); if(z<6||z>45||L>310) continue;
    for(const k in AIR){ const A=AIR[k]; if(z<A.lo||z>A.hi) continue;
      const hx=x-(g.x-x)/L*A.ahead/KX, hy=y-(g.y-y)/L*A.ahead/KX, d=Math.hypot(hx-p.x,hy-p.y), to=(d>14?(hy-p.y)/d:p.face.y)*p.dir;       // to: 1 going towards their goal line, -1 away from it
      if(k!==want && (k==='over'?want||to>-0.6:k==='nod'?to<=-0.6:k==='fly'&&(want||to<0.5||d<v*t*0.7))) continue;                       // his back to it; not with his back to it; only what he would not reach running
      if(d>v*t+(k==='fly'?30:6)) continue;
      const it={k, t, x:hx, y:hy, last:ball.last}; if(k===(want||was)) return it; plan=plan||it; if(!want&&!was) return plan; }
  }
  return plan;
}
function goesUp(p){                                  // he goes to where he is going to finish, and takes off in time
  const a=p.air; if(!a) return false;
  if(ball.owner || ball.last!==a.last || ball.to&&ball.to!==p || p.down>0){ p.air=null; return false; }                       // somebody else got to it
  a.t-=DT; const lead=AIR[a.k].lead, d=Math.hypot(a.x-p.x,a.y-p.y); p.rest=false;
  if(a.t<=lead){ p.air=null; p.act={k:a.k, t:-Math.max(a.t,0.02), x:a.x, y:a.y, up:0, left:(p.dir>0)!==(a.k==='over'), last:a.last}; p.slide=p.charge=0; p.low=null; p.cool=0.1; }
  else steer(p, a.x, a.y, clamp(d/(a.t-lead*0.4)+30, 40, speedOf(p)*1.08));
  return true;
}
function acting(p){
  if(p.role==='GK'){ keeping(p); return; }
  const a=p.act, A=AIR[a.k], was=a.t; a.t+=DT; p.cool=Math.max(p.cool,0.05);
  if(a.t<0){ const left=Math.max(DT,-a.t), lim=v=>clamp(v,-270,270); p.vx=lim((a.x-p.x)/left); p.vy=lim((a.y-p.y)/left); if(!ball.owner) a.up=lerp(a.up, clamp(ball.z-A.z,a.k==='over'?-13:-5,a.k==='volley'?2:12), 0.3); return; }
  if(was<0 && !a.done){                                // now
    const g=goalMouth(p.dir), L=Math.hypot(g.x-p.x,g.y-p.y)||1, x=p.x+(g.x-p.x)/L*A.ahead/KX, y=p.y+(g.y-p.y)/L*A.ahead/KX;
    if(!ball.owner && ball.last===a.last && Math.hypot(ball.x-x,ball.y-y)<24 && ball.z<50) airShot(p,a.k);
  }
  const k=a.k==='fly'?0.95:0.88; p.vx*=k; p.vy*=k; a.up*=0.88;
  if(a.k!=='volley' && was<0.2 && a.t>=0.2 && a.k!=='nod'){ dust(p.x,p.y,7); sfx.fall(); }              // down he comes
  if(a.t>=A.rest) p.act=null;
}
function airShot(p, k){
  const A=AIR[k], g=goalMouth(p.dir), aim=p===M.control&&!M.demo?pointing():null, keeper=other(p.side).gk, {x,y,z}=ball, d=Math.hypot(g.x-x,g.y-y);
  const off=((5-p.team.tec)*5+d*0.09+15)*A.miss*(p.ace?0.75:1)*(p.isUser&&!M.demo?M.lv.steady:1)+(p.isUser?0:M.lv.wild*0.8);
  const side=aim&&Math.abs(aim.x)>0.4?Math.sign(aim.x):keeper.x>g.x?-1:1, tx=g.x+side*57+rnd(-off,off), L=Math.hypot(tx-x,g.y-y)||1;
  const spd=(425+p.team.atk*24)*A.spd*(p.ace?1.07:1), t=L/spd, tz=rnd(4,33)+rnd(-1,1)*off*0.5;
  Object.assign(ball,{owner:null, last:p, by:p, to:null, age:0, cool:0.1, vx:(tx-x)/L*spd, vy:(g.y-y)/L*spd, vz:clamp((tz-z)/t+GRAV/2*t,-300,300), how:A.how, snap:0.06});       // snap: the keeper sees it later
  sfx.shot(); dust(x,y,5,z,'#ffffff'); M.shake=Math.max(M.shake,k==='nod'?0.08:0.16);
}
/* bits of grass, or whatever colour, that fly up where something happens */
function dust(x, y, n, z, c){
  for(let i=0;i<n;i++) M.bits.push({x, y, z:z||1, vx:rnd(-70,70), vy:rnd(-70,70), vz:rnd(30,110), t:rnd(0.25,0.5), c:c||(M.weather==='lluvia'?'#cfe6ff':i%2?'#7fd06a':'#1d6b33')});
}

/* ---------- 8. PLAYER PHYSICS ---------- */
function speedOf(p){
  let s=p.role==='GK'?112+p.team.def*6:118+p.team.spd*8;
  if(p.ace) s*=1.08; else if(p.gift==='fast') s*=GIFT.fast;          // the star is quicker than the rest, and somebody quicker still
  if(M.weather==='lluvia') s*=0.95; else if(M.weather==='sintética') s*=1.04;
  if(ball.owner===p) s*=0.9;                        // the ball slows everybody down, so a defender can catch up
  if(p.burst>0||p.wall>0) s*=1.08;                 // a sprint
  if(M.dead && !onScreen(p)) return s*2.2;          // nobody waits for a man who comes from the other end
  return p.isUser?s:s*M.lv.speed;
}
function accelTo(p, vx, vy){
  if(p.kickT>0) vx=vy=0;                            // one foot planted and the other through the ball: he cannot run on
  const a=(p.kickT>0?(p.kick0>0.2?700:420):p.role==='GK'?900:p===M.control||p.wall>0?760:560)*DT, dx=vx-p.vx, dy=vy-p.vy, d=Math.hypot(dx,dy);
  if(d<=a){ p.vx=vx; p.vy=vy; } else { p.vx+=dx/d*a; p.vy+=dy/d*a; }
}
function steer(p, tx, ty, spd){
  const dx=tx-p.x, dy=ty-p.y, d=Math.hypot(dx,dy);
  if(d<4){ accelTo(p,0,0); return; }
  const v=spd*Math.min(1, d/26);
  if(p.gait===1 && v<60){                           // at a walk he goes straight where he faces, and turns with the next step
    const [r,n]=asSeen(p,dx,dy), a=Math.atan2(n,r)*8/Math.PI, to=onPitch(p,Math.cos(p.way*Math.PI/8),Math.sin(p.way*Math.PI/8));
    p.turn=turned(a,p.way)>0.62?Math.round(a):p.way; accelTo(p, to.x*v, to.y*v); return;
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
  for(const k of ['slide','charge','cool','think','kickT','run','hop','wall','lost','trick','burst']) if(p[k]>0) p[k]-=DT;
  if(p.down>0){ p.down-=DT; if(!p.low){ p.vx*=0.8; p.vy*=0.8; } } if(p.low) onTheGrass(p);
  p.x = clamp(p.x+p.vx*DT, PITCH.x0-22, PITCH.x1+22);
  p.y = clamp(p.y+p.vy*DT, PITCH.y0-26, PITCH.y1+26);
  if(ball.owner===p && p.role!=='GK'){
    p.x = clamp(p.x, PITCH.x0+12, PITCH.x1-12);
    const open=p.x>=GOAL.x0+6 && p.x<=GOAL.x1-6;       // into their goal he can run with it, but never into his own
    p.y = clamp(p.y, open&&p.dir<0?-1e9:PITCH.y0+12, open&&p.dir>0?1e9:PITCH.y1-12);
  }
  const sp=Math.hypot(p.vx,p.vy);
  if(sp>12&&!p.feint){ p.face.x=p.vx/sp; p.face.y=p.vy/sp; } p.course.x+=(p.face.x-p.course.x)*0.1; p.course.y+=(p.face.y-p.course.y)*0.1;
}
/* The legs follow the ground he really covers, not the speed he would like to have: nobody runs on the spot
   against a rival or a line. And the foot that lands stays where it landed: FEET says where each drawing has
   its planted foot, and whatever is missing between that and the grass is taken up by the legs (ex, ey), never by the foot.
   Here everything is measured on the grass, in view units, as he is seen from the camera: x to the right, y towards you. */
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
/* The goalkeeper moves facing the ball: sideways without crossing his feet, and backwards; with the ball in his hands, a few easy steps. Only for
   a run does he turn and use his legs like everybody else. step: which of these it is, ph: how far he is into its cycle. */
const SIDE_STEP=90;                                 // cm of ground in a cycle of side steps
function footwork(p, gx, gy, cm){
  const s=p.sp+(cm/RT/slow-p.sp)*0.2, hx=p.hx+(gx-p.hx)*0.2, hy=p.hy+(gy-p.hy)*0.2; if(p.stepT>0) p.stepT-=DT;
  const [v,m]=viewOfKeeper(p), a=[0,1,2,-1][v]*Math.PI/4, k=m?-1:1, ahead=k*hx*Math.cos(a)+hy*Math.sin(a), side=hy*Math.cos(a)-k*hx*Math.sin(a);       // side: towards the side to which the drawings go
  if(p.stepT<=0||!p.step||p.act||s<30||ball.owner===p){ const was=p.step; p.step=p.act||p.kickT>0||s<30?null:ball.owner===p?'carry':Math.abs(side)>Math.abs(ahead)*0.9&&s<420?'side':ahead<0&&s<330?'back':null; if(p.step!==was) p.stepT=0.16; }
  if(!p.step && s>=30 && !p.act) return false;
  p.sp=s; p.hx=hx; p.hy=hy; p.gait=0; p.foot=-1; p.ex=p.ey=0; p.ph=((p.ph||0)+(p.step==='side'?Math.sign(side)*cm/SIDE_STEP:cm/GAIT[2][0]*(p.step==='back'?-1:1))+1)%1; return true;
}
function legs(p){
  const [gx,gy]=asSeen(p,(p.x-p.lx)*KX,(p.y-p.ly)*KX), d=Math.hypot(gx,gy); p.lx=p.x; p.ly=p.y;
  if(d>10){ p.foot=-1; p.ex=p.ey=0; return; }       // put somewhere else, not walked there
  if(p.low){                                         // sliding he has no foot on the ground; getting up, one, that does not move
    const l=p.low, a=wayOf(...asSeen(p,l.x,l.y))*Math.PI/8, at=SLIDE.foot[risen(p)]; p.sp+=(d*CM/RT/slow-p.sp)*0.2; p.foot=-1; if(!l.rise){ p.ex=p.ey=0; return; }
    if(!l.spot) l.spot={x:p.x+l.x*(at+2),y:p.y+l.y*(at+2)}; const e=clamp(((l.spot.x-p.x)*l.x+(l.spot.y-p.y)*l.y-at)*KX,-GIVE,GIVE); p.ex=e*Math.cos(a); p.ey=e*Math.sin(a); return; }
  if(p.role==='GK' && footwork(p,gx,gy,d*CM)) return;
  const s=p.sp+=(d*CM/RT/slow-p.sp)*0.2, g=p.gait, k=g||p.kickT>0?0.2:1; p.hx+=(gx-p.hx)*k; p.hy+=(gy-p.hy)*k; p.px-=gx; p.py-=gy;       // the planted foot stays behind while he moves on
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
  const q=!o&&p===ball.to&&ball.lead;
  if(o){ t=Math.min(dist(p,o)/(v*1.5),0.75); x=o.x+o.vx*t; y=o.y+o.vy*t+o.dir*9*Math.min(1,dist(p,o)/60); p.eta=Math.hypot(x-p.x,y-p.y)/v + ((p.y-o.y)*o.dir<0?0.45:0); }   // chasing from behind takes longer
  else {
    const land=ball.z>2||ball.vz>40?(ball.vz+Math.sqrt(ball.vz*ball.vz+2*GRAV*ball.z))/GRAV:0;                              // when it comes down
    const at=t=>{ const k=Math.min(t,land)+(1-Math.exp(-ROLL*Math.max(0,t-land)))/ROLL; x=ball.x+ball.vx*k; y=ball.y+ball.vy*k; }, need=()=>Math.hypot(x-p.x,y-p.y)/v;
    x=ball.x; y=ball.y; t=0;
    if(q){ const w=ball.vx*ball.vx+ball.vy*ball.vy||1, k=((q.x-ball.x)*ball.vx+(q.y-ball.y)*ball.vy)/w; for(t=k<=0?0:Math.max(0,-Math.log(Math.max(0.1,1-ROLL*k))/ROLL-0.12),at(t);need()>t&&t<2.6;at(t)) t+=0.05; }             // a pass into space: there, or as soon after that as he can
    else if(land>0.25){ for(t=land*(ball.seen&&ball.to&&ball.to.side!==p.side?0.88:0.92),at(t);need()>t&&t<land+1.6;at(t)) t+=0.05; }                                        // a high ball: where it comes down, or as soon after that as he can
    else for(let i=0;i<4;i++){ t=Math.max(land*0.92,need()); at(t); }
    p.eta=t;
  }
  p.meet.x=clamp(x,PITCH.x0-4,PITCH.x1+4); p.meet.y=clamp(y,PITCH.y0-4,PITCH.y1+4);
}
function chasers(side){                               // who gets there first, and who second
  let a=null, b=null; for(const p of side.list){ if(p.role==='GK'||p.down>0||p.act||p.lost>0) continue; plan(p); if(!a||p.eta<a.eta){ b=a; a=p; } else if(!b||p.eta<b.eta) b=p; }
  return {first:a, second:b};
}
/* ---------- 9a. ONE AGAINST ONE ----------
   Whoever goes for the ball is seen going for it: he stretches his leg, or slides from further away, and he needs a moment to get there. If by then the ball
   is where his foot is, he has it. If the one who had it has taken it somewhere else, he goes past, and is out of it for a second. Nobody rolls dice for that.
   And there are three ways to take it somewhere else. Each one has its moment and its price:
     push   ahead and after it, at a sprint: it leaves behind whoever comes from the side or from behind, but for a while the ball is anybody's
     cut    a step and a half to one side: past a stretched leg; a slide is wider, and it has to be done sooner
     lift   up, and over it with a jump: past a slide; whoever comes standing meets the ball with his body */
const FEINTS={push:{name:'Autopase', rest:2.4}, cut:{name:'Quiebre', time:0.32, rest:0.7}, lift:{name:'Sombrero', time:0.44, rest:0.7}};           // rest: seconds until the next one
const LUNGE={stab:{from:46, least:0, top:215, foot:12, wide:9, lost:0.75}, slide:{from:155, foot:22, wide:12, lost:0.85, down:0.42}};
// from: how far from the ball he can start; least, top: how fast he goes; foot, wide: how far ahead his foot is, and how much it covers to each side; lost: seconds; down: how long before he gets there he goes to the ground. Until then he runs
const LONG_LEG={}; for(const k in LUNGE){ const A=LUNGE[k]; LONG_LEG[k]={...A, from:A.from+GIFT.reach*3, foot:A.foot+GIFT.reach}; } LONG_LEG.stab.top+=GIFT.reach*5;          // and those of whoever has the gift
const legOf=(p,k)=>(p.gift==='reach'?LONG_LEG:LUNGE)[k];
/* Down on the grass. Nobody gains speed there: he goes in at the pace at which he was running, with the push of his last stride at most, the grass brakes him all the way,
   and he goes straight on until he is up again. He sits back on one leg, slides with the other one stretched, digs his heel in and gets up over that foot. */
const SLIDE={push:1.25, least:0.55, grip:125, wet:50, hit:215, heel:0.14, dig:270, up:0.32, slow:0.5, foot:[14.5,10.3,6.1], bend:0.6};
// push, least: how fast he can go in, next to his sprint; grip, wet: how much the grass slows him down every second, dry and in the rain; hit: and as he lands on it; heel, dig: the last seconds, with the heel in the grass;
// up, slow: seconds to get up, and when he has been left behind; foot: how far ahead of his hips is the foot over which he does it, in each of the three drawings. It stays where it is, and that says how fast he moves meanwhile;
// bend: how much a rival can still correct his way down there, in radians a second: hardly anything
const SITS=[0.06,0.13];                              // he throws himself, is nearly down, and slides: when each gives way to the next
const pushOf=p=>SLIDE.push+(p.gift==='reach'?0.1:0), risen=p=>clamp(Math.floor(3*(1-p.down/p.low.up)),0,2);          // pushOf: those who have the gift throw themselves harder; risen: in which of the three drawings of getting up he is
function goDown(p, x, y, v, secs, up){               // x, y: which way; v: how fast; secs: until he starts to get up, and then up more
  const s=speedOf(p); v=clamp(v,s*SLIDE.least,s*pushOf(p)); p.low={x,y,t:0,up}; p.slide=secs; p.vx=x*v; p.vy=y*v; p.face={x,y}; p.run=p.wall=0; p.rest=false; dust(p.x,p.y,5); sfx.fall();
}
function onTheGrass(p){
  const l=p.low, step=(SLIDE.foot[0]-SLIDE.foot[1])*3/l.up; let v=Math.hypot(p.vx,p.vy); l.t+=DT;
  if(p.slide>0){ v=Math.max(step,v-(p.slide<SLIDE.heel?SLIDE.dig:l.t<SITS[1]?SLIDE.hit:M.weather==='lluvia'?SLIDE.wet:SLIDE.grip)*DT); if(l.t%0.05<DT) dust(p.x+l.x*8,p.y+l.y*8,2); }
  else { if(!l.rise){ l.rise=true; p.down=Math.max(p.down,l.up); } v+=(step-v)*0.3; if(p.down<=0){ p.low=null; p.gait=1; p.way=wayOf(...asSeen(p,l.x,l.y)); p.anim=viewOf(p.way)[1]?0.69:0.19; p.foot=-1; p.rx=p.ry=0; return; } }          // and off he goes, over the foot he stands on
  p.vx=l.x*v; p.vy=l.y*v;
}
function feint(p, k, x, y){                          // x, y: which way, for a push or a cut
  const v=Math.hypot(p.vx,p.vy), c=p.course, l=Math.hypot(c.x,c.y)||1, fx=c.x/l, fy=c.y/l, foe=other(p.side).list.find(q=>q.lunge&&q.lunge.at===p); p.rest=false; p.trick=(FEINTS[k].time||0)+FEINTS[k].rest;
  if(foe) foe.lunge.fooled=true; else if(p.side===M.home&&!M.demo){ const n=nearestOpp(p); if(n.d<44&&!n.p.lunge&&!(n.p.lost>0)&&n.p.cool<=0&&Math.random()<0.55-0.45*brain(n.p).read){ lunge(n.p,p,'stab'); n.p.lunge.fooled=true; } }        // nobody was going for it: he may still fall for it
  if(k==='push'){
    let a=Math.atan2(y,x); if(foe){ const b=Math.atan2(foe.y-p.y,foe.x-p.x)-a, off=Math.atan2(Math.sin(b),Math.cos(b)); if(Math.abs(off)>0.26&&Math.abs(off)<1.5) a-=Math.sign(off)*0.26; }          // on the side where he is not, unless he is right in front
    p.burst=0.9; p.cool=0.2; const w=speedOf(p)*1.5, ux=Math.cos(a), uy=Math.sin(a); Object.assign(ball,{owner:null,last:p,by:p,to:p,age:0,cool:0.08,how:'',snap:0,lead:null,lob:false,curl:0,spin:0,x:p.x+ux*12,y:p.y+uy*12,vx:ux*w,vy:uy*w,vz:4}); sfx.pass(); return; }
  p.feint={k,t:0,fx,fy,v:Math.max(v,45),s:k==='cut'?(fx*y-fy*x<0?-1:1):0,then:null}; if(k==='lift') sfx.pass();
}
function feinting(p){
  const f=p.feint; f.t+=DT; const u=f.t, nx=-f.fy*f.s, ny=f.fx*f.s; let ahead, side;
  if(f.k==='cut'){ ahead=u<0.24?0.45:0.8; side=u<0.03?-25:u<0.24?215:60; } else { ahead=0.92; side=0; }
  const x=f.fx*f.v*ahead+nx*side, y=f.fy*f.v*ahead+ny*side; p.vx+=(x-p.vx)*0.45; p.vy+=(y-p.vy)*0.45;
  if(u<FEINTS[f.k].time) return;
  p.feint=null; if(f.k==='cut'){ const l=Math.hypot(p.vx,p.vy)||1; p.face={x:p.vx/l,y:p.vy/l}; Object.assign(p.course,p.face); }
  if(ball.owner===p&&f.then&&p===M.control) early={p,low:f.then.low,held:true};
}
function onFeint(p){                                 // where the ball is meanwhile
  const f=p.feint, u=f.t/FEINTS[f.k].time; if(f.k==='lift') return {x:p.x+f.fx*(11+6*u), y:p.y+f.fy*(11+6*u), z:66*u*(1-u)};
  const o=lerp(0,9,clamp((f.t-0.05)/0.12,0,1)), a=lerp(10,7,Math.min(1,u*2)); return {x:p.x+f.fx*a-f.fy*f.s*o, y:p.y+f.fy*a+f.fx*f.s*o, z:0};
}
function lunge(p, c, k){                             // he goes for the ball that c has
  const T=brain(p).tell*(k==='slide'?1.15:1); p.lunge={k,at:c,t:-T,x:p.face.x,y:p.face.y,fooled:false,seen:false}; p.rest=false; p.run=p.wall=0;
}
const paceOf=(p,A)=>A.top?[A.least,A.top]:[speedOf(p)*0.7,speedOf(p)*pushOf(p)*0.95], braked=A=>A.down?SLIDE.hit*SITS[1]*(A.down-SITS[1]/2)+SLIDE.grip*(A.down-SITS[1])**2/2:0;        // how fast he can go for it; and what the grass takes off his way there
function lunging(p){
  const l=p.lunge, A=legOf(p,l.k), c=l.at, slides=l.k==='slide'; l.t+=DT; p.cool=Math.max(p.cool,0.05);
  if(ball.owner!==c && !l.fooled){ l.fooled=l.gone=true; if(p.low) p.low.up=SLIDE.up; else if(slides){ p.lunge=null; p.lost=0.15; return; } }                                      // it has gone to somebody else: he pulls up sooner
  if(!l.fooled&&!p.low&&l.t<-0.01){                    // straight to where the ball will be
    const T=-l.t, x=ball.x+c.vx*T-p.x, y=ball.y+c.vy*T-p.y, d=Math.hypot(x,y)||1, [least,top]=paceOf(p,A), v=clamp((d-A.foot+braked(A))/T,Math.max(40,least),top); l.x+=(x/d-l.x)*0.35; l.y+=(y/d-l.y)*0.35; p.vx+=(x/d*v-p.vx)*0.4; p.vy+=(y/d*v-p.vy)*0.4; if(slides){ l.x=x/d; l.y=y/d; }
    if((c!==M.control||M.demo)&&!l.seen&&l.t>-0.2){ l.seen=true; if(!c.feint&&c.trick<=0&&Math.random()<clamp(0.3+(c.team.tec-p.team.def)*0.08,0.05,0.6)) dodge(c,p,l.k); }          // the machine dodges some of them too
  }
  if(slides&&!p.low&&l.t>=-A.down) goDown(p,l.x,l.y,Math.hypot(p.vx,p.vy),0.2-l.t,SLIDE.slow);
  else if(p.low&&!l.fooled&&l.t<-0.05){ const T=-l.t, w=p.low, a=Math.atan2(ball.y+c.vy*T-p.y,ball.x+c.vx*T-p.x)-Math.atan2(w.y,w.x), k=clamp(Math.atan2(Math.sin(a),Math.cos(a)),-SLIDE.bend*DT,SLIDE.bend*DT), [x,y]=[w.x*Math.cos(k)-w.y*Math.sin(k),w.x*Math.sin(k)+w.y*Math.cos(k)]; w.x=l.x=x; w.y=l.y=y; }
  const into=!ball.owner&&l.fooled&&!l.gone&&ball.z<9&&dist(p,ball)<9;                         // pushed right into him
  if(into || (l.fooled&&!l.gone ? Math.abs(l.t-(slides?0.03:0.01))<=(slides?0.05:0.03) : l.t>-0.1)){        // once a feint has fooled him his foot only goes where it was going, and is there when it was going to be: not before, nor after
    const dx=ball.x-p.x, dy=ball.y-p.y, n=Math.hypot(l.x,l.y)||1, a=(dx*l.x+dy*l.y)/n, b=Math.abs(dx*l.y-dy*l.x)/n, there=into||ball.z<9&&a>(slides?8:-4)&&a<A.foot+5&&b<A.wide || l.k==='stab'&&ball.z<30&&Math.hypot(dx,dy)<(ball.z<9?8:14);
    if(there && ball.owner===c){ wins(p,c,l); return; }
    if(there && !ball.owner && ball.last && ball.last.side!==p.side){ const v=Math.hypot(ball.vx,ball.vy)*0.45, t=Math.atan2(l.y,l.x)+rnd(-0.9,0.9); Object.assign(ball,{last:p,to:null,lead:null,cool:0.1,vx:Math.cos(t)*v,vy:Math.sin(t)*v,vz:40}); p.lunge=null; p.lost=0.3; dust(ball.x,ball.y,4); sfx.thud(); return; }          // a pass or a shot that meets his leg
    if(ball.owner===c&&l.t>=0&&!l.near&&dist(p,c)<14){ l.near=true; if(maybeFoul(p,c,inBox(c)?0.05:0.1)){ p.lunge=null; return; } }                          // he missed the ball, and may have met the man
  }
  if(l.t>(slides?0.2:0.1)){ p.lunge=null; p.lost=l.gone?A.lost*0.4:A.lost; if(slides) p.lost=Math.max(p.lost,p.low.up); p.cool=p.lost+0.1; if(c===M.control&&!l.gone&&dist(p,c)<70&&!M.demo){ roar(0.3,0.6); } }
}
function wins(p, c, l){
  const dx=p.x-c.x, dy=p.y-c.y, front=(dx*c.face.x+dy*c.face.y)/(Math.hypot(dx,dy)||1), box=inBox(c)&&Math.abs(c.y-goalMouth(-p.dir).y)<BOX.deep+8;          // in his own area he gives penalties away
  p.lunge=null; c.feint=null; if(front<(box?0.3:-0.5)&&maybeFoul(p,c,box?0.35:0.14)) return;
  if(l.k==='stab'){ steal(p); return; }
  p.slide=Math.min(p.slide,0.16); p.low.up=SLIDE.up; p.lost=p.slide+p.low.up; ball.owner=null; ball.last=p; ball.to=null; ball.cool=0.12; const a=Math.atan2(l.y,l.x)+rnd(-0.4,0.4); ball.vx=Math.cos(a)*170; ball.vy=Math.sin(a)*170; ball.vz=20; ball.lead=null; c.cool=0.3; dust(ball.x,ball.y,6); sfx.thud();
}
function dodge(c, p, k){                             // the machine takes it away from somebody who is nearly there: over a slide, or to the side with more room
  if(k==='slide'){ feint(c,'lift'); return; }
  const f=c.course, room=s=>{ const x=c.x-f.y*s*40+f.x*25, y=c.y+f.x*s*40+f.y*25; let g=70; for(const o of other(c.side).list) if(o.down<=0) g=Math.min(g,Math.hypot(o.x-x,o.y-y)); return g-(x<PITCH.x0+20||x>PITCH.x1-20?60:0); }, s=room(1)>room(-1)?1:-1; feint(c,'cut',-f.y*s,f.x*s);
}
/* help: only for the one the person has. He wins some just by being there, and that is as it always was */
function tryAutoTackle(p, help){
  const c=ball.owner, d=c?dist(p,ball):99; if(!c || c.role==='GK' || c.side===p.side || p.cool>0 || p.act || p.lunge || p.lost>0) return;
  const dx=p.x-c.x, dy=p.y-c.y, front=(dx*c.face.x+dy*c.face.y)/(Math.hypot(dx,dy)||1), k=(help!==undefined?help:brain(p).tackle)*(front>0.2?1:front>-0.5?0.7:0.3), often=(0.95+(p.team.def-c.team.tec)*0.22)*DT*3.8*k;          // from behind it is much harder
  if(help!==undefined){ if(d<=16&&!c.feint&&Math.random()<often) steal(p); return; }
  if(d>legOf(p,'slide').from || c.feint || p.side.list.some(q=>q.lunge)) return;                              // one at a time
  const kind=d>legOf(p,'stab').from?'slide':'stab', A=legOf(p,kind), T=brain(p).tell*(kind==='slide'?1.15:1), need=(Math.hypot(ball.x+c.vx*T-p.x,ball.y+c.vy*T-p.y)-A.foot+braked(A))/T, [least,top]=paceOf(p,A); if(need>top || need<least) return;
  if(kind==='slide' && inBox(c) && Math.abs(c.y-goalMouth(-p.dir).y)<BOX.deep+8) return;                                         // never in his own area
  if(Math.random()<often*(kind==='slide'?GO.slide:GO.stab)*(c.trick>0&&!(c.burst>0)?1.8:1)) lunge(p,c,kind);                  // whoever has just wasted a feint is easy
}
const GO={stab:0.24, slide:0.05};                      // how often they go for it
function take(p){
  if(ball.to!==p) p.fed=null; if(M.has!==p.side) p.side.rush=p.side.way.press<0?3:0;          // whoever was waiting goes off like a shot
  Object.assign(ball,{owner:p,last:p,by:p,how:'con bola y todo',to:null,z:0,vx:0,vy:0,vz:0,cool:0.18}); p.rest=false;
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
  const o=nearestOpp(p), wing=Math.abs(dx)>170&&Math.abs(dy)<250, w=p.side.way, rush=p.side.rush>0;
  if(M.cross){ M.cross=false; const m=inTheBox(p); if(m){ highPass(p,m,true); return; } }
  const curls=p.gift==='bend';
  if(dg<(curls?430:350) && Math.abs(dx)<Math.abs(dy)*1.7+50){              // a shot, and whoever can bend it tries from further out
    if(Math.random() < clamp((dg<150?0.95:(curls?0.95:0.75)-dg/560)*(o.d<34?1.2:0.9),0.05,1)){ shoot(p, clamp(1.1-dg/900,0.6,1), null); return; }
  }
  if((wing || w.cross>0&&Math.abs(dx)>200&&Math.abs(dy)<400) && Math.random()<0.45+w.cross*0.4){ const m=inTheBox(p); if(m){ highPass(p,m,true); return; } }                  // a cross
  if(rush && Math.abs(dy)>420){ const [m,q]=breaks(p); if(m){ groundPass(p,m); into(m,q); return; } }
  if(Math.abs(dy)>620 && Math.random()<w.long*0.45){ const m=upFront(p); if(m){ for(const o of p.side.list) if(!o.back&&o!==p&&o.role!=='GK') o.run=1.5; highPass(p,m); return; } }          // straight to the ones in front
  const best=bestPass(p), room=Math.min(laneGap(p,p.x+dx/dg*170,p.y+dy/dg*170),90);
  if(best.m && best.s > 146+room*0.8-(o.d<46?90:0)+(calmly(p)||w.long)*45-(rush?30:0)){ laneGap(p,best.m.x,best.m.y)<17&&dist(p,best.m)>190?highPass(p,best.m):groundPass(p,best.m); return; }
  // carry it: the way with the best mix of ground gained and room
  const out=w.cross>0&&Math.abs(dx)>130&&Math.abs(dy)>190, to=out?Math.atan2(dy-p.dir*160,dx-Math.sign(dx)*380):Math.atan2(dy,dx); let bs=-1e9;          // out: down the line, to cross from there
  for(const t of [-1.3,-0.9,-0.45,0,0.45,0.9,1.3]){
    const x=p.x+Math.cos(to+t)*95, y=p.y+Math.sin(to+t)*95; let gap=110;
    for(const r of other(p.side).list) if(r.down<=0) gap=Math.min(gap,Math.hypot(r.x+r.vx*0.35-x,r.y+r.vy*0.35-y));
    const s=Math.cos(t)*62+gap-(x<PITCH.x0+20||x>PITCH.x1-20?90:0); if(s>bs){ bs=s; p.aiTx=p.x+Math.cos(to+t)*150; p.aiTy=p.y+Math.sin(to+t)*150; }
  }
  const a=inside(p.aiTx,p.aiTy); p.aiTx=a.x; if(Math.abs(p.aiTx-CX)>70) p.aiTy=a.y;
  steer(p, p.aiTx, p.aiTy, speedOf(p));
}
function breaks(p){                                   // and on the break, the one who gets first to the open ground ahead of him, and where
  let m=null, at=null, s=0.12; for(const o of p.side.list){ const d=dist(p,o), up=(o.y-p.y)*p.dir; if(o===p||o.back||o.role==='GK'||o.down>0||d<90||d>640||up<40) continue; const q=space(p,o,null), v=q.spare+up/1500+(o.gift==='fast'?0.15:0); if(q.spare>0.12&&v>s){ s=v; m=o; at=q; } }
  return [m,at];
}
function upFront(p){                                  // whom a long ball is for: one of the three furthest forward, with room, and better still if he is quick
  let m=null, s=-1e9; for(const o of p.side.list.slice(-3)){ const d=dist(p,o); if(o===p||o.down>0||d<190||d>900) continue; const v=(o.y-p.y)*p.dir*0.25+Math.min(nearestOpp(o).d,140)+(o.gift==='fast'?60:0)+rnd(0,60); if(v>s){ s=v; m=o; } }
  return m;
}
function inTheBox(p){                                 // the best placed team-mate in front of their goal
  const g=goalMouth(p.dir); let m=null, s=-1e9;
  for(const o of p.side.list){ if(o===p||o.role==='GK'||o.down>0||Math.abs(o.y-g.y)>300||Math.abs(o.x-CX)>200||dist(o,p)<90) continue;
    const v=Math.min(nearestOpp(o).d,90)-dist(o,g)*0.25+rnd(0,25); if(v>s){ s=v; m=o; } }
  return m;
}
/* Whoever sends everything long is found out: after a few in a row the two full backs and one of the centre backs do not leave the three forwards alone, and some of those
   balls they see coming (ball.seen) and get there first. Then there is more room for a pass along the ground. How much, 0 to 1: the better they are, the more */
const waits=()=>clamp((M.wise-0.45)/0.3,0,1)*Math.min(1,M.lv.read*1.35);
function shape(p){                                    // without the ball and not the one who goes for it
  const t=slotPos(p), att=M.has===p.side, c=ball.owner, own=goalMouth(-p.dir); let hurry=M.box>0;
  if(p.wall>0){ if(att&&c!==p){ p.rest=false; steer(p,p.wallTo.x,p.wallTo.y,speedOf(p)); return; } p.wall=0; }
  if(att){
    if(c && c.side===p.side && c.role!=='GK' && !(M.box>0)){
      const d=dist(p,c), ahead=(p.y-c.y)*p.dir;
      if(d<330 && p.idx!==ACE && ahead<150){          // come close enough for a short pass
        const s=(p.x>c.x?1:-1), k=d<200?0.45:0.3; t.x=lerp(t.x,c.x+s*125,k); t.y=lerp(t.y,c.y+p.dir*(p.back?-45:55),k);
      }
      if((!p.back || p.side.way.wide>0&&Math.abs(p.at[0]-0.5)>0.3) && p.run<=0 && ahead>-60 && d<460 && Math.random()<DT*0.35) p.run=1.7;                     // a run behind the defence, and up the wing the full backs go too
      if(p.side.rush>0 && !p.back) p.run=p.burst=0.3;                                                             // and off they all go
      if(p.side.way.cross>0 && p.idx>5 && Math.abs(c.x-CX)>150 && Math.abs(c.y-own.y)>1500){ const [cx,cy]=NEAR[p.idx-6]; t.x=CX+cx*(c.x>CX?-1:1); t.y=goalMouth(p.dir).y-p.dir*cy; hurry=true; }          // four of them in front of the goal, for the cross
      hurry=hurry||p.run>0;
    }
  } else {
    if(c && c.role!=='GK' && (c.y-p.y)*p.dir>-14 && dist(p,c)<60+brain(p).mark*50){ p.rest=false; steer(p,p.meet.x,p.meet.y,speedOf(p)); tryAutoTackle(p); return; }       // whoever dribbles into his area is met there
    const k=Math.min(1,brain(p).mark+Math.max(0,p.side.way.press)*0.2), w=p.isUser?0:waits(); let m=null, bd=175+(p.back||p.side.way.wide<0?0:Math.max(0,p.side.way.press)*130);                                                                  // the rival who is in his area
    for(const o of other(p.side).list){ if(o.role==='GK'||o===c) continue; const d=Math.hypot(o.x-t.x,o.y-t.y); if(d<bd){ bd=d; m=o; } }
    if(m){ const dx=own.x-m.x, dy=own.y-m.y, d=Math.hypot(dx,dy)||1; t.x=lerp(t.x,m.x+dx/d*26,k); t.y=lerp(t.y,m.y+dy/d*26,k); }
    if(w>0 && p.watch){ const o=p.watch, x=o.x+o.vx*0.25, y=o.y+o.vy*0.25, d=Math.hypot(own.x-x,own.y-y)||1; t.x=lerp(t.x,x+(own.x-x)/d*18,w); t.y=lerp(t.y,y+(own.y-y)/d*18,w); hurry=hurry||w>0.5; }
    if((p.y-ball.y)*p.dir>-20 || p.side.way.press<0&&(p.y-t.y)*p.dir>70) hurry=true;            // caught on the wrong side of the ball: back at full speed; and those who wait, wherever they are
  }
  goTo(p, t.x, t.y, hurry);
}
function aiPlayer(p, role){
  if(p.down>0 || p.act || p.slide>0 || p.charge>0 || p.lunge || p.lost>0 || p.feint) return;
  if(p.role==='GK'){ aiGK(p); return; }
  if(ball.owner===p){ aiOnBall(p); return; }
  if(role==='chase'){ p.rest=false;
    if(coming(p) && p.will===null && ball.age>0.15 && inShootRange(p)){ p.will=Math.random()<brain(p).read; if(p.will) p.air=airPlan(p,null,[null,null,null,null,'over','fly'][Math.floor(Math.random()*6)]); }          // the machine finishes in the air too, and sometimes shows off
    if(!goesUp(p)){ steer(p, p.meet.x, p.meet.y, speedOf(p)); tryAutoTackle(p); } return; }
  if(role==='cover'){                                 // a few steps behind, between the ball and his goal
    const own=goalMouth(-p.dir), dx=own.x-ball.x, dy=own.y-ball.y, d=Math.hypot(dx,dy)||1, k=Math.min(78,d*0.5);
    goTo(p, ball.x+dx/d*k, ball.y+dy/d*k, true); tryAutoTackle(p); return;
  }
  shape(p);
}

/* ---------- 9b. THE GOALKEEPER ----------
   He is worked out backwards: first where and when the ball can meet his hands, then the drawing that has the hands there, then where his body has to
   be for it, and he gets there just in time. HANDS says where the ball is in each of his drawings.
   A move is three lists of drawings: on his way to the ball, afterwards if he has it, and afterwards if he has not. Each one with the second in which it
   gives way to the next: before, counted back from the moment he touches the ball (or leaves the ground for it); afterwards, from the moment he is down
   again. hit: the drawing in which he touches it; lead: how long before he starts; up: how much lower and higher than drawn he can be; drop: how far he
   falls from there. v: which of his four views (facing us, in a penalty); s: 1 towards the camera, -1 away from it; j: how high, from the grass up. */
const MOVES={
  scoop(v){ const f=F.scoop+v*3; return {hit:f+1, lead:0.18, up:[0,0], on:[[f,-0.05]], has:[[f+1,0.13],[f+2,0.3]], not:[[f+1,0.2]]}; },
  waist(v){ const f=F.waist+v; return {hit:f, lead:0.14, up:[0,1], on:[], has:[[f,0.16]], not:[[f,0.14]]}; },
  chest(v){ const f=F.chest+v; return {hit:f, lead:0.14, up:[0,9], on:[], has:[[f,0.18]], not:[[f,0.14]]}; },
  high(v){ const f=F.high+v*3; return {hit:f+1, lead:0.2, up:[0,14], on:[[f,-0.06]], has:[[f+1,0.04],[f+2,0.22]], not:[[f+1,0.06],[f,0.18]]}; },
  lunge(v,s,j){ const f=(v?F.flunge:F.lunge+(s>0?0:2))+j; return {hit:f, lead:0.18, up:j?[-2,5]:[0,0], on:[], has:[[f,0.18],[F.scoop+(v||1)*3+2,0.34]], not:[[f,0.26]]}; },
  dive(v,s,j){ const f=v?F.fdive:F.dive+(s>0?0:9), r=v?F.frise:F.rise+(s>0?0:2), h=f+2+j*2; return {hit:h, lead:0.34, up:[[0,3],[-5,8],[-6,16]][j], drop:[1,8.5,14.5][j], on:[[f,-0.2],[h-1,-0.06]], has:[[h,0],[f+7,0.22],[f+8,0.48],[r,0.66],[r+1,0.82]], not:[[h,0],[f+7,0.18],[r,0.3],[r+1,0.4]]}; },
  bowl(v){ const f=F.bowl+v*3; return {hit:f+1, lead:0.3, up:[0,0], on:[[f,-0.07]], not:[[f+1,0.07],[f+2,0.28]]}; },
  punt(v){ const f=F.punt+v*4; return {hit:f+2, lead:0.42, up:[0,0], on:[[f,-0.2],[f+1,-0.05]], not:[[f+2,0.05],[f+3,0.32]]}; }
};
const upright=z=>z<5?'scoop':z<14.5?'waist':z<30?'chest':'high';                                     // which one of those he does standing, by the height of the ball
const hands=(f,m,g)=>{ const h=HANDS[f-F.ready]; return h?Object.assign(onPitch(g,m?-h[0]:h[0],h[1]),{z:h[2]-BALL_R}):null; };             // from the point under his hips to the ball, on the pitch
const viewTo=(g,dx,dy)=>{ const [r,n]=asSeen(g,dx,dy), [v,m]=FACING[Math.round(Math.atan2(n,r)*4/Math.PI)]; return v>3?[3,g.dir>0?1:0]:[v,m]; };       // the view in which he faces that way: straight away from us there is none
/* where the ball will be: in a while, or when it crosses the line through (x,y) that faces (nx,ny) */
function soon(t){
  const o=ball.owner, b=Object.assign({},ball); if(o) return {t, x:b.x+o.vx*t, y:b.y+o.vy*t, z:0};
  for(let k=t;k>0.001;k-=STEP) travel(b,Math.min(k,STEP)); return {t, x:b.x, y:b.y, z:b.z};
}
function when(x, y, nx, ny){
  const b=Object.assign({},ball), off=()=>(b.x-x)*nx+(b.y-y)*ny; let d=off(); if(d<0||b.vx*nx+b.vy*ny>-20) return null;
  for(let t=0;t<1.5;t+=STEP){ const was=d, {x:px,y:py,z:pz}=b; travel(b,STEP); d=off(); if(d<=0){ const k=was/(was-d||1); return {t:t+STEP*k, x:lerp(px,b.x,k), y:lerp(py,b.y,k), z:lerp(pz,b.z,k)}; } }
  return null;
}
function begin(g, k, o){                             // o: v, s, j; m: mirrored; got: 'has' if he is going to have it, 'off' if he will push it away; n: which way the line on which they meet faces; feet: at whose feet the ball is
  const A=MOVES[k](o.v||0,o.s||1,o.j||0), h=hands(A.hit,o.m,g); g.act=Object.assign({k, got:null, t:-A.lead, last:ball.last, h, px:g.x+h.x, py:g.y+h.y, lift:A.up},A,o,{up:0,air:0}); g.rest=false;
}
function meets(g, it, got, n){                        // the move with which he gets to it: standing, facing where it comes from, or with a step to one side, or in the air. None, if he could not be there in time
  const e=it.x-g.x, d=Math.abs(e), low=it.z<=22, can=5+300*it.t, out=g.dir<0?-1:1, o={s:e<0?-1:1, m:g.dir>0?1:0, got, n:[0,out]};
  if(!n || n[1]*out<0.7 || d<=Math.min(low?8:19,can)){
    const [v,m]=n?viewTo(g,n[0],n[1]):viewTo(g,e,it.y-g.y), k=upright(it.z), h=hands(MOVES[k](v).hit,m,g), w=n?when(g.x+h.x,g.y+h.y,n[0],n[1]):it; if(!w || Math.hypot(w.x-h.x-g.x,w.y-h.y-g.y)>5+300*w.t) return false;
    begin(g, k, {v,m,got,n}); }
  else if(low && d<=20 && Math.abs(d-12.5)<=can) begin(g, 'lunge', Object.assign(o,{j:it.z<8?0:1}));
  else if(Math.abs(d-22.6)<=can) begin(g, 'dive', Object.assign(o,{j:tall(it.z)})); else return false;
  return true;
}
const tall=z=>z<8?0:z<21?1:2, from=()=>{ const v=Math.hypot(ball.vx,ball.vy)||1; return [-ball.vx/v,-ball.vy/v,v]; };         // and where the ball comes from, and how fast
function comes(g){                                    // does it come to where he is, or has he only to bend down for it?
  const n=from(), slow=n[2]<130; let it=slow?soon(0.18):null; if(slow&&(ball.cool>0||it.z>45)) return false;
  const [v,m]=slow?viewTo(g,it.x-g.x,it.y-g.y):viewTo(g,n[0],n[1]), h=hands(F.waist+v,m,g); it=it||when(g.x+h.x,g.y+h.y,n[0],n[1]);
  if(!it || it.t>0.2 || it.z>50 || Math.hypot(it.x-h.x-g.x,it.y-h.y-g.y)>(it.z>30?11:17)) return false;
  return meets(g, it, n[2]>330&&Math.random()<0.45?'off':'has', slow?null:n);
}
function throws(g, it, d, far){                       // himself, towards where he believes it goes
  const X=g.x+clamp(d,-far,far), e=it.x-g.x, n=from();
  if(Math.abs(it.x-X)<=(it.z>30?16:22) && it.z<=50 && meets(g, it, n[2]>330&&Math.random()<0.8?'off':'has', n)) return;
  const s=d<0?-1:1, z=Math.max(0,it.z+(s<0?-7:it.z<14?6:-12)), j=tall(z), gap=s<0&&it.z<7?18:13;                     // he does not get to it, and it has to be seen: over his hands, or under them when it comes low and on our side
  begin(g, 'dive', {s, j, m:g.dir>0?1:0, n:[0,g.dir<0?-1:1], z, x:s*e>0&&it.z<=50?g.x+s*Math.min(Math.abs(X-g.x),Math.abs(e)-22-gap):X});
}
function keeping(g){                                  // a move, from beginning to end
  const a=g.act, was=a.t; a.t+=DT;
  if(was<0 && a.give){ accelTo(g,0,0); if(a.t>=0){ a.k==='bowl'?groundPass(g,a.give):highPass(g,a.give); g.kickT=0; Object.assign(ball,{x:g.x+a.h.x,y:g.y+a.h.y,z:Math.max(0,a.h.z)}); } }
  else if(was<0){
    if(a.got && (a.feet?ball.owner&&ball.owner!==a.feet:ball.owner||ball.last!==a.last)){ a.got=null; if(!a.drop){ g.act=null; return; } }               // somebody else touched it: if he is on his feet he can still do something else
    let it=a.n?when(a.px,a.py,a.n[0],a.n[1]):soon(-was); if(it&&it.t>0.5) it=null; if(it&&a.n&&!a.give) bends(g,a,it); if(a.n) a.t=it?DT-it.t:0; if(!it) a.got=null;                       // or it came back off the post
    if(it){ const left=Math.max(DT,it.t), to=v=>clamp(v/left,-300,300), z=clamp((a.z===undefined?it.z:a.z)-a.h.z,a.lift[0],a.lift[1]); g.vx=to((a.got?it.x-a.h.x:a.x===undefined?g.x:a.x)-g.x); g.vy=to(a.got?it.y-a.h.y-g.y:0);
      if(a.drop){ a.up+=(z-a.up)*Math.min(1,DT/left*1.5); } else { a.air=Math.sqrt(z*2/GRAV); a.up=Math.max(0,z-GRAV/2*a.t*a.t); }                       // a jump goes up as it comes down
      if(a.got&&a.n&&ball.z>1) ball.vz+=(a.h.z+z-it.z)/left; if(a.t>=0){ a.top=a.up; a.air=Math.sqrt(Math.max(0,(a.drop||0)+a.up)*2/GRAV); if(a.got) touches(g,a,it); } }
  } else { g.vx*=0.88; g.vy*=0.88; a.up=a.t<a.air?a.top-GRAV/2*a.t*a.t:0; if(a.drop&&was<a.air&&a.t>=a.air){ dust(g.x,g.y,6); sfx.fall(); } }
  const l=a.got==='has'?a.has:a.not; if(a.t>=l[l.length-1][1]+a.air) g.act=null;
}
/* He threw himself at where it was going. If it bends he corrects, but only so much: more than that and it goes past his gloves; and one that bends back to them, he touches */
function bends(g, a, it){
  if(a.x0===undefined){ a.x0=it.x; a.slip=13+(g.isUser?0:M.lv.read*7); return; }
  if(a.got){ if(Math.abs(it.x-a.x0)>a.slip){ a.got=null; a.x=a.x0-a.h.x; } } else if(a.x!==undefined&&Math.abs(it.x-a.x-a.h.x)<8&&Math.abs(it.z-a.h.z-a.up)<9) a.got='off';
}
function touches(g, a, it){
  const V=Math.hypot(ball.vx,ball.vy), shot=ball.last&&ball.last.side!==g.side&&(V>200||a.feet), out=g.dir<0?-1:1;
  if(a.feet && (ball.z>5||dist({x:g.x+g.vx*DT+a.h.x,y:g.y+g.vy*DT+a.h.y},ball)>7)){ a.got=null; return; }                    // he took it away from him
  if(a.got==='off'){                                  // pushed away: round the post if it was going in the corner, over the bar if it was high, or back into play
    const x=it.x-CX, wide=Math.abs(x)>30&&Math.random()<0.6, over=!wide&&it.z>28&&Math.random()<0.35, line=g.dir<0?PITCH.y1:PITCH.y0;
    M.saved=M.clock; gasp(); M.shake=0.1; Object.assign(ball,{last:g,to:null,cool:0.25,x:it.x,y:it.y,z:Math.max(0,a.h.z+a.up)});
    if(wide){ const tx=CX+Math.sign(x)*100, ty=line-out*4, L=Math.hypot(tx-it.x,ty-it.y)||1; ball.vx=(tx-it.x)/L*300; ball.vy=(ty-it.y)/L*300; ball.vz=30; }
    else if(over){ ball.vx=x; ball.vy=-out*150; ball.vz=200; } else { ball.vx=(a.s||(x<0?-1:1))*rnd(110,220); ball.vy=out*rnd(90,190); ball.vz=70; }
  } else { if(a.feet) a.feet.cool=0.6; take(g); g.hold=a.k==='dive'?0.5:0.4; }
  if(shot){ sfx.save(); show('¡Atajada!',g.name,0.8); }
}
function give(g, grass){                               // to whoever is best placed, along the ground from his hand, or far away off his foot; a goal kick, off the grass
  const b=bestPass(g), l=g.side.way.long, far=g.side.list.filter(p=>p!==g&&!p.back), low=b.m&&(b.s>105+l*60||Math.random()<0.4-l*0.35), to=low?b.m:far[Math.floor(Math.random()*far.length)];
  if(grass){ low?groundPass(g,to):highPass(g,to); return; }
  const [v,m]=viewTo(g,to.x-g.x,to.y-g.y); begin(g, low?'bowl':'punt', {v:[0,1,1,2][v],m,give:to});
}
function aiGK(g){
  const line=g.dir<0?PITCH.y1:PITCH.y0, out=g.dir<0?-1:1, extra=M.demo?0:g.isUser?M.lv.yours:M.lv.theirs, top=speedOf(g), c=ball.owner;
  if(c===g){                                          // he has it: a few steps, a look, and out it goes
    g.hold-=DT; steer(g, g.x, line+out*Math.min(BOX.deep-40,(g.y-line)*out+40), 58); if(g.hold<=0) give(g); return; }
  const free=!c&&!M.dead&&!(ball.last===g&&ball.cool>0), shot=free&&ball.vy*out<-140&&ball.last&&ball.last.side!==g.side;
  if(ball.age<0.05){ g.errX=rnd(-1,1)*(36-g.team.def*4-extra*0.7); g.react=rnd(0.07,0.25)-extra*0.006+(ball.snap||0); if(shot) g.hop=0.14; }          // how well and how soon he reads this one
  if(free && comes(g)) return;
  if(shot && ball.age>(g.react||0)){                  // a shot on its way
    const it=when(CX,g.y+out*12,0,out), x=it?it.x+(g.errX||0)*Math.min(1,it.t*1.6)+(ball.curl||0)*0.1*it.t:0, d=x-g.x;               // and while it bends he counts on it to go on bending
    if(ball.lob && it && it.z>46 && it.t>0.1){ if(ball.age>g.react+0.04) steer(g, clamp(it.x,GOAL.x0,GOAL.x1), line+out*10, top*1.12); else accelTo(g,0,0); return; }                          // over his head: back to his line as fast as he can
    if(it && Math.abs(x-CX)<115){ if(it.t<0.34 && Math.abs(d)>16) throws(g,it,d,Math.min(13+g.team.def*3+extra+(g.gift==='fly'?GIFT.fly:0),270*it.t)); else steer(g,x,g.y,top*(ball.curl?1.1:0.7)); return; }
  }
  const to=!c&&ball.to&&ball.to.side!==g.side&&!ball.lead?ball.to:ball, bx=to.x-CX, by=Math.max(10,(to.y-line)*out), db=Math.hypot(bx,by);       // to: a pass on its way, he already goes where it is going
  if(free && ball.z<20 && to===ball && by<BOX.small*1.6 && Math.abs(bx)<BOX.smallHalf*1.3 && Math.hypot(ball.vx,ball.vy)<230){                 // loose in front of him
    plan(g); if(!players.some(p=>p!==g&&p.eta<g.eta-0.1&&p.role!=='GK')){ steer(g, g.meet.x, g.meet.y, top*1.15); return; } }
  // between the ball and the middle of the goal, further out the further away it is, and out to meet whoever comes alone
  const alone=c && c.side!==g.side && by<235 && Math.abs(bx)<190 && !g.side.list.some(p=>p!==g&&p.down<=0&&(p.y-c.y)*out<0&&Math.abs(p.x-c.x)<60);
  if(c && c.side!==g.side && dist(g,ball)<28 && Math.random()<(2.4+g.team.def*0.5+extra*0.1)*DT){                  // at his feet
    const e=ball.x-g.x, side=Math.abs(e)>10&&(ball.y-g.y)*out>0, [v,m]=viewTo(g,e,ball.y-g.y); begin(g, side?'lunge':'scoop', side?{s:e<0?-1:1,m:g.dir>0?1:0,got:'has',feet:c}:{v,m,got:'has',feet:c}); return; }
  const r=alone?db*clamp(1-db/420,0.42,0.68):clamp(db*0.15,16,60);
  steer(g, clamp(CX+bx/db*r*1.2,GOAL.x0-6,GOAL.x1+6), line+out*clamp(by/db*r,12,110), alone?top*1.25:db<420?top:70);
}

/* ---------- 10. USER CONTROL ----------
   Two buttons for the ball, and a third one for the man.
     attack   A = shoot when in range, long ball otherwise     B = pass along the ground             C = take it past a rival: FEINTS
     defence  A = slide (longer reach, riskier)                B = body tackle (quicker, surer)     C = steer the next player
   A pass goes to the team-mate the wheel points at, and the arrow shows which one that is.
   What you press while a pass is on its way to your player is kept, and he does it with his first touch; a shot at a ball in the air
   is done in the air. */
let prevPass=false, prevShoot=false, prevChange=false, early=null;          // early: what is being kept, {p: for whom, low: a pass along the ground, turn: a feint, held: he had the ball already}
const coming=p=> !ball.owner&&ball.to===p;
const loose=p=> !ball.owner&&!ball.to&&!M.dead&&inShootRange(p)&&dist(p,ball)<150;                     // a rebound in front of their goal
/* Whom you steer. With the ball, whoever has it or is about to get it. When your team loses it, or a rival puts it back in play, the
   machine gives you the one who gets to it first, and from then on you choose: the third button takes you to the next one, the quickest
   to the ball first. The machine only steps in if yours is down or out of sight. */
function choose(c, press){
  const side=M.home, o=ball.owner, to=ball.to, was=M.control;
  const own=o?(o.side===side&&o.role!=='GK'?o:null):to&&to.side===side&&to.role!=='GK'?to:null;
  if(M.triedT>0 && (M.triedT-=RT)<=0) M.tried=[];
  M.next=null;
  if(own){ M.control=own; M.mine=false; M.tried=[]; }
  else if(M.dead && M.dead.side===side && M.dead.taker.role!=='GK') M.control=M.dead.taker;
  else {
    if(c && c!==was && (was.down>0&&!was.low || !M.demo&&!onScreen(was) || !M.mine&&c.eta<was.eta-0.22)) M.control=c;
    if(!M.demo){
      if(!M.dead) M.mine=true;
      const rest=side.list.filter(p=>p.role!=='GK'&&p.down<=0&&!p.act&&p!==M.control&&onScreen(p)).sort((a,b)=>a.eta-b.eta), next=()=>rest.find(p=>p!==M.control&&!M.tried.includes(p))||rest.find(p=>p!==M.control)||null;
      if(press && rest.length){ M.tried.push(M.control); M.triedT=1.2; M.control=next(); M.mine=true; }
      M.next=next();
    }
  }
  if(M.control!==was){ M.flash=0.35; early=null; if(!own) was.air=null; }
}
/* The wheel on the pitch: right is along the touchline and up is straight up the screen, which near the goals is not quite the same as across the pitch */
function thumb(){ const s=axis(), t=bearing(M.control), x=s.y*Math.cos(t), y=-s.x+s.y*Math.sin(t), l=Math.hypot(x,y)||1; return {x:x/l*s.d, y:y/l*s.d, d:s.d}; }
function pointing(){ const s=thumb(); return s.d>0.25&&!M.demo?{x:s.x/s.d,y:s.y/s.d}:null; }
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
const WALL={near:290, time:1.25};                     // a one-two: how long a pass can be for it, and how long he goes on running
function userPass(p, low){
  const m=low?passTarget(p):longTarget(p), s=axis(), aim=pointing();
  if(m&&low){ const d=dist(p,m), back=m.wall>0; groundPass(p,m); M.wise*=0.8;
    if(back){ into(m,space(p,m,null)); p.wall=0; return; }                           // the second half of a one-two goes in front of him
    if(d<WALL.near){ const q=space(m,p,null), k=230/(dist(p,q)||1); p.wall=WALL.time; p.wallTo=inside(p.x+(q.x-p.x)*k,p.y+(q.y-p.y)*k); }
    if(downFor.B){ const v=Math.hypot(ball.vx,ball.vy); late={k:'pass',p,m,to:space(p,m,aim),age:0,aim,T:-Math.log(Math.max(0.08,1-ROLL*d/v))/ROLL}; ball.vx*=0.4; ball.vy*=0.4; } return; }
  if(m){ highPass(p,m,dist(m,goalMouth(p.dir))<330); ball.seen=Math.random()<waits(); M.wise+=(1-M.wise)*0.2; late={k:'long',p,age:0,aim:s,free:false,turn:0}; return; }
  kick(p, (CX-p.x)*0.001, p.dir, low?300:400, low?10:150); sfx.kick();
}
/* The ball leaves as soon as a button goes down, and a tap is all it takes. For a moment it can still be given shape:
     the button kept down   a shot goes harder, higher and with less aim; a pass goes into space, and until that is known the ball stays on his foot
     the wheel to one side  a shot bends that way, and so does a cross or a long ball while the button is down. Only if the wheel moves after the kick: whoever keeps aiming
                            where he was aiming bends nothing
   wait, full: seconds that the button has to be down for it to count, and to count in full; pace, wild: how much faster the hardest shot is, and how far off it can go;
   bend: how much the wheel pushes the ball to one side, for: during how long; post: the nearer a shot is to the post, the less it bends that way, and never past here */
const LATE={wait:0.2, full:0.38, pace:0.22, wild:24, bend:220, for:0.4, post:76}, downFor={A:0,B:0};
let late=null;                                       // the last kick of the one who plays, while something can still be done with it
function shapeBall(){
  const l=late, b=ball; if(!l) return;
  if(b.owner||b.by!==l.p||b.last!==l.p||b.age<l.age||M.dead){ late=null; return; }              // somebody has touched it
  l.age=b.age; b.curl=0; const v=Math.hypot(b.vx,b.vy);
  if(l.k==='pass'){
    if(downFor.B&&downFor.B<LATE.wait) return; late=null; const m=b.to;
    if(downFor.B) into(m,space(l.p,m,l.aim)); else { const T=Math.max(0.1,l.T-b.age), a=inside(m.x+m.vx*T*0.85,m.y+m.vy*T*0.85); send(a.x,a.y,T); }          // to his feet it gets there when it would have
    return;
  }
  const g=goalMouth(l.p.dir), T=Math.max(0.08,(g.y-b.y)/b.vy), shot=l.k==='shot';
  if(shot&&l.load<1&&l.on){ const w=clamp((downFor.A-LATE.wait)/(LATE.full-LATE.wait),0,1), more=w-l.load; l.on=downFor.A>0;
    if(more>0){ const f=1+LATE.pace*more; l.load=w; b.vx=b.vx*f+l.off*more/T; b.vy*=f; b.vz=(lerp(l.low,l.high,w)-b.z)*f/T+GRAV/2*T/f; } }
  if(b.age>LATE.for){ if(!shot||l.load>=1||!l.on) late=null; return; }
  const s=axis(), a=l.aim; if(s.d<0.25||a.d<0.3||(s.x*a.x+s.y*a.y)/(s.d*a.d)<0.77) l.free=true; if(!l.free||s.d<0.25||!shot&&!downFor.A) return;
  const t=thumb(), nx=-b.vy/v, ny=b.vx/v, side=(t.x*nx+t.y*ny)/t.d; if(Math.abs(side)<0.35) return;
  const land=shot?T:(b.vz+Math.sqrt(b.vz*b.vz+2*GRAV*b.z))/GRAV, x=b.x+b.vx*land, y=b.y+b.vy*land, away=((x-CX)*nx+(shot?0:(y-CY)*ny))*side>0, e=inside(x,y);         // away: it goes further from the middle
  const d=LATE.bend*(l.p.gift==='bend'?GIFT.bend:1)*side*DT*(!away?1:shot?clamp((LATE.post-Math.abs(x-CX))/22,0,1):e.x===x&&e.y===y?1:0); turnBall(d); l.turn+=d/v; if(shot&&!b.lob&&Math.abs(l.turn)>0.07) b.how='de comba';
}
/* a shot can go over the goalkeeper when he has come out: with the wheel back, away from the goal */
function overHim(p){
  const a=pointing(), k=other(p.side).gk, g=goalMouth(p.dir); return !!a&&a.y*p.dir<-0.6&&inShootRange(p)&&(g.y-k.y)*p.dir>34&&(k.y-p.y)*p.dir>20&&laneGap(p,k.x,k.y)>22;
}
function knockLoose(by, victim){
  const a=Math.atan2(by.face.y, by.face.x)+rnd(-0.6,0.6);
  ball.owner=null; ball.last=by; ball.to=null; ball.cool=0.16;
  ball.vx=Math.cos(a)*150; ball.vy=Math.sin(a)*150; ball.vz=26;
  if(victim){ victim.feint=victim.low=null; victim.down=0.75; victim.vx=by.vx*0.5; victim.vy=by.vy*0.5; M.shake=0.12; buzz(35); }
  dust(ball.x,ball.y,8); sfx.thud();
}
function maybeFoul(by, victim, prob){
  const team=other(by.side), box=victim&&inBox(victim)&&Math.abs(victim.y-goalMouth(-by.dir).y)<BOX.deep+8;
  if(box&&by===M.control) prob*=0.55;
  if(Math.random() >= prob*(M.weather==='lluvia'?1.35:1) || box&&(M.demo||by.isUser&&by!==M.control)) return false;               // a penalty against you is always your own doing
  if(victim){ victim.feint=victim.low=null; victim.down=0.9; victim.vx=victim.vy=0; } dust(ball.x,ball.y,10); sfx.thud(); M.shake=0.2; buzz(70);
  if(box){ penalty(team); return true; }
  setDead('freekick', team, victim?victim.x:ball.x, victim?victim.y:ball.y);
  show('Falta', 'Tiro libre para '+team.team.short, 1.5);
  return true;
}
function userControl(near){
  const side=M.home, c=near.first; for(const k in downFor) downFor[k]=touch[k]||isDown(k)?downFor[k]+RT:0; shapeBall(); const C=IN.change(), turn=C&&!prevChange; prevChange=C; choose(c,turn&&M.had<=0); M.had=ball.owner===M.control?0.25:Math.max(0,M.had-RT);
  const p=M.control, s=thumb(), a=s, B=IN.pass(), A=IN.shoot(), pass=B&&!prevPass, fire=A&&!prevShoot&&!pass; prevPass=B; prevShoot=A;
  if(pass&&downFor.B) downFor.B=RT; if(fire&&downFor.A) downFor.A=RT;                  // it counts from the press
  if(early && (early.p!==p || !coming(p)&&!loose(p)&&ball.owner!==p)) early=null;              // it was cut out on the way
  if(M.dead && M.dead.taker===p || p.act) return;       // he walks to the ball by himself, or is in the middle of a finish
  M.idle = s.d<0.05 && !A && !B && !C && !early && !p.air ? M.idle+RT : 0;
  if(p.down>0 || p.lunge || p.lost>0){ if(p.low&&ball.owner===p&&(pass||fire)) early={p,low:pass,held:true}; return; }          // with the ball at his feet, he does it when he is up
  if(p.feint){ if(pass||fire) p.feint.then={low:pass}; return; }                     // he does it when he has finished
  if(M.demo || M.idle>(M.lv.help>1.2?0.8:2.5)){ aiPlayer(p, M.has===side&&!ball.owner||ball.owner&&ball.owner.side!==side||p===c?'chase':'shape'); return; }     // nobody touching the controls
  if(coming(p) && p.slide<=0){                          // a pass is on its way: he goes to meet it
    if(ball.age>0.12 && (pass||fire)){ p.air=fire?M.up||airPlan(p):null; early=p.air?null:{p,low:pass}; }      // a double tap on the pass before does not count
    else if(ball.age>0.12 && turn && !p.air) early={p,turn:true};
    const q=late&&late.k==='pass'&&late.m===p&&downFor.B>0.07?late.to:p.meet; passTarget(p); if(!goesUp(p)) steer(p, q.x, q.y, speedOf(p)); return;          // he starts to run while the button is still going down
  }
  if(goesUp(p)) return;
  p.rest=false;
  if(p.slide<=0 && p.charge<=0){ if(a.d>0.05) accelTo(p, a.x*speedOf(p), a.y*speedOf(p)); else accelTo(p,0,0); }

  if(ball.owner===p){                                   // ---- attacking ----
    passTarget(p);                                      // keeps the arrow up to date
    if(turn && !early || early && early.turn){ early=null; if(p.trick<=0){ const t=trickOf(p); feint(p,t.k,t.x,t.y); return; } }
    const first=!!early&&!early.held, low=pass||!!early&&early.low, high=fire||!!early&&!early.low; early=null;
    if(low) userPass(p, true);
    else if(high && !inShootRange(p)) userPass(p, false);
    else if(high && overHim(p)) lob(p, a);
    else if(high){ shoot(p, 1, a.d>0.2?a:null, first, true); const T=Math.max(0.1,(goalMouth(p.dir).y-ball.y)/ball.vy); late={k:'shot',p,age:0,aim:axis(),free:false,turn:0,load:0,on:true,off:rnd(-1,1)*LATE.wild,low:ball.vz*T-GRAV/2*T*T,high:rnd(22,45)}; }
  }else if(fire && loose(p)){ p.air=M.up||airPlan(p); if(!p.air) early={p,low:false};
  }else if((fire || pass) && p.cool<=0){                // ---- defending ----
    const t=ball.owner||ball, d=dist(p,t);
    if(pass){ const to=d<95&&d>1?{x:(t.x+(t.vx||0)*0.1-p.x)/d,y:(t.y+(t.vy||0)*0.1-p.y)/d}:p.face; p.charge=0.30; p.cool=0.8; p.vx=to.x*300; p.vy=to.y*300; }      // B: body tackle, towards the ball when it is within reach
    else {                                              // A: slide, to where they are going to meet. Whoever was running somewhere else goes down with less impulse
      let x=p.face.x, y=p.face.y, l=1; if(d<110&&d>1) for(let i=0,T=0;i<3;i++){ x=t.x+(t.vx||0)*T-p.x; y=t.y+(t.vy||0)*T-p.y; l=Math.hypot(x,y)||1; T=clamp((l-20)/speedOf(p),0,0.45); }
      x/=l; y/=l; goDown(p,x,y,p.vx*x+p.vy*y+38,p.gift==='reach'?0.6:0.5,SLIDE.up); p.cool=1.05; }
    p.read=p.past=false;
  }
  if(p.slide<=0 && p.charge<=0) tryAutoTackle(p, M.lv.help);
  /* contact: neither move hands you the ball, you still have to collect it. Just before, the rival may see you come (duel) and take it away, and that is seen too */
  if(p.slide>0 || p.charge>0){
    const c=ball.owner, d=c?dist(p,c):99, behind=!!c&&(p.x-c.x)*c.face.x+(p.y-c.y)*c.face.y<-6,                        // from behind the rival hardly sees him come, and the heel that he leaves behind is nearer
      reach=(p.slide>0?(M.weather==='lluvia'?17:21)+(behind?8:0):16)+(p.gift==='reach'?GIFT.reach:0);
    if(c && c.role!=='GK' && c.side!==side){
      if(!p.read && d-reach<0.17*Math.hypot(p.vx-c.vx,p.vy-c.vy)){ p.read=true; const sees=()=>Math.random()>=M.lv.duel*(behind?0.6:1); if(!c.feint && c.trick<=0 && sees() && (p.charge>0||sees())){ dodge(c,p,p.slide>0?'slide':'stab'); p.cool=1.1; } }                       // a slide is harder to get over
      if(c.feint){ if(d<reach+4 && !p.past){ p.past=true; if(maybeFoul(p, c, p.slide>0?(behind?0.7:0.5):(behind?0.22:0.14))) p.charge=0; } }                                    // beaten, and he goes past; or takes the man with him
      else if(d<reach){ knockLoose(p, p.charge>0?c:null); if(p.low) p.slide=Math.min(p.slide,Math.max(0.12,0.3-p.low.t)); p.charge=0; }
    } else if(!c && d>0 && dist(p,ball)<reach && ball.cool<=0 && ball.z<16) take(p);                // sliding onto a loose ball is fine
  }
}
/* What the third button would do with the ball: it depends on where the wheel points, next to the way he was running a moment ago. Still, or back, he lifts it */
function trickOf(p){
  const s=thumb(), c=p.course; if(s.d<0.25) return {k:'lift'};
  const x=s.x/s.d, y=s.y/s.d, l=Math.hypot(c.x,c.y)||1, along=(x*c.x+y*c.y)/l; return {k:along>0.64?'push':along<-0.64?'lift':'cut',x,y};
}

/* ---------- 11. RULES ---------- */
const calm=()=>{ for(const p of players) p.air=p.lunge=p.feint=null; };                 // whatever they were at, it is over
function setDead(type, side, x, y){
  Object.assign(ball,{x:clamp(x,PITCH.x0-6,PITCH.x1+6),y:clamp(y,PITCH.y0-6,PITCH.y1+6),z:0,vx:0,vy:0,vz:0,owner:null,to:null,cool:0.35}); early=late=null; M.mine=false; calm();
  let best=null,bd=1e9;
  for(const p of side.list){ if((p.role==='GK')!==(type==='goalkick')||p.down>0) continue;
    const d=dist(p,ball); if(d<bd){bd=d;best=p;} }
  M.dead={type, side, taker:best||side.list[3], t:{corner:2,goalkick:1.4}[type]||0.9}; M.has=side; M.box=type==='corner'?4.2:0;
  const label={throwin:'Saque de banda', corner:'Tiro de esquina', goalkick:'Saque de meta', freekick:'Tiro libre'}[type];
  show(label, side.team.short, 1.0);
  sfx.whistle();
}
/* a goal in words, the way one tells it: «De chilena, Fulano de su equipo» and, in the list, who gave it to him */
function tale(g, all){
  const how=g.how?g.how[0].toUpperCase()+g.how.slice(1)+', ':'', from=all&&g.fed?(g.fed.by===1?', a pase del portero':`, a ${g.fed.high?'centro':'pase'} de ${g.fed.name}`):'';
  return how+g.name+' de '+g.team.short+from;
}
const PARTY=4.8, SEEN=1.5;                               // seconds of celebration, and of those, the first ones: the ball in the net and nothing over the picture
function scoreGoal(scoringSide){
  const i = scoringSide===M.home?0:1;
  const last=ball.last, by=ball.by.side!==scoringSide&&last.side===scoringSide&&last.role!=='GK'?last:ball.by, own=by.side!==scoringSide, fed=          // off one of his own men it is his
    !own&&by.fed&&M.clock-by.fed.at<5?by.fed:null;
  const g={at:minute(), side:i, num:by.num, name:by.name, team:by.side.team, how:own?'en contra':by!==ball.by?'de rebote':ball.how, fed};
  M.score[i]++; M.goals.push(g); M.scorer=scoringSide;
  const near=scoringSide.list.filter(p=>p.role!=='GK').sort((a,b)=>dist(a,ball)-dist(b,ball))[0];
  M.hero=own||by.role==='GK'?near:by;
  calm(); M.phase='goal'; M.pt=PARTY; M.to={x:Math.min(M.hero.x,Math.max(PITCH.x0+48,M.hero.x-370)), y:goalMouth(scoringSide.dir).y-scoringSide.dir*fansOf(scoringSide)}; M.shake=0.3; sfx.goal(); cheers(scoringSide); buzz([40,60,120]);
  for(let n=0;n<70;n++) M.bits.push({x:CX+rnd(-200,200), y:ball.y+rnd(-190,190), z:rnd(60,190), vx:rnd(-24,24), vy:rnd(-24,24), vz:rnd(-50,-25), t:rnd(2,3.6), g:0, c:n%3?scoringSide.kit.shirt:scoringSide.kit.alt});       // coloured paper
  hideMsg();                                             // the message can wait
  M.nextKick = other(scoringSide);
}
function travel(b, dt){                                 // the ball on its own, through the air or along the grass
  const k=Math.exp(-(b.z>1?0.12:ROLL)*dt); b.x+=b.vx*dt; b.y+=b.vy*dt; b.vz-=GRAV*dt; b.z+=b.vz*dt;
  if(b.z<=0){ b.z=0; b.vz=b.vz<-40?-b.vz*0.42:0; } b.vx*=k; b.vy*=k; return b;
}
function updateBall(){
  if(ball.cool>0) ball.cool-=DT;
  ball.age+=DT; ball.px=ball.x; ball.py=ball.y;          // where it was a moment ago, for saves and goals
  if(ball.owner){
    const o=ball.owner, bob=Math.sin(o.anim*Math.PI*4)*1.4;
    ball.vx=ball.vy=ball.vz=0;
    if(o.role==='GK'){ const [f,m,up]=poseOf(o), h=hands(f,m,o); if(h) Object.assign(ball,{x:o.x+h.x,y:o.y+h.y,z:Math.max(0,h.z+up)}); return; }       // in his hands
    if(o.feint) Object.assign(ball,onFeint(o)); else { const far=!o.low?10+bob:o.low.rise?lerp(16,10,1-o.down/o.low.up):20; ball.x=o.x+o.face.x*far; ball.y=o.y+o.face.y*far+2; ball.z=0; }       // on the grass he has it at the end of his leg
    if(M.phase==='play' && ball.x>GOAL.x0 && ball.x<GOAL.x1){     // walking it in is a goal too
      if(ball.y<PITCH.y0&&o.dir<0) scoreGoal(attackingTop()); else if(ball.y>PITCH.y1&&o.dir>0) scoreGoal(attackingBottom()); else ball.y=clamp(ball.y,PITCH.y0+1,PITCH.y1-1);
    }
    return;
  }
  if(ball.spin){ if(ball.age>LATE.for||ball.last!==ball.by) ball.spin=ball.curl=0; else { turnBall(ball.spin*DT); ball.curl=0; } }          // the machine's own bend: the goalkeeper does not count on it
  travel(ball,DT);
  if(Math.hypot(ball.vx,ball.vy)<6){ ball.vx*=0.9; ball.vy*=0.9; }
  if(ball.to && ball.age>3) ball.to=null;
  // goals and woodwork (where exactly it crossed the line)
  for(const [line,side] of [[PITCH.y0,attackingTop()],[PITCH.y1,attackingBottom()]]){
    if((ball.py-line)*(ball.y-line)>0 || ball.py===ball.y || (ball.py-CY)*(ball.y-line)<0) continue;      // only from the pitch outwards
    const x=lerp(ball.px, ball.x, clamp((line-ball.py)/(ball.y-ball.py),0,1));
    if(ball.z<GOAL.barZ+3 && Math.min(Math.abs(x-GOAL.x0),Math.abs(x-GOAL.x1))<4.5){ sfx.post(); gasp(); M.shake=0.16; M.saved=M.clock; ball.y=line-(ball.y-line); ball.vy*=-0.55; ball.vx=(x-CX>0?1:-1)*rnd(-120,60); ball.to=null; return; }
    if(x>GOAL.x0 && x<GOAL.x1 && ball.z<GOAL.barZ){ scoreGoal(side); return; }
    if(M.phase==='play' && ball.by && ball.by.side===side && Math.abs(x-CX)<130 && ball.z<GOAL.barZ+34 && ball.age<1.6) gasp();      // so near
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
  const q=ball.lead, runs=q&&(q.x-ball.x)*ball.vx+(q.y-ball.y)*ball.vy>45*Math.hypot(ball.vx,ball.vy);          // into space: he lets it run until it is nearly there
  let p=null, bd=14; for(const o of players){ if(o.role==='GK'||o.down>0||o.cool>0||o.air||o.act||runs&&o===ball.to) continue; const d=dist(o,ball)-(o===ball.to?4:0); if(d<bd){ bd=d; p=o; } }
  if(!p) return;
  const spd=Math.hypot(ball.vx,ball.vy), mine=ball.last&&p.side===ball.last.side;
  if(ball.z>=18){                                         // too high for the feet: out of danger with his head. To score with it, it has to be wanted (airPlan)
    if(ball.z<=44 && ball.vz<=0 && dist(p,goalMouth(-p.dir))<330){ p.cool=0.35; head(p, rnd(-0.9,0.9), p.dir, 300, 150); sfx.pass(); }
    return;
  }
  if(mine ? spd<540 : Math.random() < clamp(0.35+brain(p).read*0.55-(spd-240)/900,0.12,0.95)) take(p);
  else { p.cool=0.4; if(spd>260 && Math.random()<0.55){ const a=Math.atan2(ball.vy,ball.vx)+rnd(-0.9,0.9); ball.vx=Math.cos(a)*spd*0.5; ball.vy=Math.sin(a)*spd*0.5; ball.vz=60; ball.last=p; ball.to=null; ball.cool=0.2; sfx.save(); } }        // off his shin, or straight past him
}

/* ---------- 12. MATCH UPDATE ---------- */
function updateMatch(){
  if(msgT>0 && (msgT-=RT)<=0) hideMsg();
  if(M.phase!=='play'){ pace(1); M.chance=false; M.up=M.next=null; } if(M.shake>0) M.shake-=RT; if(M.flash>0) M.flash-=RT;
  for(const b of M.bits){ b.t-=RT; b.x+=b.vx*RT; b.y+=b.vy*RT; b.vz-=(b.g===undefined?GRAV:b.g)*RT; b.z=Math.max(0,b.z+b.vz*RT); if(!b.z) b.vx=b.vy=0; } if(M.bits.length) M.bits=M.bits.filter(b=>b.t>0);
  if(M.phase==='sede'){                                  // first a look at the ground; any button goes on
    const A=IN.any(); if(A&&!prevShoot) M.pt=0; prevShoot=prevPass=prevChange=A; M.pt-=RT;
    for(const p of players) legs(p);
    if(M.pt>0) openingShot(); else { zoom(1); pointAt(ball); M.phase='kickoff'; M.pt=1.8; sfx.whistle(); show('Atacás hacia la '+attackWord(),'',2.2); }
    return;
  }
  if(M.phase==='kickoff'){
    M.pt-=RT; if(M.news&&M.pt<=1.6){ show(M.news,M.away.team.short,1.6); M.news=''; }
    if(M.pt<=0){ M.phase='play'; take(M.kickSide.list[1+ACE]); }
    else { for(const p of players){ integrate(p); legs(p); } cameraUpdate(); return; }
  }
  if(M.phase==='goal'){
    M.pt-=RT; if(M.pt<=PARTY-SEEN&&M.pt+RT>PARTY-SEEN) show('¡GOOOL!', tale(M.goals[M.goals.length-1]), 2.4, 'gol');                // now that it has been seen, and under the scorer
    const A=IN.any(); if(A&&!prevShoot&&M.pt<PARTY-SEEN-0.6) M.pt=0; prevShoot=prevPass=prevChange=A;                     // any button goes on
    if(!ball.owner){                                   // the net stops the ball
      ball.x+=ball.vx*DT; ball.y+=ball.vy*DT; ball.vz-=GRAV*DT; ball.z=Math.max(0,ball.z+ball.vz*DT);
      if(ball.y<PITCH.y0-22||ball.y>PITCH.y1+22){ ball.y=clamp(ball.y,PITCH.y0-22,PITCH.y1+22); ball.vx*=0.8; }
      ball.x=clamp(ball.x,GOAL.x0+5,GOAL.x1-5);
    }
    let i=0; for(const p of players){                    // the scorer runs to the stand and his team-mates after him; the others stop where they are
      if(p.act) acting(p);                             // he comes down first
      else if(p===M.hero && M.pt<PARTY-0.6 && Math.abs(p.x-M.to.x)>14) steer(p, M.to.x, M.to.y, 195);
      else if(p.side===M.scorer && p.role!=='GK' && p!==M.hero && i<6 && dist(p,M.hero)<620){ i++; steer(p, M.hero.x+Math.cos(i*1.05)*31, M.hero.y+Math.sin(i*1.05)*31, speedOf(p)); }
      else accelTo(p,0,0);
      integrate(p); legs(p);
    }
    if(M.pt<=0){ hideMsg(); resetPositions(M.nextKick); M.phase='kickoff'; M.pt=1.6; if(M.rescue) show(stands(M.score), wants(M.rescue,M.score), 1.8); }
    cameraUpdate(); return;
  }
  if(M.phase==='half'){
    M.pt-=RT;
    if(M.pt<=0){
      if(M.half===4){ startPens(); return; }
      M.half++; M.clock=0; swapEnds(); resetPositions(M.half%2?M.home:M.away);
      M.phase='kickoff'; M.pt=M.news?3.8:2.2; sfx.whistle(); show(['Segundo tiempo','Tiempo extra','Segundo tiempo extra'][M.half-2], 'Ahora atacás hacia la '+attackWord(), 2.2); }
    return;
  }
  if(M.phase==='ft'){ M.pt-=RT; if(M.pt<=0) finishMatch(M.score[0]>M.score[1]); return; }
  if(M.phase==='penal'){ M.pt-=RT; for(const p of players){ if(p.act) acting(p); else accelTo(p,0,0); integrate(p); legs(p); } if(M.pt<=0) M.phase='pens'; cameraUpdate(); return; }
  if(M.phase==='pens'){ updatePens(); return; }
  feel();

  if(M.box>0 && (!M.kicker || ball.owner!==M.kicker)){ M.box-=DT; M.kicker=null; }        // they wait in front of the goal until the corner is taken
  if(M.dead){                                            // somebody walks to the ball and puts it back in play
    M.dead.t-=DT;
    const tk=M.dead.taker; steer(tk, ball.x, ball.y-(tk.role==='GK'?tk.dir*11:0), speedOf(tk));
    if((M.dead.t<=0 && dist(tk,ball)<26) || M.dead.t<-3){
      const corner=M.dead.type==='corner'; M.cross=corner&&(tk.side!==M.home||M.demo); M.kicker=corner?tk:null; M.dead=null; if(tk.role==='GK') give(tk,true); else take(tk);
    }
  }
  if(ball.owner) M.has=ball.owner.side; else if(ball.to) M.has=ball.to.side;

  const near=[chasers(M.home),chasers(M.away)]; for(const s of [M.home,M.away]) if(s.rush>0) s.rush-=DT;
  userControl(near[0]);
  for(const p of players){
    const {first,second}=near[p.side===M.home?0:1], c=ball.owner, w=p.side.way, far=M.has!==p.side?Math.abs(ball.y-goalMouth(-p.dir).y)/(PITCH.y1-PITCH.y0):0;          // far: how far from his goal the others have it, 0 to 1
    if((p===M.control && p.role!=='GK') || (M.dead && p===M.dead.taker)){ /* the thumbs, or walking to the ball */ }
    else {
      let role='shape';
      if(M.dead){ /* everybody back to his place */ }
      else if(c ? c.side!==p.side && c.role!=='GK' : ball.to ? ball.to===p || (ball.to.side!==p.side && ball.age>(1-brain(p).read)*0.55) : true){
        if(p===first || p===ball.to) role=far>limit(w)&&(c||ball.to)?'shape':'chase';
        else if(p===second && c) role=(p.isUser&&M.lv.help>1.2)||dist(c,goalMouth(-p.dir))<330||w.press>0&&far>1-w.press*0.65?'chase':far>limit(w)?'shape':'cover';         // two at once near the goal, and further out those who press
      }
      aiPlayer(p, role);
    }
    if(p.act) acting(p); else if(p.lunge) lunging(p); else if(p.lost>0){ p.vx*=0.9; p.vy*=0.9; } if(p.feint) feinting(p);
    integrate(p);
  }
  for(let i=0;i<players.length;i++) for(let j=i+1;j<players.length;j++){           // nobody walks through anybody
    const a=players[i], b=players[j], dx=b.x-a.x, dy=b.y-a.y, d=Math.hypot(dx,dy), low=!a.low!==!b.low, r=low?10:13;
    if(d>0 && d<r){ const f=low?(a.low?0:1):a.role==='GK'&&a.act?0:b.role==='GK'&&b.act?1:0.5, push=r-d; a.x-=dx/d*push*f; a.y-=dy/d*push*f; b.x+=dx/d*push*(1-f); b.y+=dy/d*push*(1-f); }          // but a goalkeeper on his way to the ball makes his own way, and so does whoever is sliding: the one on his feet gets out of it
  }
  for(const p of players) legs(p);
  updateBall();
  cameraUpdate();

  if(M.phase!=='play') return;
  M.clock+=RT; const left=periodLen()-M.clock;
  if(left<=0 && !(left>-2&&shooting()) && !(left>-3&&lastAttack())){          // a draw that has to be settled goes on: extra time, all of it, and then penalties
    const level=M.score[0]===M.score[1], on=M.half%2===1||(M.knockout&&level);
    M.phase=on?'half':'ft'; M.pt=M.rescue?1.5:2.4; sfx.whistle();
    if(!on) show(!M.rescue?'Final del partido':saves(M.rescue,M.score)?'¡Lo rescataste!':'No alcanzó','',2.4); else if(M.half%2) show(M.half===1?'Medio tiempo':'Cambio de lado','',2.4);
    else show('Empate '+M.score.join(' a '),M.half===2?'Se juega tiempo extra':'Se define en penales',2.4);
  }
}
/* The whistle waits for a shot on its way; and, in a match to rescue, for the attack of whoever still needs a goal */
const shooting=()=>!ball.owner&&!ball.to&&ball.last&&ball.age<1.5&&ball.vy*ball.last.dir>150?ball.last:null;
const lastAttack=()=>M.rescue&&!saves(M.rescue,M.score)&&M.has===M.home&&!M.dead&&Math.abs(goalMouth(M.home.dir).y-ball.y)<330;
/* How near a goal is: heat, 0 to 1, is what the public feels. And your moment: a ball in the air for your man in front of their goal,
   or nobody left but the keeper. Then everything goes a little slower, for a moment, so that you can choose. */
function feel(){
  const p=M.control, g=M.has&&goalMouth(M.has.dir), h=g&&!M.dead?clamp(1.2-Math.hypot(g.x-ball.x,g.y-ball.y)/520,0,1):0; M.heat+=(h-M.heat)*0.04;
  M.up=!M.demo&&!p.act&&(coming(p)||loose(p))?p.air||airPlan(p,M.up&&M.up.k):null;                                  // the finish in the air he could try now, or the one he is going for
  const air=!M.demo&&(p.act&&p.act.t<0.1&&!p.act.done||M.up&&M.up.t<0.55), alone=!M.demo&&ball.owner===p&&inShootRange(p)&&dist(p,goalMouth(p.dir))<290&&laneGap(p,CX,goalMouth(p.dir).y)>40;
  M.chance=air||alone; M.spare=air||alone?Math.max(-1,M.spare-RT):Math.min(0.8,M.spare+RT*0.25);          // spare: how much slow time is left. It comes back little by little
  pace(lerp(slow, air&&M.spare>-0.8?0.6:alone&&M.spare>0?0.75:1, 0.16));
}
const LOOK=4.6;                                          // seconds of opening shot
function openingShot(){                                  // the whole ground from far away, along the stand to the middle, and then down to the pitch and closer
  const t=1-M.pt/LOOK, ease=v=>{ v=clamp(v,0,1); return v*v*(3-2*v); }, k=ease((t-0.66)/0.34), sky=wholeGround(), far=DF*BACK, turn=Math.atan(-330*(1-ease(t/0.8))/far); zoom(1); const play=framing({x:CX,y:CY});
  zoom(Math.pow(clamp(Math.min(VIEW[1]/(TOPY+58-sky),VIEW[0]/330),0.4,1),1-k)); cam.turn=turn; cam.lens=lerp(far/Math.cos(turn),play.lens,k); cam.up=0; cam.up=lerp(TOP-look().Y-cam.lens/DF*(EYE.up-highAt(sky)),play.up,k);          // with the sky at the top
}
function cameraUpdate(){                                 // follows the ball, and shows a little more of where the play is going
  const goal=M.phase==='goal', f=goal&&M.pt<=PARTY-SEEN?M.hero:ball, on=M.phase==='play', o=ball.owner, shot=on?shooting():null, t=o||ball.to||shot,
    g=goal?f===ball&&goalMouth(M.scorer.dir):on&&t&&t.role!=='GK'&&inShootRange(t)&&goalMouth(t.dir), F=look().F, half=Math.atan(W/2/F);          // g: the goal that has to be in the picture
  const to={x:g&&on&&!o&&ball.to?(f.x+t.x)/2:f.x, y:f.y+(o||g||!on?0:ball.vy*0.2)}, l=bearing(to); let turn=l, up=0; if(on&&o&&o.role!=='GK'&&!g) turn=bearing({x:to.x,y:to.y+o.dir*W*(UI<1?0.2:0.13)/KX});
  if(g){ const m=W*(UI<1?0.38:0.36)/F, n=clamp(88-VH*0.24,0,46); turn+=clamp(bearing(g)-turn,-m,m); up=clamp((see(to)[1]-see(g,GH/2)[1])*0.7,-n,n); }       // near their goal it turns and tilts, so that the goal can be seen; and more on a phone, where less of the pitch fits
  if(UI<1&&on&&!shot){                                   // on a phone less of the pitch fits: it moves over so that you see your man too, as long as the ball does not get to the edge
    const both=(v,a,ra,b,rb)=>clamp(clamp(v,a-ra,a+ra),b-rb,b+rb), me=M.control, len=away(to.x)/Math.cos(l)*Math.cos(l-turn), base=VH*(1-MID)+EYE.up, row=o=>{ const b=bearing(o); return base-EYE.up*len*Math.cos(b)/away(o.x)/Math.cos(b-turn); };          // row: how far each one is from the bottom, as things are
    turn=both(turn,bearing(me),half*(1-28/W),bearing(ball),half*(1-(g?56:72)/W)); up=both(up,row(me)-VH/2+8,VH/2-24,row(ball)-VH/2,VH/2-40);
  }
  const v=framing(to,turn,up,g?{x:GOAL.x1,y:g.y}:null), k=onScreen(f)?1:2; cam.turn=lerp(cam.turn,v.turn,(g?0.07:0.09)*k); cam.lens=lerp(cam.lens,v.lens,0.09*k); cam.up=lerp(cam.up,v.up,0.09*k);          // and in a hurry if the ball is out of the picture, as when it goes to a corner
}
function finishMatch(won){
  M.over=true; M.won=won;
  if(M.demo) startDemo(); else matchEnded();
}

/* ---------- 13. PENALTIES (played, not simulated) ----------
   The same wheel and the same button for the kicker and for the goalkeeper. The wheel says where: left and right, up and down.
     kicking   pressing starts the run-up. The longer it is held the harder he hits it, and the wider the ring in which the ball can end up
     keeping   he walks along the line, facing the kicker, and flies when you press. Where he stands matters: near a post he covers it better and leaves
               the other one open, and the kicker can see it. The moment to do it is the kick
   Everything is measured on the goal, in view units: x from the middle, z from the grass. */
const PEN={run:0.95, hold:0.8, post:100, bar:62, chest:26, pace:80, yours:75.44, theirs:92};       // seconds of run-up, and of pressing until it is as hard as he can; half the goal and its height; where the goalkeeper's gloves are while he waits, how much yours walks in a second, and how far the gloves of each get
const flight=p=>lerp(0.66,0.36,p);                   // seconds until the ball gets there, by the strength of the kick, 0 to 1
const spread=p=>(4+40*p*p)*(M.lv.steady*0.4+0.6)*(1.24-M.home.team.tec*0.06);                                          // and how far from the mark it can go
const PEN0={phase:'ready', anim:0, x:0, z:PEN.chest, load:0, held:false, finger:null, shot:null, dive:null, plan:null, end:'', res:null, g:0, v:0, ph:0, steps:false, to:0, wait:0.3, back:false};          // g: where the goalkeeper is on the line
function startPens(){
  M.phase='pens'; pens=Object.assign({a:[],b:[],turn:0,t:1,done:false,winner:null},PEN0);
  show('Penales','',1.0); sfx.whistle();
}
/* one penalty in the middle of a match: the same screen, one kick, and the match goes on */
function penalty(side){
  Object.assign(ball,{owner:null,to:null,vx:0,vy:0,vz:0,z:0}); M.phase='penal'; M.pt=1.5; M.dead=null; M.box=0; early=null;
  pens=Object.assign({a:[],b:[],turn:side===M.home?0:1,one:side,t:0.9,done:false,winner:null},PEN0);
  sfx.whistle(); gasp(); show('¡Penal!','para '+side.team.short,1.5);
}
function penaltyDone(){                              // everybody was waiting outside the area
  const {one:side,end,shot,g:at}=pens, x=clamp(shot.x,-PEN.post,PEN.post)*0.75, dir=x<0?-1:1, g=goalMouth(side.dir), out=-side.dir, line=side.dir<0?PITCH.y0:PITCH.y1, k=side.list[1+ACE], gk=other(side).gk; pens=null;
  for(const p of players){ p.act=p.air=p.fed=p.low=null; p.down=p.slide=p.charge=p.kickT=0; p.vx=p.vy=0; if(p.role!=='GK'&&inBox(p)&&Math.abs(p.y-line)<BOX.deep) p.y=line+out*(BOX.deep+rnd(12,70)); }
  Object.assign(k,{x:CX-6,y:line+out*(BOX.spot+14)}); k.face={x:0,y:side.dir}; Object.assign(gk,{x:CX+(end==='ataja'?x*0.6:at*0.75),y:line+out*14}); M.phase='play'; M.has=side; M.saved=M.clock;
  Object.assign(ball,{owner:null,last:k,by:k,to:null,age:9,cool:0.2,z:0,vx:0,vy:0,vz:0,how:'de penal'});
  if(end==='gol'){ Object.assign(ball,{x:CX+x*0.8,y:g.y-out*8}); scoreGoal(side); }
  else if(end==='fuera'||end==='arriba') setDead('goalkick', other(side), CX+dir*50, line+out*48);
  else if(end==='ataja'&&shot.grip){ take(gk); gk.hold=0.8; }
  else Object.assign(ball,{last:end==='ataja'?gk:k,x:CX+x,y:line+out*30,vx:dir*rnd(20,90),vy:out*rnd(120,190),vz:60});                                     // off his gloves or the frame, and whoever gets there first
  pointAt(ball);
}
function penUserKicks(){ return pens.turn%2===0; }      // the first of the pair is always the person
function penSettled(){
  const ga=pens.a.filter(Boolean).length, gb=pens.b.filter(Boolean).length;
  const na=pens.a.length, nb=pens.b.length, rem=n=>Math.max(0,5-n);
  if(na<=5 && nb<=5 && (ga>gb+rem(nb) || gb>ga+rem(na))) return ga>gb?0:1;
  if(na>=5 && nb>=5 && na===nb && ga!==gb) return ga>gb?0:1;
  return null;
}
function point(mine){                                 // the wheel, the arrows or a finger on the goal say where
  const P=pens, s=axis(), f=P.finger, to=(x,z,k)=>{ P.x+=(x-P.x)*k; P.z+=(z-P.z)*k; };
  if(f) to(f.x-(mine?0:P.g),f.z,mine?0.6:1);
  else if(mine&&!touch.jx&&!touch.jy){ P.x+=s.x*170*DT; P.z-=s.y*100*DT; }            // with the arrows the kicker moves his mark, and it stays there
  else if(!mine||s.d>0) to(s.x*(mine?112:118),PEN.chest-s.y*(mine?48:54),0.35);        // and the goalkeeper's comes back to him when nobody tells him anything
  const g=mine?0:P.g; P.x=clamp(P.x,-94-g,94-g); P.z=clamp(P.z,4,56);
}
function walks(v){                                    // along the line, with small steps, always facing the kicker
  const P=pens, was=P.g; P.v+=clamp(v-P.v,-500*DT,500*DT); P.g=clamp(P.g+P.v*DT,14-PEN.post,PEN.post-14); P.ph=((P.ph-(P.g-was)*CM/BIG_GK/SIDE_STEP)%1+1)%1; P.steps=Math.abs(P.g-was)>14*DT;
}
function guide(){ const f=pens.finger; walks(f?clamp((f.x-pens.g)*7,-PEN.pace,PEN.pace):axis().x*PEN.pace); }          // yours: with the wheel or the arrows, or to where the mouse is
function paces(run){                                  // theirs, while you aim: a few steps to one side, a pause, and to the other. When you start he goes back towards the middle, the better he is the closer to it
  const P=pens, n=M.lv.nerve; if(run){ if(!P.back){ P.back=true; P.to=P.g*lerp(0.38,0.12,n); } } else if(Math.abs(P.to-P.g)<3&&(P.wait-=DT)<0){ P.to=(P.g>0?-1:1)*rnd(0.6,1)*lerp(56,34,n); P.wait=rnd(0.1,0.6); }
  walks(clamp((P.to-P.g)*7,-60,60));
}
function reachOf(x, z){                               // how far he gets, towards there, from where he is
  const d=Math.hypot(x,z-PEN.chest), k=Math.min(1,(penUserKicks()?PEN.theirs:PEN.yours)/(d||1)); return {x:x*k, z:PEN.chest+(z-PEN.chest)*k};
}
function flies(x, z, k){                              // and off he goes: at, when, and D, how long he takes
  const d=reachOf(x,z); pens.dive=Object.assign(d,{g:pens.g, at:k, D:0.1+Math.hypot(d.x,d.z-PEN.chest)/270}); pens.held=false;
}
function guesses(k){                                  // their goalkeeper: to where he sees you aim, or, if he waited, to where the ball goes. Or to the other side
  const P=pens, L=M.lv, t=P.shot||P, right=P.late||Math.random()<L.guess, mid=Math.abs(t.x)<20, e=L.slip, x=right?t.x:mid?(Math.random()<0.5?-70:70):-t.x;
  flies(x-P.g+rnd(-e,e), clamp(t.z+rnd(-e,e)*0.7,4,58), k);
}
function plans(){                                     // and their kicker
  const n=M.lv.nerve, u=(a,b)=>rnd(lerp(...a,n),lerp(...b,n)), low=Math.random()<0.5;
  return {x:Math.random()<0.12?rnd(-14,14):(Math.random()<0.5?-1:1)*u([36,58],[72,92]), z:low?rnd(3,16):u([20,24],[40,55]), p:u([0.1,0.5],[0.5,1]), tells:Math.random()<lerp(1,0.5,n)};
}
function covers(d, x, z, t){                          // is any of him, from his hips to his gloves, where the ball is at that moment? If he went too late he is not there yet, and too soon, he is already coming down
  x-=d?d.g:pens.g; const r=penUserKicks()?9:M.lv.glove, k=d?clamp((t-d.at)/d.D,0,1):0, hx=d?d.x*k:0; if(!d||Math.abs(d.x)<=22) return Math.abs(x-hx)<r+6&&z<57;          // on his feet
  const late=Math.max(0,t-d.at-d.D), hz=Math.max(Math.min(d.z,6),lerp(PEN.chest,d.z,k)-GRAV*0.75*late*late), bx=hx*0.62, bz=hz*0.65+2, L=(hx-bx)**2+(hz-bz)**2||1, u=clamp(((x-bx)*(hx-bx)+(z-bz)*(hz-bz))/L,0,1);
  return Math.hypot(x-bx-(hx-bx)*u,z-bz-(hz-bz)*u)<r+(1-k)*6;
}
function penEnd(){                                    // how it is going to end, as things stand
  const {shot:b,dive:d}=pens, x=Math.abs(b.x);
  return x>PEN.post+3.5?'fuera':b.z>PEN.bar+3.5?'arriba':x>PEN.post-1?'palo':b.z>PEN.bar-1?'travesaño':covers(d,b.x,b.z,b.T)?'ataja':'gol';
}
function updatePens(){
  const P=pens, mine=penUserKicks(), A=IN.shoot(), press=A&&!prevShoot; prevShoot=A; P.t-=DT;
  if(P.done){ if(P.t<=0) finishMatch(P.winner===0); return; }
  if(P.phase==='ready'){ if(P.t<=0) Object.assign(P,PEN0,{phase:'aim',t:rnd(0.9,1.7),plan:mine?null:plans(),late:Math.random()<M.lv.late}); return; }
  if(P.phase==='aim'){
    point(mine); mine?paces(false):guide(); if(mine?press:P.t<=0){ P.phase='anim'; P.anim=0; if(mine) P.held=true; P.go=P.late?rnd(0.13,0.22):rnd(-0.1,0.04); }
    return;
  }
  const was=P.anim-PEN.run, k=(P.anim+=DT)-PEN.run, at=t=>was<t&&k>=t, T=P.shot?P.shot.T:9;
  if(mine){
    if(k<0){ point(true); if(P.held){ if(A) P.load=Math.min(1,P.load+DT/PEN.hold); else P.held=false; } }
    if(!P.dive) paces(true); if(!P.dive&&at(P.go)) guesses(k);
  } else if(!P.dive&&k<T){
    const s=axis(), off=Math.abs(P.g), n=M.lv.nerve; point(false); if(P.end!=='ataja'||k<T-0.2) guide(); if(press) P.held=true; else if(!A) P.held=false;          // the button first and the wheel right after will do too
    const go=(x,z)=>{ const b=P.shot?P.shot.x-P.g:0; flies(b*x>0&&Math.abs(x)>Math.abs(b)?b:x,z,k); };          // once it is on its way he sees it, and does not fly past it
    if(s.d>0.25&&!P.finger){ if(P.held) go(clamp(s.x*112,-94-P.g,94-P.g),clamp(PEN.chest-s.y*54,4,56)); } else if(P.held&&Math.hypot(P.x,P.z-PEN.chest)>12) go(P.x,P.z);
    if(at(-0.34)&&Math.random()<Math.max(lerp(0.1,0.9,n)*clamp((off-10)/22,0,1),clamp((off-45)/25,0,1))) P.plan.x=-Math.sign(P.g)*Math.max(Math.abs(P.plan.x),lerp(46,66,n));          // the kicker looks up, and sees which side is open. With the whole goal open anybody does
    if(P.dive&&k<-0.16&&P.dive.x*P.plan.x>0&&Math.random()<lerp(0.3,0.95,n)) P.plan.x*=-1;                       // too soon: he has seen it
  }
  if(at(0)){                                          // now
    const m=mine?{x:P.x,z:P.z,p:Math.max(0.15,P.load)}:P.plan, a=rnd(0,6.283), r=(mine?spread(m.p):spread(m.p)*0.4)*Math.random(); sfx.shot();
    P.shot={x:m.x+Math.cos(a)*r, z:Math.max(3,m.z+Math.sin(a)*r), p:m.p, T:flight(m.p), grip:m.p<0.7&&Math.random()<0.6};
  }
  if(P.shot){ const T=P.shot.T; if(k<T||was<T) P.end=penEnd();
    if(at(T)){ P.res=P.end==='gol'; P.t=P.one?(P.res?0.12:0.75):1.25; (mine?P.a:P.b).push(P.res);
      if(P.end==='palo'||P.end==='travesaño'||P.res&&(Math.abs(P.shot.x)>PEN.post-3.5||P.shot.z>PEN.bar-3.5)){ sfx.post(); M.shake=0.14; } else if(P.end==='ataja'){ sfx.save(); M.shake=0.08; }
      if(!P.res) gasp(); else if(!P.one){ sfx.goal(); cheers(mine?M.home:M.away); } }
    else if(k>T&&P.t<=0){
      if(P.one){ penaltyDone(); return; }
      const w=penSettled(); if(w!==null){ P.done=true; P.winner=w; P.t=2.4; return; }           // the last kicker and the last keeper stay in the picture
      P.turn++; Object.assign(P,PEN0,{t:1}); } }
}
