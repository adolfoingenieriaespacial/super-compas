const { chromium } = require('playwright');
const FILE='file://'+require('path').resolve(process.env.JUEGO||__dirname+'/../index.html');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); await p.goto(FILE); await p.waitForTimeout(400);
  const r = await p.evaluate(() => {
    let done=false; finishMatch=()=>{ done=true; }; go=()=>{}; scene='TEST'; halfLen=90;
    const out={ matches:0, goals:0, goalKicks:0, throwins:0, corners:0, keeperHeldOver3s:0, longestKeeperHold:0, ballTakenFromKeeperHands:0, restarts:0, restartTakenByWrongTeam:0, carrierOutsidePitch:0, nan:0, homeGoals:0, awayGoals:0, saves:0, dribbledIn:0 };
    const st=steal; steal=x=>{ if(ball.owner&&ball.owner.role==='GK') out.ballTakenFromKeeperHands++; return st(x); };
    const sd=setDead; setDead=(t,s,x,y)=>{ out.restarts++; if(t==='goalkick') out.goalKicks++; if(t==='throwin') out.throwins++; if(t==='corner') out.corners++; return sd(t,s,x,y); };
    const sg=scoreGoal; scoreGoal=s=>{ out.goals++; s===M.home?out.homeGoals++:out.awayGoals++; if(ball.owner) out.dribbledIn++; return sg(s); };
    for(let m=0;m<60;m++){
      newMatch(TEAMS[m%10],TEAMS[(m+3+(m/10|0))%10],false,3); M.idle=9; done=false; out.matches++;
      let hold=0, wrong=false, f=0;
      while(!done&&f++<60*400){ updateMatch();
        if(ball.owner&&ball.owner.role==='GK'){ hold+=DT; out.longestKeeperHold=Math.max(out.longestKeeperHold,hold); if(Math.abs(hold-3)<DT/2) out.keeperHeldOver3s++; } else hold=0;
        if(M.dead){ if(ball.owner&&ball.owner.side!==M.dead.side&&!wrong){ wrong=true; out.restartTakenByWrongTeam++; } } else wrong=false;
        const o=ball.owner; if(o&&o.role!=='GK'&&(o.x<PITCH.x0||o.x>PITCH.x1)) out.carrierOutsidePitch++;
        if(!isFinite(ball.x)||!isFinite(ball.y)||players.some(q=>!isFinite(q.x))) out.nan++; }
    }
    out.goalsPerMatch=+(out.goals/out.matches).toFixed(2); out.longestKeeperHold=+out.longestKeeperHold.toFixed(1);
    out.badColours=TEAMS.filter(t=>/NaN/.test(shade(t.gk.shorts,.68))).length; return out;
  });
  console.log(JSON.stringify(r)); console.log('errors:',errs.length?errs:'none'); await b.close();
})();
