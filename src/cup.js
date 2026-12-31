const cupLong=l=>clamp(l.teams.length-3,1,4)+2;          // how many matches the cup of a league has: up to four of the group, the semi-final and the final
function newCup(){                                // all against clubs of his own league, and the two best of those left over are kept for the end
  const l=leagueOf(userTeam), pool=l.teams.filter(t=>t!==userTeam).sort(()=>Math.random()-0.5), n=cupLong(l)-2;
  const group=pool.slice(0,n), others=pool.slice(n);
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
