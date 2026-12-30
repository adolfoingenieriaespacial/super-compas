/* ---------- 17c. MATCHES TO RESCUE ----------
   Matches that are nearly over when you get to them: a minute, or a little more, and each one harder than the last. Edit freely; the order is the one in the list.
     id           what is remembered of the ones already rescued: whoever changes it takes it away from them
     you, foe     the clubs, as in teams.js, and home: whether it is played at yours
     score        yours first, when it starts; need: by how many goals it has to end, 0 if a draw is enough
     from, secs   the minute it starts at, and how many seconds are left
     level        how good they are, as in LADDER: from 0, Fácil, to 3, Experto
     rain         and if it rains
     start        with what: a penalty for you ('penal') or against you ('en contra'), or a corner for you ('esquina'). Without it, from the middle: whoever is losing kicks off, or you, if it is a draw */
const RESCUES=[
  {id:'gol',       name:'Solo falta un gol',      you:'CAR', foe:'PIT', home:true,  score:[0,0], need:1, from:75, secs:90, level:0},
  {id:'empate',    name:'Con el empate basta',    you:'GRE', foe:'BEL', home:true,  score:[0,1], need:0, from:77, secs:80, level:0.5},
  {id:'penal',     name:'El penal del final',     you:'PUN', foe:'SIS', home:true,  score:[0,1], need:0, from:88, secs:20, level:0.75, start:'penal'},
  {id:'aguantar',  name:'A aguantar',             you:'BEL', foe:'ALA', home:true,  score:[1,0], need:1, from:78, secs:75, level:0.9},
  {id:'aguacero',  name:'Bajo el aguacero',       you:'SIS', foe:'QUE', home:false, score:[0,1], need:0, from:78, secs:80, level:0.72, rain:true},
  {id:'dos',       name:'Dos abajo',              you:'ALA', foe:'GRE', home:true,  score:[0,2], need:0, from:72, secs:90, level:0.75},
  {id:'visita',    name:'El punto no alcanza',    you:'QUE', foe:'PUN', home:false, score:[1,1], need:1, from:78, secs:80, level:0.92},
  {id:'esquina',   name:'El último córner',       you:'PIT', foe:'GRE', home:true,  score:[1,2], need:0, from:86, secs:45, level:0.95, start:'esquina'},
  {id:'encontra',  name:'Penal en contra',        you:'HER', foe:'CAR', home:false, score:[2,1], need:1, from:87, secs:30, level:1, start:'en contra'},
  {id:'clasico',   name:'El clásico',             you:'TIB', foe:'ALA', home:true,  score:[2,2], need:1, from:78, secs:75, level:1.3},
  {id:'final',     name:'La final',               you:'CAR', foe:'HER', home:false, score:[1,2], need:0, from:78, secs:75, level:1.75},
  {id:'milagro',   name:'El milagro',             you:'PUN', foe:'TIB', home:false, score:[0,1], need:1, from:74, secs:90, level:1, rain:true}
];
let rescue=null, rescued=[];                             // the one being played, and the ones already rescued, by their id
const clubBy=id=>TEAMS.find(t=>t.id===id), isDone=r=>rescued.includes(r.id), nextRescue=(from=0)=>RESCUES.slice(from).concat(RESCUES).find(r=>!isDone(r))||RESCUES[RESCUES.length-1];
const saves=(r,[a,b])=>a-b>=r.need;                      // does it end well with this score?
/* how things stand, and what would do: «Perdés 1 a 0, minuto 78, y está lloviendo. Con el empate basta.» */
const stands=([a,b])=>a<b?`Perdés ${b}\u00a0a\u00a0${a}`:a>b?`Ganás ${a}\u00a0a\u00a0${b}`:`Van ${a}\u00a0a\u00a0${b}`;          // the score is never cut in two lines
const wants=(r,now)=>saves(r,now||r.score)?(now?'Así alcanza: a aguantar':'Que no te empaten'):r.need?'Solo sirve ganar':'Con el empate basta';          // now: the score after a goal
const plight=r=>`${stands(r.score)}, minuto\u00a0${r.from}${{penal:', y hay penal para vos','en contra':', y hay penal en contra',esquina:', y es tiro de esquina'}[r.start]||''}${r.rain?', y está lloviendo':''}. ${wants(r)}.`;
const secondsLeft=()=>{ const s=Math.max(0,Math.ceil(periodLen()-M.clock)); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); };
function startRescue(){
  const r=rescue; newMatch(userTeam, oppTeam, false, r.level, false, 0, r.home?userTeam:oppTeam, r);
  if(r.start==='penal'||r.start==='en contra') penalty(r.start==='penal'?M.home:M.away);
  else if(r.start==='esquina'){                          // everybody is already in the box
    const y=goalMouth(M.home.dir).y-M.home.dir*18; M.phase='play'; setDead('corner', M.home, PITCH.x1-8, y); M.dead.t=1;
    for(const p of players) if(p.role!=='GK'){ const t=p===M.dead.taker?{x:ball.x-34,y:ball.y-M.home.dir*30}:slotPos(p); p.x=p.lx=t.x; p.y=p.ly=t.y; } M.control=M.dead.taker; pointAt(ball);
  }
}
