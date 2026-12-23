// when do the legs disagree with the body? node piernas.js [matches]
const { chromium } = require('playwright');
(async () => {
  const file=require('path').resolve(__dirname,'../index.html'), N=+(process.argv[2]||8); const b = await chromium.launch(); const p = await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); await p.goto('file://'+file); await p.waitForTimeout(500);
  const r = await p.evaluate(N => {
    let done=false; finishMatch=()=>{ done=true; }; go=()=>{}; scene='TEST'; halfLen=60; hideMsg=()=>{};
    const T={seconds:0,legsRunBodyStill:0,bodySlidesLegsStill:0,slowMotionLegs:0,startStops:0,turnsOnTheSpot:0,backwards:0}, why={};
    const moving=f=>f<F.stand;            // every walking, jogging and running frame comes before the standing ones
    for(let m=0;m<N;m++){
      newMatch(TEAMS[m%10],TEAMS[(m+3)%10],false,m%4,false,1); done=false; let f=0; const S=new Map();
      while(!done&&f++<60*200){
        if(f%45===0){ const a=Math.random()*6.283, on=Math.random()<.85; touch.jx=on?Math.cos(a)*.7+(M.home.dir<0?.5:-.5):0; touch.jy=on?Math.sin(a)*.8:0; } if(Math.random()<.02) latch[Math.random()<.5?'A':'B']=true;
        updateMatch(); latch.A=latch.B=false; if(M.phase!=='play') { S.clear(); continue; }
        for(const q of players){
          if(q.down>0||q.slide>0||q.kickT>0) { S.delete(q); continue; }
          const at=poseOf(q), fr=at[0], mv=moving(fr); let s=S.get(q); if(!s){ S.set(q,s={h:[],fr,mv,view:at[0]*2+at[1]}); }
          s.h.push([q.x,q.y,fr]); if(s.h.length>16) s.h.shift(); if(s.h.length<16){ s.mv=mv; s.view=fr*2+at[1]; continue; }
          const a=s.h[0], z=s.h[15], sp=Math.hypot(z[0]-a[0],z[1]-a[1])*4, frames=new Set(s.h.map(h=>h[2])).size;
          T.seconds+=DT;
          if(mv&&sp<9&&frames>1){ T.legsRunBodyStill+=DT; const k=q.role+(ball.owner===q?' ball':'')+(q===M.control?' user':''); why[k]=(why[k]||0)+DT; }
          if(!mv&&sp>26) T.bodySlidesLegsStill+=DT;
          if(mv&&sp>=9&&sp<44&&(typeof F.walk==='undefined'||fr>=F.walk+50||fr<F.walk)) T.slowMotionLegs+=DT;
          if(mv!==s.mv) T.startStops++; else if(!mv&&(fr*2+at[1])!==s.view) T.turnsOnTheSpot++;
          s.mv=mv; s.view=fr*2+at[1];
        }
      }
    }
    const min=T.seconds/60, o={playerMinutes:+min.toFixed(0)}; for(const k of ['legsRunBodyStill','bodySlidesLegsStill','slowMotionLegs']) o[k+' %']=+(100*T[k]/T.seconds).toFixed(2); for(const k of ['startStops','turnsOnTheSpot']) o[k+' per player-minute']=+(T[k]/min).toFixed(1); o.who=Object.fromEntries(Object.entries(why).map(([k,v])=>[k,+v.toFixed(1)])); return o;
  },N);
  console.log(JSON.stringify(r,null,1)); console.log('errors:',errs.length?errs:'none'); await b.close();
})();
