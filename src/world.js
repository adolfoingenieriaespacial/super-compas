/* ---------- 17c. THE WORLD CUP ----------
   With the national teams. First each of ZONES plays its own: everybody against everybody, and the first four go to the World Cup. That one is like those of the nineties: 24 teams in
   six groups of four; the first two of each group and the four best thirds go on, and from there on, whoever loses goes home. All the other matches are played by numbers, as in the league.
     user      the team of whoever plays, and alive, whether it is still in it
     stage     'zona', 'grupos' or 'llaves', and round, how many have been played of it
     groups    the zones, and later on the groups: each a list of rows like those of the league, in the order of the draw
     ties      the knock-out rounds so far, from the last sixteen on. Each a list of {a, b}, the winners of two that go together meet in the next, and when they have been played, n: the goals, and p: the penalties, if there were
     land      where the World Cup is, one of LANDS, and grounds, in whose cities he plays it
     champion  when it is known */
const KNOCK=['Octavos de final','Cuartos de final','Semifinal','Final'], THERE=['octavos de final','cuartos de final','la semifinal','la final'];          // and as they are said after «en»
let world=null, direct=0;                                // direct: whether he goes straight to the World Cup, without having to qualify
function shuffled(l){ l=l.slice(); for(let i=l.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [l[i],l[j]]=[l[j],l[i]]; } return l; }
const freshRow=t=>({t,pj:0,g:0,e:0,p:0,gf:0,gc:0,pts:0}), standing=g=>g.slice().sort(byPoints);
const beat=t=>(t.n[0]-t.n[1]||t.p[0]-t.p[1])>0?t.a:t.b;  // who won
const fixtures=(g,w=world)=>roundRobin(g.map(r=>r.t))[w.round]||[], turnsOf=l=>Math.max(...l.map(g=>days(g.length)));          // what a group plays next: the first of each two, at home. And in how many rounds all of them are done: a zone with fewer teams ends before the others
const worldPairs=(w=world)=>w.stage==='llaves'?w.ties[w.ties.length-1].map(t=>[t.a,t.b]):w.groups.flatMap(g=>fixtures(g,w)), worldFixture=()=>worldPairs().find(p=>p.includes(world.user)), worldRival=()=>worldFixture().find(t=>t!==world.user);
const ownGroup=()=>world.groups.findIndex(g=>g.some(r=>r.t===world.user));
const worldGround=()=>{ if(world.stage==='zona') return worldFixture()[0]; const f=worldFixture(), l=world.grounds.filter(t=>!f.includes(t)); return l[(world.stage==='grupos'?world.round:2+world.ties.length)%l.length]; };          // in the World Cup nobody is at home
const worldStep=()=>(world.stage==='zona'?0:world.stage==='grupos'?0.04:world.ties.length*0.08)*(diff<1?0.5:1);         // how far above or below the chosen level each match is played
const worldRound=()=>world.stage==='zona'?`Jornada ${world.round+1} de ${days(world.groups[ownGroup()].length)}`:world.stage==='grupos'?`Grupo ${'ABCDEF'[ownGroup()]}, partido ${world.round+1} de 3`:KNOCK[world.ties.length-1];

