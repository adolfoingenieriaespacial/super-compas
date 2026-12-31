/* ---------- 17b. LEAGUE SEASON ---------- */
const days=n=>n-1+n%2;                                   // how many rounds it takes for everybody to play everybody
function roundRobin(list){                              // with an odd number, in each round somebody rests: whoever would play against nobody, who goes first so that all the others are at home as many times as away
  if(list.length%2) list=[null,...list];
  const n=list.length, fixed=list[0], out=[];
  let rot=list.slice(1);
  for(let r=0;r<n-1;r++){
    const line=[fixed].concat(rot), pairs=[];
    for(let i=0;i<n/2;i++){
      let a=line[i], b=line[n-1-i];
      if((i?i:r)%2===1){ const t=a; a=b; b=t; }          // the first of the two plays at home: four or five times each club
      if(a&&b) pairs.push([a,b]);
    }
    out.push(pairs);
    rot=[rot[rot.length-1]].concat(rot.slice(0,rot.length-1));
  }
  return out;
}
function newLiga(){
  const teams=leagueOf(userTeam).teams, table={};
  for(const t of teams) table[t.id]={t,pj:0,g:0,e:0,p:0,gf:0,gc:0,pts:0};
  liga={user:userTeam, round:0, stage:'regular', table, rounds:roundRobin(teams.slice()), semi:null, final:null, champion:null};
  if(!userFixture()) playRound();
}
function ligaRow(t){ return liga.table[t.id]; }
const applyResult=(a,b,ga,gb)=>tally(ligaRow(a),ligaRow(b),ga,gb);
function tally(ra,rb,ga,gb){                             // a result, in the rows of the two
  ra.pj++; rb.pj++; ra.gf+=ga; ra.gc+=gb; rb.gf+=gb; rb.gc+=ga;
  if(ga>gb){ ra.g++; rb.p++; ra.pts+=3; }
  else if(gb>ga){ rb.g++; ra.p++; rb.pts+=3; }
  else { ra.e++; rb.e++; ra.pts++; rb.pts++; }
}
function simGoals(att, def){
  const lam=clamp(0.75 + att*0.24 - def*0.16, 0.25, 2.6);
  let g=0; for(let i=0;i<6;i++) if(Math.random()<lam/6) g++;
  return g;
}
function simMatch(a,b){ return [simGoals(a.atk,b.def), simGoals(b.atk,a.def)]; }
const byPoints=(x,y)=>y.pts-x.pts || ((y.gf-y.gc)-(x.gf-x.gc)) || y.gf-x.gf || (x.t.short<y.t.short?-1:1);
const tableSorted=()=>Object.values(liga.table).sort(byPoints);
function userFixture(){
  if(liga.stage==='semi') return liga.semi;
  if(liga.stage==='final') return liga.final;
  const pairs=liga.rounds[liga.round];
  for(const pr of pairs) if(pr[0]===userTeam||pr[1]===userTeam) return pr;
  return null;
}
function playRound(){                            // the other matches of a round, by numbers, and on to the next one: if he rests in it, that one goes by too
  for(const pr of liga.rounds[liga.round]){
    if(pr[0]===userTeam||pr[1]===userTeam) continue;
    const r=simMatch(pr[0],pr[1]); applyResult(pr[0],pr[1],r[0],r[1]);
  }
  liga.round++;
  if(liga.round>=liga.rounds.length){
    const top=tableSorted().slice(0,4).map(r=>r.t);
    liga.top=top;
    if(top.indexOf(userTeam)<0){ liga.stage='out'; return; }
    liga.stage='semi';
    liga.semi = (top[0]===userTeam||top[3]===userTeam) ? [top[0],top[3]] : [top[1],top[2]];
    liga.otherSemi = (top[0]===userTeam||top[3]===userTeam) ? [top[1],top[2]] : [top[0],top[3]];
  } else if(!userFixture()) playRound();
}
function ligaAfterMatch(){
  const f=userFixture();
  const ug=M.score[0], og=M.score[1], rival=M.away.team;
  if(liga.stage==='regular'){
    applyResult(f[0], f[1], f[0]===userTeam?ug:og, f[0]===userTeam?og:ug); playRound();
    return;
  }
  const won = ug>og || (ug===og && pens && pens.done && pens.winner===0);
  if(liga.stage==='semi'){
    if(!won){ liga.stage='out'; liga.eliminated=rival; return; }
    const o=liga.otherSemi, r=simMatch(o[0],o[1]);
    liga.otherWinner = r[0]>=r[1]?o[0]:o[1];
    liga.final=[userTeam, liga.otherWinner]; liga.stage='final';
    return;
  }
  if(liga.stage==='final'){ liga.stage='done'; liga.champion = won?userTeam:rival; }
}
