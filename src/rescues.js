/* ---------- 17d. MATCHES TO RESCUE ----------
   Matches that are nearly over when you get to them: a minute, or a little more, and each one harder than the last. The list is datos/rescates.js, where it is told what each thing is:
     you, foe     the clubs, by their id, and home: whether it is played at yours
     score        yours first, when it starts; need: by how many goals it has to end, 0 if a draw is enough
     from, secs   the minute it starts at, and how many seconds are left; level: how good they are, as in LADDER; rain: if it rains
     start        with what: a penalty for you ('penal') or against you ('penal en contra'), or a corner for you ('esquina'). Without it, from the middle: whoever is losing kicks off, or you, if it is a draw */
const RESCUES=SHEETS.rescates.map(s=>({id:s.id, name:s.nombre, you:s.equipo, foe:s.rival, home:s.casa, score:s.marcador, need:s.diferencia, from:s.minuto, secs:s.segundos, level:s.nivel, rain:s.lluvia, start:s.empieza}));
let rescue=null, rescued=[];                             // the one being played, and the ones already rescued, by their id
const isDone=r=>rescued.includes(r.id), nextRescue=(from=0)=>RESCUES.slice(from).concat(RESCUES).find(r=>!isDone(r))||RESCUES[RESCUES.length-1];
const saves=(r,[a,b])=>a-b>=r.need;                      // does it end well with this score?
/* how things stand, and what would do: «Perdés 1 a 0, minuto 78, y está lloviendo. Con el empate basta.» */
const stands=([a,b])=>a<b?`Perdés ${b}\u00a0a\u00a0${a}`:a>b?`Ganás ${a}\u00a0a\u00a0${b}`:`Van ${a}\u00a0a\u00a0${b}`;          // the score is never cut in two lines
const wants=(r,now)=>saves(r,now||r.score)?(now?'Así alcanza: a aguantar':'Que no te empaten'):r.need?'Solo sirve ganar':'Con el empate basta';          // now: the score after a goal
const plight=r=>`${stands(r.score)}, minuto\u00a0${r.from}${{penal:', y hay penal para vos','penal en contra':', y hay penal en contra',esquina:', y es tiro de esquina'}[r.start]||''}${r.rain?', y está lloviendo':''}. ${wants(r)}.`;
const secondsLeft=()=>{ const s=Math.max(0,Math.ceil(periodLen()-M.clock)); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); };
function startRescue(){
  const r=rescue; newMatch(userTeam, oppTeam, false, r.level, false, 0, r.home?userTeam:oppTeam, r);
  if(r.start==='penal'||r.start==='penal en contra') penalty(r.start==='penal'?M.home:M.away);
  else if(r.start==='esquina'){                          // everybody is already in the box
    const y=goalMouth(M.home.dir).y-M.home.dir*18; M.phase='play'; setDead('corner', M.home, PITCH.x1-8, y); M.dead.t=1;
    for(const p of players) if(p.role!=='GK'){ const t=p===M.dead.taker?{x:ball.x-34,y:ball.y-M.home.dir*30}:slotPos(p); p.x=p.lx=t.x; p.y=p.ly=t.y; } M.control=M.dead.taker; pointAt(ball);
  }
}
