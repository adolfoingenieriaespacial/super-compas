// simulated people: node bots.js '{"n":40,"who":["novato","normal","bueno"],"lv":[0,1,2,3],"phone":true,"set":{...}}'
//   novato, normal, bueno: they only tap, like somebody who knows nothing of holding a button; completo: a good one who uses everything there is; espacio, pared, tiros: a good one who only adds that
//   solo, gambeta: they run alone and never pass, the second one with feints; pelotazo: only long balls; centros: down the wing and a cross
// rescate: instead of whole matches, those to rescue: '{"n":60,"who":["normal"],"rescate":["gol","final"],"phone":true}', or "rescate":"todos"; and "resc":{"level":1.5} to try one of them otherwise
// phone: with the view of an upright phone, since who changes and who gets the pass depend on what can be seen
const { chromium } = require('playwright');
const body=(arg)=>{
  let done=false; finishMatch=()=>{ done=true; }; go=()=>{}; scene='TEST'; if(arg.phone) fit(); if(arg.half) halfLen=arg.half; hideMsg=()=>{};
  for(const i in (arg.set||{})) Object.assign(LEVELS[i],arg.set[i]); if(arg.mates&&typeof MATES!=='undefined') Object.assign(MATES,arg.mates); if(arg.go&&typeof GO!=='undefined') Object.assign(GO,arg.go);
  const C={shots:0,shotsFoe:0,saves:0,corners:0,throwins:0,goalkicks:0,fouls:0,passes:0,passOk:0,foePasses:0,foePassOk:0,possession:0,time:0,tackledMe:0,iTackled:0,heads:0, came:0,won:0,past:0,gave:0, feints:0,space:0,spaceOk:0};
  const sh=shoot; shoot=(p,...a)=>{ p.isUser?C.shots++:C.shotsFoe++; return sh(p,...a); };
  const sd=setDead; setDead=(t,...a)=>{ C[t==='corner'?'corners':t==='throwin'?'throwins':t==='goalkick'?'goalkicks':'fouls']++; return sd(t,...a); };
  const st=steal; steal=(p)=>{ p.isUser?C.iTackled++:C.tackledMe++; return st(p); };
  if(typeof lunge!=='undefined'){          // came: how often a rival went for the ball of the one who plays; won: and had it; past: he was left behind by a feint; gave: the ball had gone to somebody else
    const lu=lunge, wi=wins, fe=feint; lunge=(p,c,k)=>{ if(c===M.control&&!p.isUser) C.came++; return lu(p,c,k); }; wins=(p,c,l)=>{ if(c===M.control&&!p.isUser) C.won++; return wi(p,c,l); }; feint=(p,...a)=>{ if(p===M.control){ C.feints++; const q=M.away.list.find(q=>q.lunge&&q.lunge.at===p); if(q) q.lunge.fed=true; } return fe(p,...a); }; }
  const sv=sfx.save; let passFrom=null; const kk=kick; kick=(p,...a)=>{ const r=kk(p,...a); if(a[4]||(ball.to)){ passFrom={side:p.side,p}; p.isUser?C.passes++:C.foePasses++; } else passFrom=null; return r; };
  const P={novato:{look:[28,55],err:.75,stop:.12},normal:{look:[12,24],err:.3,stop:0},bueno:{look:[7,14],err:.12,stop:0},solo:{look:[7,14],err:.12,stop:0},pelotazo:{look:[7,14],err:.12,stop:0},centros:{look:[7,14],err:.12,stop:0}}, WITH={completo:{space:1,wall:1,shot:1,feint:1},espacio:{space:1},pared:{wall:1},tiros:{shot:1},amagues:{feint:1},gambeta:{feint:1}}; for(const k in WITH) P[k]=P.bueno; const how={}, howFoe={}, now=typeof downFor!=='undefined';
  // the team-mate in the picture who has most to run to: ahead of the ball, and with time over whoever could get there
  const runner=me=>{ let best=null, s=.15; for(const m of me.side.list){ const d=dist(me,m); if(m===me||m.role==='GK'||m.down>0||d<60||d>420||!onScreen(m)) continue; const q=space(me,m,null), on=(q.y-me.y)*me.dir; if(on<130||laneGap(me,q.x,q.y)<18) continue; let room=1; for(const o of M.away.list) if(o.down<=0) room=Math.min(room,Math.hypot(o.x-q.x,o.y-q.y)/speedOf(o)+.3-q.T); const v=room+on/500; if(room>.1&&v>s){ s=v; best=m; } } return best; };
  const play=(style,level,n)=>{ let w=0,d=0,l=0,gf=0,ga=0; const R=arg.rescate&&Object.assign(RESCUES.find(r=>r.id===arg.rescate),arg.resc); const B=P[style]; for(const k in C) C[k]=0;
    const plus=now&&WITH[style]||{}, alone=style==='solo'||style==='gambeta'; for(let m=0;m<n;m++){ let down=null, twist=0, saw=0, lastLead=null, leadTo=null; if(R){ rescue=R; userTeam=clubBy(R.you); oppTeam=clubBy(R.foe); startRescue(); } else newMatch(TEAMS[m%10],TEAMS[(m*3+4)%10===m%10?(m+1)%10:(m*3+4)%10],false,level); done=false; let f=0, nextLook=0, jx=0, jy=0, nextPress=60;
      while(!done&&f++<60*700){
        const me=M.control, has=ball.owner===me, g=goalMouth(me.dir);
        if(f>=nextLook){ nextLook=f+rnd(...B.look); let tx,ty;
          if(has){ tx=g.x; ty=g.y;
            if(style!=='novato'&&style!=='normal'){ let bs=-1e9; const to=Math.atan2(g.y-me.y,g.x-me.x); for(const t of [-1.1,-.6,-.25,0,.25,.6,1.1]){ const x=me.x+Math.cos(to+t)*110,y=me.y+Math.sin(to+t)*110; let gap=120; for(const o of M.away.list) gap=Math.min(gap,Math.hypot(o.x+o.vx*.3-x,o.y+o.vy*.3-y)); const s=Math.cos(t)*70+gap-(x<PITCH.x0+15||x>PITCH.x1-15?80:0); if(s>bs){bs=s;tx=x;ty=y;} } } }
          else if(style!=='novato'&&style!=='normal'&&me.meet){ tx=me.meet.x; ty=me.meet.y; } else { tx=ball.x+ball.vx*.1; ty=ball.y+ball.vy*.1; }
          const a=Math.atan2(ty-me.y,tx-me.x)+rnd(-B.err,B.err); jx=Math.cos(a); jy=Math.sin(a); if(Math.random()<B.stop){ jx=jy=0; } }
        thumbTo(jx,jy); penBot(); const near=has&&inShootRange(me);
        if(style!=='novato'&&M.phase==='play'&&M.next&&M.next.eta<me.eta-.3&&Math.random()<.06) latch.C=true;                     // «Cambiar», when somebody else is clearly nearer
        if(style==='centros'&&M.phase==='play'){ const wing=Math.abs(me.x-CX)>150&&Math.abs(me.y-g.y)<330;           // he goes down the wing, crosses and finishes in the air
          if(has&&!near&&wing&&inTheBox(me)&&f>=nextPress){ latch.A=true; nextPress=f+20; } if(M.up&&!me.air&&!me.act&&coming(me)&&ball.age>.2&&Math.random()<.05) latch.A=true; }
        if(f>=nextPress&&M.phase!=='pens'){
          if(style==='novato'){ latch[Math.random()<.6?'A':'B']=true; nextPress=f+rnd(50,150); }
          else { const o=nearestOpp(me), dg=Math.hypot(g.x-me.x,g.y-me.y), good=style!=='normal'; let k='';
            if(has&&alone){ if(near&&(dg<230||o.d<40)) k='A'; }
            else if(has&&style==='pelotazo'){ if(near?(dg<250||o.d<45):Math.random()<.35) k='A'; }
            else if(has){ if(near&&(!good||dg<250||o.d<45)) k='A'; else if(o.d<(good?52:44)&&!(plus.feint&&dg<560&&me.trick<=0&&Math.random()<.7)&&Math.random()<.8) k='B'; else if(plus.space){ const open=o.d>58&&laneGap(me,me.x+(g.x-me.x)*.3,me.y+me.dir*150)>36; if(runner(me)?Math.random()<(open?.12:.5):!open&&Math.random()<.08) k='B'; } else if(Math.random()<(good?.08:.05)) k='B'; }
            else if(ball.owner&&ball.owner.side!==me.side){ const db=dist(me,ball.owner); if(db<(good?24:34)&&ball.owner.role!=='GK') k=Math.random()<(good?.85:.65)?'B':'A'; }
            if(k){ latch[k]=true; down=null; if(has&&k==='B'&&plus.space){ const t=runner(me); if(t){ thumbTo((t.x-me.x)/dist(t,me),(t.y-me.y)/dist(t,me)); down={k:'B',till:f+rnd(14,24)}; } } if(has&&k==='A'&&near&&plus.shot&&dg>230) down={k:'A',till:f+rnd(12,26)}; if(has&&k==='A'&&near&&plus.shot&&M.chance&&Math.abs(me.x-CX)>70&&Math.random()<.6) thumbTo(0,-me.dir); nextPress=f+rnd(good?14:22,good?26:45); } else nextPress=f+rnd(4,10); } }
        if(M.phase!=='pens'){ touch.A=!!down&&down.k==='A'&&f<down.till; touch.B=!!down&&down.k==='B'&&f<down.till; }
        if(plus.wall&&M.phase==='play'&&coming(me)&&ball.age>.16&&ball.by.wall>0&&!early&&nearestOpp(ball.by).d>30&&Math.random()<.12){ thumbTo(0,0); latch.B=true; }                      // back to whoever gave it to him, with his first touch
        if(plus.shot&&now&&late&&late.k==='shot'&&ball.age>.16){ const G=goalMouth(late.p.dir), T=(G.y-ball.y)/ball.vy, X=ball.x+ball.vx*T-CX, k=M.away.gk.x-CX; if(!twist) twist=Math.abs(X)>70?-Math.sign(X):Math.abs(X)<45?(k>X?-1:1):9; if(twist<9) thumbTo(twist,0); } else twist=0;       // the ball goes wide, or to the goalkeeper: he bends it
        if(plus.feint&&M.phase==='play'&&has&&me.trick<=0&&!me.feint){                       // he sees the tackle, and between three and five tenths of a second later he has chosen what to do: nearly always the right thing
          const foe=M.away.list.find(q=>q.lunge&&q.lunge.at===me), c=me.course, right=Math.random()<.85, room=s=>{ let g=70; for(const o of M.away.list) g=Math.min(g,Math.hypot(o.x-(me.x-c.y*s*40),o.y-(me.y+c.x*s*40))); return g; };
          if(!foe) saw=0; else if(!saw) saw=f+rnd(18,30); else if(f>=saw){ saw=0; if((foe.lunge.k==='slide')===right) thumbTo(0,0); else { const s=room(1)>room(-1)?1:-1; thumbTo(-c.y*s,c.x*s); } latch.C=true; }
          if(!foe&&Math.random()<.02&&nearestOpp(me).d<60&&laneGap(me,me.x+c.x*170,me.y+c.y*170)>36){ thumbTo(c.x,c.y); latch.C=true; } } else saw=0;                   // and with nobody ahead he pushes it and runs
        updateMatch(); latch.A=latch.B=latch.C=false; C.time+=DT; for(const q of M.away.list){ if(q.lunge) q.was=q.lunge; else if(q.was){ if(q.lost>0&&q.was.at.isUser) q.was.gone?C.gave++:q.was.fed?C.past++:C.ran=(C.ran||0)+1; q.was=null; } } if(ball.lead&&ball.lead!==lastLead){ lastLead=ball.lead; leadTo=ball.to; C.space++; } if(leadTo&&ball.owner){ if(ball.owner===leadTo) C.spaceOk++; leadTo=null; }
        const o=ball.owner; if(o){ if(o.isUser) C.possession+=DT; if(passFrom&&o!==passFrom.p){ if(o.side===passFrom.side) o.isUser?C.passOk++:C.foePassOk++; passFrom=null; } } }
      for(const x of M.goals||[]) (x.side?howFoe:how)[x.how||'?']=((x.side?howFoe:how)[x.how||'?']||0)+1; const [a,c]=M.score; gf+=a; ga+=c; if(R){ saves(R,M.score)?w++:l++; } else a>c?w++:a===c?d++:l++; }
    const pc=v=>Math.round(v/n*100)+'%', per=v=>(v/n).toFixed(1);
    if(R) return `rescata ${pc(w)} | goles ${per(gf-R.score[0]*n)}-${per(ga-R.score[1]*n)} | tiros ${per(C.shots)}-${per(C.shotsFoe)}`;
    return `gana ${pc(w)} empata ${pc(d)} pierde ${pc(l)} | goles ${per(gf)}-${per(ga)} | tiros ${per(C.shots)}-${per(C.shotsFoe)} | pases ${per(C.passes)} (${Math.round(100*C.passOk/(C.passes||1))}%) - ${per(C.foePasses)} (${Math.round(100*C.foePassOk/(C.foePasses||1))}%) | corner ${per(C.corners)} banda ${per(C.throwins)} meta ${per(C.goalkicks)} falta ${per(C.fouls)} | quitan ${per(C.iTackled)}-${per(C.tackledMe)} | le entran ${per(C.came)}: se la quitan ${per(C.won)}, los pasa con amague ${per(C.past)} y sin ${per(C.ran||0)}, la dio antes ${per(C.gave)} | amagues ${per(C.feints)} | al espacio ${per(C.space)} (${Math.round(100*C.spaceOk/(C.space||1))}%) | suyos ${JSON.stringify(how)} | del rival ${JSON.stringify(howFoe)}`; };
  const out={}; for(const s of arg.who) for(const i of arg.lv) out[s+' / '+(arg.rescate||DIFFS[i]||i)]=play(s,i,arg.n); return out; };
