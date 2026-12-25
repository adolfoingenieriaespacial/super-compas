// simulated people: node bots.js '{"n":40,"who":["novato","normal","bueno"],"lv":[0,1,2,3],"phone":true,"set":{...}}'     phone: with the view of an upright phone, since who changes and who gets the pass depend on what can be seen
const { chromium } = require('playwright');
const body=(arg)=>{
  let done=false; finishMatch=()=>{ done=true; }; go=()=>{}; scene='TEST'; if(arg.phone) fit(); if(arg.half) halfLen=arg.half; hideMsg=()=>{};
  for(const i in (arg.set||{})) Object.assign(LEVELS[i],arg.set[i]); if(arg.mates&&typeof MATES!=='undefined') Object.assign(MATES,arg.mates);
  const C={shots:0,shotsFoe:0,saves:0,corners:0,throwins:0,goalkicks:0,fouls:0,passes:0,passOk:0,foePasses:0,foePassOk:0,possession:0,time:0,tackledMe:0,iTackled:0,heads:0};
  const sh=shoot; shoot=(p,...a)=>{ p.isUser?C.shots++:C.shotsFoe++; return sh(p,...a); };
  const sd=setDead; setDead=(t,...a)=>{ C[t==='corner'?'corners':t==='throwin'?'throwins':t==='goalkick'?'goalkicks':'fouls']++; return sd(t,...a); };
  const st=steal; steal=(p)=>{ p.isUser?C.iTackled++:C.tackledMe++; return st(p); };
  const sv=sfx.save; let passFrom=null; const kk=kick; kick=(p,...a)=>{ const r=kk(p,...a); if(a[4]||(ball.to)){ passFrom={side:p.side,p}; p.isUser?C.passes++:C.foePasses++; } else passFrom=null; return r; };
  const P={novato:{look:[28,55],err:.75,stop:.12},normal:{look:[12,24],err:.3,stop:0},bueno:{look:[7,14],err:.12,stop:0},solo:{look:[7,14],err:.12,stop:0},pelotazo:{look:[7,14],err:.12,stop:0},centros:{look:[7,14],err:.12,stop:0}}, how={}, howFoe={};
  const play=(style,level,n)=>{ let w=0,d=0,l=0,gf=0,ga=0; const B=P[style]; for(const k in C) C[k]=0;
    for(let m=0;m<n;m++){ newMatch(TEAMS[m%10],TEAMS[(m*3+4)%10===m%10?(m+1)%10:(m*3+4)%10],false,level); done=false; let f=0, nextLook=0, jx=0, jy=0, nextPress=60;
      while(!done&&f++<60*700){
        const me=M.control, has=ball.owner===me, g=goalMouth(me.dir);
        if(f>=nextLook){ nextLook=f+rnd(...B.look); let tx,ty;
          if(has){ tx=g.x; ty=g.y;
            if(style!=='novato'&&style!=='normal'){ let bs=-1e9; const to=Math.atan2(g.y-me.y,g.x-me.x); for(const t of [-1.1,-.6,-.25,0,.25,.6,1.1]){ const x=me.x+Math.cos(to+t)*110,y=me.y+Math.sin(to+t)*110; let gap=120; for(const o of M.away.list) gap=Math.min(gap,Math.hypot(o.x+o.vx*.3-x,o.y+o.vy*.3-y)); const s=Math.cos(t)*70+gap-(x<PITCH.x0+15||x>PITCH.x1-15?80:0); if(s>bs){bs=s;tx=x;ty=y;} } } }
          else if(style!=='novato'&&style!=='normal'&&me.meet){ tx=me.meet.x; ty=me.meet.y; } else { tx=ball.x+ball.vx*.1; ty=ball.y+ball.vy*.1; }
          const a=Math.atan2(ty-me.y,tx-me.x)+rnd(-B.err,B.err); jx=-Math.sin(a); jy=Math.cos(a); if(Math.random()<B.stop){ jx=jy=0; } }
        if(M.phase==='pens'&&pens.phase==='aim'&&Math.random()<.05){ jx=Math.round(rnd(-1.5,1.5)); latch.A=true; }
        touch.jx=jx; touch.jy=jy; const near=has&&inShootRange(me);
        if(style!=='novato'&&M.phase==='play'&&M.next&&M.next.eta<me.eta-.3&&Math.random()<.06) latch.C=true;                     // «Cambiar», when somebody else is clearly nearer
        if(style==='centros'&&M.phase==='play'){ const wing=Math.abs(me.x-CX)>150&&Math.abs(me.y-g.y)<330;           // he goes down the wing, crosses and finishes in the air
          if(has&&!near&&wing&&inTheBox(me)&&f>=nextPress){ latch.A=true; nextPress=f+20; } if(M.up&&!me.air&&!me.act&&coming(me)&&ball.age>.2&&Math.random()<.05) latch.A=true; }
        if(f>=nextPress){
          if(style==='novato'){ latch[Math.random()<.6?'A':'B']=true; nextPress=f+rnd(50,150); }
          else { const o=nearestOpp(me), dg=Math.hypot(g.x-me.x,g.y-me.y), good=style!=='normal'; let k='';
            if(has&&style==='solo'){ if(near&&(dg<230||o.d<40)) k='A'; }
            else if(has&&style==='pelotazo'){ if(near?(dg<250||o.d<45):Math.random()<.35) k='A'; }
            else if(has){ if(near&&(!good||dg<250||o.d<45)) k='A'; else if(o.d<(good?52:44)&&Math.random()<.8) k='B'; else if(Math.random()<(good?.08:.05)) k='B'; }
            else if(ball.owner&&ball.owner.side!==me.side){ const db=dist(me,ball.owner); if(db<(good?24:34)&&ball.owner.role!=='GK') k=Math.random()<(good?.85:.65)?'B':'A'; }
            if(k){ latch[k]=true; nextPress=f+rnd(good?14:22,good?26:45); } else nextPress=f+rnd(4,10); } }
        updateMatch(); latch.A=latch.B=latch.C=false; C.time+=DT; const o=ball.owner; if(o){ if(o.isUser) C.possession+=DT; if(passFrom&&o!==passFrom.p){ if(o.side===passFrom.side) o.isUser?C.passOk++:C.foePassOk++; passFrom=null; } } }
      for(const x of M.goals||[]) (x.side?howFoe:how)[x.how||'?']=((x.side?howFoe:how)[x.how||'?']||0)+1; const [a,c]=M.score; gf+=a; ga+=c; a>c?w++:a===c?d++:l++; }
    const pc=v=>Math.round(v/n*100)+'%', per=v=>(v/n).toFixed(1);
    return `gana ${pc(w)} empata ${pc(d)} pierde ${pc(l)} | goles ${per(gf)}-${per(ga)} | tiros ${per(C.shots)}-${per(C.shotsFoe)} | pases ${per(C.passes)} (${Math.round(100*C.passOk/(C.passes||1))}%) - ${per(C.foePasses)} (${Math.round(100*C.foePassOk/(C.foePasses||1))}%) | corner ${per(C.corners)} banda ${per(C.throwins)} meta ${per(C.goalkicks)} falta ${per(C.fouls)} | quitan ${per(C.iTackled)}-${per(C.tackledMe)} | suyos ${JSON.stringify(how)} | del rival ${JSON.stringify(howFoe)}`; };
  const out={}; for(const s of arg.who) for(const i of arg.lv) out[s+' / '+(DIFFS[i]||i)]=play(s,i,arg.n); return out; };
