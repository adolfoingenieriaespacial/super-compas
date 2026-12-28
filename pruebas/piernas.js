// does the foot that carries a player stay where it landed? In cm of grass, for every step of every player. node piernas.js [matches]
const { chromium } = require('playwright');
(async () => {
  const file=require('path').resolve(process.env.JUEGO||__dirname+'/../index.html'), N=+(process.argv[2]||6); const b = await chromium.launch(); const p = await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); await p.goto('file://'+file); await p.waitForTimeout(300);
  const r = await p.evaluate(N => {
    let done=false; finishMatch=()=>{ done=true; }; go=()=>{}; scene='TEST'; halfLen=60; hideMsg=()=>{};
    const kinds=['kick','walk','jog','run'];
    // from the drawing he is in to the spot on the pitch where his planted foot is drawn: which foot, x along and y across, in cm
    const planted=q=>{ const [f,m]=poseOf(q); for(let i=0;i<4;i++){ const n=i?STEPS:4, k=f-F[kinds[i]]; if(k<0||k>=9*n) continue;
      const [side,u,v]=FEET[i][k%n], t=(90-22.5*Math.floor(k/n))*Math.PI/180; if(side<0) return null;
      const x=u*Math.cos(t)-v*Math.sin(t), y=u*Math.sin(t)+v*Math.cos(t); const to=onPitch(q,(m?-x:x)+q.ex,q.ey-y); return {foot:side^m, gait:kinds[i], x:(q.y*KX+to.y)*CM, y:(q.x*KX+to.x)*CM}; } return null; };
    const steps=[], by={}, S=new Map(); let ground=0, still=0, seconds=0;
    const close=(q,s)=>{ S.delete(q); if(s.n<3) return; steps.push(s.off); ground+=s.body; for(const k of [s.gait,...(q===M.control?['the one you steer']:[])]){ const o=by[k]=by[k]||[0,0]; o[0]++; o[1]+=s.off; } };
    for(let m=0;m<N;m++){
      newMatch(TEAMS[m%10],TEAMS[(m+3)%10],false,1+m%3,false,1); done=false; let f=0; S.clear();
      while(!done&&f++<60*260){
        if(f%45===0){ const a=Math.random()*6.283, on=Math.random()<.85; touch.jx=on?Math.cos(a)*.7+(M.home.dir<0?.5:-.5):0; touch.jy=on?Math.sin(a)*.8:0; } if(Math.random()<.02) latch[Math.random()<.5?'A':'B']=true;
        updateMatch(); latch.A=latch.B=false; if(M.phase!=='play'){ S.clear(); continue; }
        for(const q of players){
          const bx=q.y*KX*CM, by2=q.x*KX*CM, at=q.down>0||q.slide>0||q.jump>0?null:planted(q); let s=S.get(q); seconds+=RT;
          if(s&&(!at||at.foot!==s.foot)){ close(q,s); s=null; }
          if(!at) continue;
          if(!s){ S.set(q,{foot:at.foot,gait:at.gait,pts:[at],off:0,n:1,body:0,bx,by2}); continue; }
          for(const z of s.pts) s.off=Math.max(s.off,Math.hypot(z.x-at.x,z.y-at.y)); s.pts.push(at); const d=Math.hypot(bx-s.bx,by2-s.by2); s.body+=d; if(d<0.05&&at.gait!=='kick') still+=RT; s.bx=bx; s.by2=by2; s.n++;
        }
      }
    }
    steps.sort((a,b)=>a-b); const at=p=>+steps[Math.floor(steps.length*p)].toFixed(1), mean={}; for(const k in by) mean[k]=+(by[k][1]/by[k][0]).toFixed(1);
    return {steps:steps.length, 'cm a planted foot moves, half of the steps under':at(.5), 'nine out of ten under':at(.9), 'share of the ground covered %':+(100*steps.reduce((a,b)=>a+b,0)/ground).toFixed(0), 'on average, cm':mean, 'caught in mid-step while standing still %':+(100*still/seconds).toFixed(2)};
  },N);
  console.log(JSON.stringify(r,null,1)); const ok=r['cm a planted foot moves, half of the steps under']<5&&r['nine out of ten under']<15&&r['caught in mid-step while standing still %']<0.5&&!errs.length;
  console.log(ok?'ok: feet stay where they land':'FAIL','| errors:',errs.length?errs:'none'); await b.close(); if(!ok) process.exitCode=1;
})();