(async()=>{ const file=require('path').resolve(process.env.JUEGO||__dirname+'/../index.html'), arg=JSON.parse(process.argv[2]||'{}'); arg.n=arg.n||40; arg.who=arg.who||['novato','normal','bueno']; arg.lv=arg.lv||[0,1,2,3];
  const b=await chromium.launch(); const list=arg.rescate==='todos'?require('fs').readFileSync(file,'utf8').match(/const RESCUES=\[[^]*?\n\];/)[0].match(/id:'\w+'/g).map(m=>m.slice(4,-1)):arg.rescate;
  const jobs=arg.who.flatMap(w=>(list||arg.lv).map(l=>({...arg,who:[w],...(list?{rescate:l,lv:[1]}:{lv:[l]})}))), res={}; let i=0;
  await Promise.all([0,1].map(async()=>{ while(i<jobs.length){ const j=jobs[i++]; const p=await b.newPage(j.phone?{viewport:{width:390,height:664},hasTouch:true,isMobile:true}:{}), e=[]; p.on('pageerror',x=>e.push(x.message)); await p.goto('file://'+file); await p.waitForTimeout(300); try{ await p.evaluate(require('./penal')); Object.assign(res,await p.evaluate(body,j)); }catch(x){ res[j.who[0]+' / '+(j.rescate||j.lv[0])]='ERROR '+x.message.slice(0,300); } if(e.length) res['errores '+j.who[0]+j.lv[0]]=e.slice(0,2).join(' | '); await p.close(); } }));
  for(const w of arg.who) for(const k of Object.keys(res).filter(k=>k.startsWith(w)||k.startsWith('errores '+w)).sort((a,b)=>0)) console.log(k.padEnd(20),res[k]); await b.close(); })();
