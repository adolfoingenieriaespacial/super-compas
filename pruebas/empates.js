/* What happens to a draw: which matches have to be settled, extra time with its two halves, and the shoot-out. */
const { chromium } = require('playwright');
const FILE='file://'+require('path').resolve(__dirname,'../index.html');
let bad=0; const ok=(c,t,x)=>{ if(!c) bad++; console.log((c?'  ok   ':'  FAIL ')+t+(x!==undefined?'  ['+x+']':'')); };
(async()=>{ const b=await chromium.launch(), errs=[], p=await b.newPage(); p.on('pageerror',e=>errs.push(e.message)); await p.goto(FILE); await p.waitForTimeout(400);
 // the clock of the page stops: from here on the test moves the match, one step at a time
 await p.evaluate(()=>{ frame=()=>{}; seen=true; const id=x=>TEAMS.find(t=>t.id===x);
  window.set=(m,stage)=>{ mode=m; userTeam=id('CAR'); oppTeam=id('SAP'); if(m==='copa'){ newCup(); tour.stage=stage; tour.idx=stage==='grupo'?0:4; } if(m==='liga'){ newLiga(); if(stage!=='regular'){ liga.round=9; liga.top=[id('CAR'),id('SAP'),id('LDA'),id('HER')]; liga.stage=stage; liga.semi=[id('CAR'),id('HER')]; liga.otherSemi=[id('SAP'),id('LDA')]; liga.final=[id('CAR'),id('SAP')]; } } startMatch(); };
  window.step=(n,stop)=>{ let k=0; while(k++<n&&!(stop&&stop())){ updateMatch(); latch.A=latch.B=false; } return k<=n; };
  window.still=()=>{ const o=scoreGoal, f=maybeFoul; window.putBack=()=>{ scoreGoal=o; maybeFoul=f; }; scoreGoal=()=>{ resetPositions(M.home); }; maybeFoul=()=>false; };          // nobody scores and there are no penalties while the clock is being looked at
  window.jump=(a,b)=>{ step(1200,()=>M.phase==='play'); M.dead=null; M.score=[a,b]; M.half=2; M.clock=halfLen; }; });

 console.log('1. Which matches have to be settled');
 for(const [m,stage,opt,want] of [['amistoso','',1,true],['amistoso','',0,false],['copa','grupo',1,true],['copa','semi',0,true],['copa','final',0,true],['liga','regular',1,false],['liga','semi',0,true],['liga','final',0,true]]){
  const r=await p.evaluate(([m,stage,opt])=>{ tie=opt; set(m,stage); jump(1,1); step(2000,()=>M.half===3||scene==='OVER'); return {extra:M.half===3,head:scene==='OVER'?result.head:''}; },[m,stage,opt]);
  ok(r.extra===want&&(want||r.head==='Empate'),[m,stage,m==='amistoso'?(opt?'with extra time':'stays a draw'):''].filter(Boolean).join(', '),want?'extra time':'draw'); }

 console.log('2. Extra time, minute by minute');
 const t=await p.evaluate(()=>{ tie=1; halfLen=90; set('amistoso'); still(); const o=[]; for(const h of [1,2,3,4]){ step(2000,()=>M.half===h&&M.phase==='play'); const from=minute(), side=M.home.dir, kicks=M.kickSide===M.home; let n=0; while(M.half===h&&M.phase!=='half'&&M.phase!=='ft'&&n++<60*300) step(1); o.push({h,from,to:minute(),seconds:Math.round(M.clock),side,kicks,phase:M.phase,says:toast.innerText.replace(/\s+/g,' ')}); if(h<2) M.score=[0,0]; } step(2000,()=>M.phase==='pens'); putBack(); return {o,pens:M.phase}; });
 ok(t.o.map(x=>x.from+x.to).join(' ')==="0'45' 45'90' 90'105' 105'120'",'the clock reads 45, 90, 105 and 120',t.o.map(x=>x.to).join(' '));
 ok(t.o.map(x=>x.seconds).join()==='90,90,30,30','each half of extra time lasts a third of a half',t.o.map(x=>x.seconds+' s').join(', '));
 ok(t.o.every((x,i)=>!i||x.side===-t.o[i-1].side),'they change ends every time'); ok(t.o.map(x=>x.kicks).join()==='true,false,true,false','and take turns to kick off');
 ok(/tiempo extra/.test(t.o[1].says)&&/penales/.test(t.o[3].says)&&t.pens==='pens','it says what comes next, and then the shoot-out starts',t.o[1].says+' | '+t.o[3].says);

 console.log('3. A goal in extra time does not end it');
 const g=await p.evaluate(()=>{ set('copa','semi'); still(); jump(1,1); step(2000,()=>M.half===3&&M.phase==='play'); M.score=[2,1]; step(300); const goesOn=M.phase==='play'&&M.half===3; step(60*200,()=>scene==='OVER'); putBack(); return {goesOn,half:M.half,at:minute(),head:result.head,card:menu.innerText.replace(/\s+/g,' '),stage:tour.stage}; });
 ok(g.goesOn&&g.half===4&&g.at==="120'",'it is played to the end',g.at); ok(g.head==='¡Ganaste!'&&/En tiempo extra/.test(g.card)&&g.stage==='final','whoever leads then goes through',g.card.slice(0,60));

 console.log('4. The shoot-out');
 const s=await p.evaluate(()=>{ const o={n:0,won:0,open:0,longest:0,same:0,stuck:0,early:0}; for(let i=0;i<400;i++){ set('amistoso'); M.phase='play'; M.half=4; M.score=[1,1]; startPens(); const done=step(60*400,()=>{ if(pens&&pens.phase==='aim') penPick([-1,0,1][Math.random()*3|0]); return scene==='OVER'; }); if(!done){ o.stuck++; continue; }
   const [a,b]=result.pens; o.n++; o.won+=result.head==='¡Ganaste!'; if(a===b||(a>b)!==(result.head==='¡Ganaste!')) o.same++; if(Math.abs(pens.a.length-pens.b.length)>1) o.open++; o.longest=Math.max(o.longest,pens.a.length); if(pens.a.length<5) o.early++; } return o; });
 ok(!s.stuck&&!s.same&&!s.open,'four hundred shoot-outs, always with a winner',s.n+', won '+s.won+', longest '+s.longest+' kicks each, '+s.early+' settled before the fifth');
 const said=await p.evaluate(()=>{ set('amistoso'); M.phase='play'; M.half=4; M.score=[1,1]; startPens(); step(60*400,()=>{ if(pens.phase==='aim') penPick([-1,0,1][Math.random()*3|0]); return pens.done; }); refresh(); return $('ask').textContent+' / '+(pens.winner?M.away:M.home).team.short+(pens.turn===pens.a.length+pens.b.length-1?'':' / turn '+pens.turn); }); ok(/^¡Gana (.+)! \/ \1$/.test(said),'it says who wins',said.split(' /')[0]);
 const l=await p.evaluate(()=>{ const end=win=>{ M.phase='play'; M.half=4; M.score=[0,0]; startPens(); pens.done=true; pens.winner=win?0:1; pens.a=[true,true]; pens.b=[true,false]; if(!win) [pens.a,pens.b]=[pens.b,pens.a]; pens.t=0; step(5,()=>scene==='OVER'); }; const o=[]; set('liga','semi'); end(true); o.push(liga.stage); set('liga','final'); end(true); o.push(liga.stage+' '+liga.champion.id); set('liga','semi'); end(false); o.push(liga.stage); set('copa','final'); end(true); o.push(result.head); return o.join(', '); });
 ok(l==='final, done CAR, out, ¡Campeón!','the cup and the league take the winner of the shoot-out',l);

 console.log('5. The choice for friendlies is kept'); await p.evaluate(()=>{ tie=1; mode='amistoso'; go('VS'); }); await p.click('text=Queda empate'); await p.reload(); await p.waitForTimeout(400); ok(await p.evaluate(()=>tie)===0,'after closing the page');
 console.log('\nscript errors:',errs.length?[...new Set(errs)]:'none','| failed checks:',bad); await b.close(); process.exit(bad||errs.length?1:0); })().catch(e=>{ console.log('STOPPED:',e.message.split('\n').slice(0,6).join('\n')); process.exit(2); });