(async()=>{ const file=require('path').resolve(process.env.JUEGO||__dirname+'/../index.html'), arg=JSON.parse(process.argv[2]||'{}'); arg.n=arg.n||40; arg.who=arg.who||['novato','normal','bueno']; arg.lv=arg.lv||[0,1,2,3];
  const b=await chromium.launch(); const jobs=arg.who.flatMap(w=>arg.lv.map(l=>({...arg,who:[w],lv:[l]}))), res={}; let i=0;
  await Promise.all([0,1].map(async()=>{ while(i<jobs.length){ const j=jobs[i++]; const p=await b.newPage(j.phone?{viewport:{width:390,height:664},hasTouch:true,isMobile:true}:{}), e=[]; p.on('pageerror',x=>e.push(x.message)); await p.goto('file://'+file); await p.waitForTimeout(300); try{ Object.assign(res,await p.evaluate(body,j)); }catch(x){ res[j.who[0]+' / '+j.lv[0]]='ERROR '+x.message.slice(0,300); } if(e.length) res['errores '+j.who[0]+j.lv[0]]=e.slice(0,2).join(' | '); await p.close(); } }));
  for(const w of arg.who) for(const k of Object.keys(res).filter(k=>k.startsWith(w)||k.startsWith('errores '+w)).sort((a,b)=>0)) console.log(k.padEnd(20),res[k]); await b.close(); })();