function newWorld(){
  world={user:userTeam, alive:true, stage:'zona', round:0, groups:ZONES.map(z=>shuffled(z.teams).map(freshRow)), ties:[], land:'', grounds:[], champion:null};
  if(direct) while(world.stage==='zona') worldTurn(); else if(!worldFixture()) worldTurn(null,false);
}
/* What comes next is played: his match as it ended, with his goals first (mine: n, and p if there were penalties), and all the others by numbers. Without mine, his too, and he goes on in any case (sure), unless it is only that he rests in that round */
function worldTurn(mine,sure=!mine){
  const w=world, play=(a,b)=>{ if(!mine||a!==w.user&&b!==w.user) return {n:simMatch(a,b)}; const o=l=>a===w.user?l:l.slice().reverse(); return mine.p?{n:o(mine.n),p:o(mine.p)}:{n:o(mine.n)}; };
  if(w.stage==='llaves'){
    const l=w.ties[w.ties.length-1]; for(const t of l){ Object.assign(t,play(t.a,t.b)); if(t.n[0]===t.n[1]&&!t.p){ const k=Math.random()<0.5+(t.a.tec-t.b.tec)*0.04, s=[[5,4],[4,3],[4,2],[3,2],[5,3]][Math.floor(Math.random()*5)]; t.p=k?s:s.slice().reverse(); } }
    const on=l.map(beat); w.alive=w.alive&&on.includes(w.user); if(on.length>1) w.ties.push(meet(on)); else w.champion=on[0];
  } else {
    for(const g of w.groups) for(const [a,b] of fixtures(g)) tally(g.find(r=>r.t===a),g.find(r=>r.t===b),...play(a,b).n);
    if(++w.round<turnsOf(w.groups)){ if(!worldFixture()) worldTurn(null,sure); return; }
    const l=w.groups.map(standing); if(w.stage==='zona') qualify(l,sure); else knock(l);
  }
  if(!w.alive&&w.stage!=='zona') while(!w.champion) worldTurn();          // he is out, and the rest of it goes on without him
}
const meet=l=>l.flatMap((a,i)=>i%2?[]:[{a,b:l[i+1]}]);
/* The draw of the World Cup. The first of the zones are in one pot, the second ones in another… and each group takes one of each pot, all from different zones */
function qualify(l,sure){                                // l: the zones, each in the order it ended; sure: his team goes in any case
  const w=world, own=l[zoneOf(w.user)], at=own.findIndex(r=>r.t===w.user); if(at>3){ if(!sure){ w.alive=false; return; } own.splice(3,0,own.splice(at,1)[0]); }
  const z=shuffled([0,1,2,3,4,5]), turn=shuffled([0,1,2,3,4,5]).slice(0,4); w.groups=Array.from({length:6},(_,g)=>shuffled(turn.map((s,k)=>freshRow(l[z[(g+s)%6]][k].t))));
  w.stage='grupos'; w.round=0; w.land=pickOf(Object.keys(LANDS),Math.random()); w.grounds=shuffled(LANDS[w.land]).slice(0,8);
}
/* And that of the last sixteen: four of the winners against the thirds, two against runners-up, and the other runners-up among themselves. Nobody meets again somebody from his own group */
const bestThirds=l=>l.map(g=>g[2]).sort(byPoints);
function knock(l){                                       // l: the groups, each in the order it ended
  const w=world, from=t=>l.findIndex(g=>g.some(r=>r.t===t)), thirds=bestThirds(l).slice(0,4).map(r=>r.t); let ties;
  do{ const [a,b]=[0,1].map(k=>shuffled(l.map(g=>g[k].t))), c=shuffled(thirds); ties=meet([a[0],c[0],b[0],b[1],a[1],b[2],a[2],c[1],a[3],c[2],b[3],b[4],a[4],b[5],a[5],c[3]]); }while(ties.some(t=>from(t.a)===from(t.b)));
  w.stage='llaves'; w.ties=[ties]; w.alive=ties.some(t=>t.a===w.user||t.b===w.user);
}
function sound(w){                                       // whether one that was saved makes sense
  const team=t=>NATIONS.includes(t), n=v=>Number.isInteger(v)&&v>=0&&v<1000, two=l=>Array.isArray(l)&&l.length===2&&l.every(n), zona=w.stage==='zona', long=turnsOf(w.groups), last=w.ties[w.ties.length-1], on=w.alive&&!w.champion;
  return ['zona','grupos','llaves'].includes(w.stage)&&w.groups.length===6&&w.groups.every((g,i)=>g.length===(zona?ZONES[i].teams.length:4)&&g.every(r=>team(r.t)&&(!zona||zoneOf(r.t)===i)&&['pj','g','e','p','gf','gc','pts'].every(k=>n(r[k]))))&&w.groups.flat().some(r=>r.t===w.user)
    &&n(w.round)&&w.round<=long&&typeof w.alive==='boolean'&&(w.champion===null||team(w.champion))&&(zona||!!LANDS[w.land]&&w.grounds.length>2&&w.grounds.every(team))
    &&(w.stage==='llaves')===w.ties.length>0&&w.ties.every((l,i)=>l.length===8>>i&&l.every(t=>team(t.a)&&team(t.b)&&(l===last&&on&&!t.n||two(t.n)&&(t.n[0]!==t.n[1]||two(t.p)&&t.p[0]!==t.p[1]))))
    &&(on?worldPairs(w).some(p=>p.includes(w.user)):zona||team(w.champion));
}
