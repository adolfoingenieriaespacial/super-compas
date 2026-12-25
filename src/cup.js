function newCup(){                                // four group games, then semi-final, then final
  const pool=TEAMS.filter(t=>t!==userTeam).sort(()=>Math.random()-0.5);
  const group=pool.slice(0,4), others=pool.slice(4);
  const rank=others.slice().sort((a,b)=>(b.atk+b.def+b.tec)-(a.atk+a.def+a.tec));
  tour={user:userTeam, stage:'grupo', idx:0, group, semiOpp:rank[1], finalOpp:rank[0]};
}
function cupOpponent(){
  if(!tour) return null;
  if(tour.stage==='grupo') return tour.group[tour.idx];
  if(tour.stage==='semi') return tour.semiOpp;
  return tour.finalOpp;
}
function cupAfterWin(){
  if(tour.stage==='grupo'){
    tour.idx++;
    if(tour.idx>=tour.group.length) tour.stage='semi';
  } else if(tour.stage==='semi') tour.stage='final';
  else tour.stage='campeon';
}
function cupStep(){                              // how far above or below the chosen level each round is played
  return (tour.stage==='grupo' ? tour.idx*0.15-0.25 : tour.stage==='semi'?0.4:0.7)*(diff<1?0.5:1);
}
