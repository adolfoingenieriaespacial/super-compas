/* Real fingers on a phone: two-thumb play, interruptions, turning the phone, every mode to its end, layout rules. */
const { chromium, devices } = require('playwright');
const FILE='file://'+require('path').resolve(process.env.JUEGO||__dirname+'/../index.html');
let bad=0; const ok=(c,t,x)=>{ if(!c) bad++; console.log((c?'  ok   ':'  FAIL ')+t+(x!==undefined?'  ['+x+']':'')); };
(async () => {
  const b=await chromium.launch(); const errs=[];
  const open=async(o)=>{ const c=await b.newContext(o), p=await c.newPage(); p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{ if(['error','warning'].includes(m.type())) errs.push(m.text()); }); await p.goto(FILE); await p.waitForTimeout(500); return [c,p]; };
  const dev=n=>{ const {defaultBrowserType,...o}=devices[n]; return o; };
  const ev=(p,f,...a)=>p.evaluate(f,...a), sc=p=>ev(p,()=>scene), tap=(p,t)=>p.locator(t).first().tap();
  const start=async(p)=>{ await tap(p,'text=Jugar la copa'); await tap(p,'[data-arg=TIB]'); await tap(p,'.main'); if(await sc(p)==='HELP') await tap(p,'.main'); };

  console.log('1. Two thumbs at once');
  let [c,p]=await open(dev('Pixel 7')); await start(p); ok(await sc(p)==='MATCH','four taps from opening the link to playing');
  const cdp=await c.newCDPSession(p), T=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y,id])=>({x,y,id}))});
  await p.waitForFunction(()=>M.phase==='play',null,{timeout:15000}); const vp=p.viewportSize(), box=id=>ev(p,i=>{ const r=document.getElementById(i).getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width}; },id);
  const wh=await box('wheel'), A=await box('bA'), B=await box('bB');
  for(const [n,dx,dy] of [['right',1,0],['left',-1,0],['down',0,1],['up',0,-1]]){
    await ev(p,()=>{ const q=M.control; q.x=CX; q.y=CY; ball.to=null; q.vx=q.vy=0; q.slide=q.charge=q.down=0; ball.owner=q; ball.last=q; for(const r of M.away.list) if(r.role!=='GK'){ r.x=PITCH.x0+5; r.y=PITCH.y1-30; } window.p0=[ax(q.y),-away(q.x)]; window.me=q; });
    await T('touchStart',[[wh.x,wh.y,1]]); await T('touchMove',[[wh.x+dx*50,wh.y+dy*50,1]]); await p.waitForTimeout(350);
    const d=await ev(p,()=>[ax(me.y)-p0[0],-away(me.x)-p0[1]]); await T('touchEnd',[]);
    ok(dx?d[0]*dx>15&&Math.abs(d[1])<8:d[1]*dy>5&&Math.abs(d[0])<12,'wheel '+n+' runs '+n,d.map(v=>Math.round(v)));
  }
  await ev(p,()=>{ const q=M.control; q.x=CX; q.y=PITCH.y0+170; ball.owner=q; ball.last=q; window.k0=0; const s=shoot; shoot=(...a)=>{ window.k0++; return s(...a); }; for(const r of M.away.list) if(r.role!=='GK'){ r.x=PITCH.x0+5; r.y=PITCH.y1-30; } });
  await T('touchStart',[[wh.x,wh.y,1]]); await T('touchMove',[[wh.x+45,wh.y,1]]); await p.waitForTimeout(80);
  const lab=await p.locator('#bA').innerText(); await T('touchStart',[[wh.x+45,wh.y,1],[A.x,A.y,2]]); await p.waitForTimeout(60);
  ok(await ev(p,()=>touch.A&&touch.jx>0.5),'both thumbs count at the same time'); await p.waitForTimeout(60);
  ok(await ev(p,()=>k0)===1&&/Tirar/.test(lab),'near the goal the yellow button says Tirar and shoots once',lab.trim()); await ev(p,()=>ctl.dispatchEvent(new PointerEvent('pointerup',{pointerId:[...held.keys()][0],pointerType:'touch',bubbles:true}))); ok(await ev(p,()=>touch.jx>0.5&&!touch.A),'lifting one thumb leaves the other steering');
  await T('touchCancel',[]); await p.waitForTimeout(60); ok(await ev(p,()=>touch.jx===0&&touch.jy===0&&!touch.A&&!stick),'an interrupted touch never sticks');
  await T('touchStart',[[vp.width*0.3,vp.height*0.4,3]]); await T('touchMove',[[vp.width*0.3+40,vp.height*0.4,3]]); await p.waitForTimeout(60); ok(await ev(p,()=>touch.jx>0.5),'the wheel also works if the thumb lands on the pitch'); await T('touchEnd',[]);

  console.log('2. Interruptions');
  await ev(p,()=>{ Object.defineProperty(document,'hidden',{value:true,configurable:true}); document.dispatchEvent(new Event('visibilitychange')); });
  const t0=await ev(p,()=>M.clock); await p.waitForTimeout(400); ok(await sc(p)==='PAUSE'&&await ev(p,()=>M.clock)===t0,'a call or another app pauses the match'); await ev(p,()=>{ delete document.hidden; });
  await tap(p,'text=Seguir jugando'); await p.waitForTimeout(300); ok(await sc(p)==='MATCH'&&await ev(p,()=>M.clock)>=t0,'one tap goes on');
  await p.setViewportSize({width:839,height:360}); await p.waitForTimeout(400); ok(await ev(p,()=>!app.classList.contains('tall')&&W>=240&&W<=300&&M!==null),'turning the phone keeps the match'); await p.setViewportSize(vp); await p.waitForTimeout(400); ok(await ev(p,()=>app.classList.contains('tall')&&W===204),'and turning it back');

  console.log('3. Cup to the end, by taps, and saved in between');
  const win=async()=>{ await ev(p,()=>{ M.half=2; M.phase='play'; M.dead=null; M.score=[2,0]; M.clock=halfLen; }); await p.waitForFunction(()=>scene==='OVER',null,{timeout:9000}); };
  await win(); ok(/Ganaste/.test(await p.locator('h2').innerText()),'result screen after a win',(await p.locator('.lead').last().innerText())); await tap(p,'text=Siguiente partido');
  await p.reload(); await p.waitForTimeout(500); ok(/Seguir la copa/.test(await p.locator('.main').innerText()),'closing the browser keeps the cup',(await p.locator('.main small').innerText()));
  await tap(p,'.main'); await tap(p,'.main'); ok(await sc(p)==='MATCH','instructions are shown only the first time');
  await ev(p,()=>{ M.half=2; M.phase='play'; M.dead=null; M.score=[0,1]; M.clock=halfLen; }); await p.waitForFunction(()=>scene==='OVER',null,{timeout:9000}); await tap(p,'text=Jugar otra vez'); ok(await sc(p)==='MATCH','losing lets you play it again');
  await ev(p,()=>{ M.half=2; M.phase='play'; M.dead=null; M.score=[1,1]; M.clock=halfLen; }); await p.waitForFunction(()=>M.half===3&&M.phase==='play',null,{timeout:12000}); const hc=await p.locator('#hC').innerText(); for(const h of [3,4]){ await p.waitForFunction(h=>M.half===h&&M.phase==='play',h,{timeout:12000}); await ev(p,()=>{ M.dead=null; M.score=[1,1]; M.clock=periodLen(); }); } await p.waitForFunction(()=>M.phase==='pens',null,{timeout:12000}); ok(/^9\d'$/.test(hc),'a draw goes to extra time, and then to penalties',hc);
  // the shoot-out with real fingers: the wheel and the button, by turns with a finger on the goal itself
  let n=0; const cd2=await c.newCDPSession(p), F=(type,pts)=>cd2.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y,id])=>({x,y,id}))}), when=(t,s)=>p.waitForFunction(([t,s])=>scene!=='MATCH'||pens.done||pens.phase==='ready'||pens.phase==='anim'&&pens.anim-PEN.run>=t,[t,s],{timeout:15000,polling:8}), seenPens={thumbs:0,finger:0,flew:0,wrong:[]};
  while(await sc(p)==='MATCH'&&n++<60){ await p.waitForFunction(()=>scene!=='MATCH'||(pens&&pens.phase==='aim'),null,{timeout:15000}); if(await sc(p)!=='MATCH') break; await p.waitForTimeout(60);
    const w=await box('wheel'), a2=await box('bA'), g=await p.locator('#cv').boundingBox(), mine=await ev(p,()=>penUserKicks()), s=n%4<2?-1:1, thumbs=n%3>0, up=z=>ev(p,z=>(62+PEN.bar-TOP-z)/VH,z).then(v=>g.y+g.height*v);
    if(mine){ if(thumbs){ await F('touchStart',[[w.x,w.y,1]]); await F('touchMove',[[w.x+s*34,w.y+(n%2?18:-14),1]]); await p.waitForTimeout(120); await F('touchStart',[[w.x+s*34,w.y+(n%2?18:-14),1],[a2.x,a2.y,2]]); } else await F('touchStart',[[g.x+g.width*(.5+s*.3),await up(44),1]]);
      await p.waitForTimeout(420); if(n===1) await p.screenshot({path:'e_pens.png'}); const at=await ev(p,()=>pens&&[pens.phase,Math.round(pens.x),Math.round(pens.z),+pens.load.toFixed(2)]); await F('touchEnd',[]); const high=thumbs?n%2===0:true; if(at&&at[0]==='anim'&&at[1]*s>40&&(at[2]>30)===high&&at[3]>.2) thumbs?seenPens.thumbs++:seenPens.finger++; else seenPens.wrong.push([n,thumbs?'thumbs':'finger',...(at||[])].join(' ')); }
    else { let from=0; if(thumbs){ await when(-.9); await F('touchStart',[[w.x,w.y,1]]); await F('touchMove',[[w.x-s*40,w.y,1]]); await when(-.35); from=await ev(p,()=>pens&&Math.round(pens.g)); await F('touchMove',[[w.x+s*40,w.y+8,1]]); await when(-.03); if(n===2) await p.screenshot({path:'e_pens2.png'}); await F('touchStart',[[w.x+s*40,w.y+8,1],[a2.x,a2.y,2]]); } else { await when(-.03); await F('touchStart',[[g.x+g.width*(.5+s*.3),await up(20),1]]); }
      await p.waitForTimeout(60); await F('touchEnd',[]); const d=await ev(p,()=>pens&&[pens.phase,pens.dive&&Math.round(pens.dive.x)]); if(d&&d[1]*s>30&&(!thumbs||-from*s>12)) seenPens.flew++; else seenPens.wrong.push([n,'keeping',from,...(d||[])].join(' ')); }
    await p.waitForFunction(()=>scene!=='MATCH'||pens.phase!=='anim'||pens.done,null,{timeout:15000}); }
  ok(await sc(p)==='OVER'&&seenPens.thumbs>=2&&seenPens.finger>=1&&seenPens.flew>=3&&seenPens.wrong.length<=1,'a shoot-out with both thumbs, and with a finger on the goal',(await p.locator('h2').innerText())+', '+(await p.locator('.lead').first().innerText())+`, ${seenPens.thumbs} kicks with the wheel, ${seenPens.finger} with a finger, ${seenPens.flew} dives where he was told, after walking${seenPens.wrong.length?'; not '+seenPens.wrong.join(', '):''}`);
  await ev(p,()=>{ tour.stage='final'; tour.idx=4; go('CUP'); }); await tap(p,'.main'); await win(); ok(/Campeón/.test(await p.locator('h2').innerText()),'winning the final makes you champion'); await p.screenshot({path:'e_champ.png'}); await tap(p,'text=Terminar'); ok(await sc(p)==='TITLE'&&/Jugar la copa/.test(await p.locator('.main').innerText()),'and a new cup can begin');

  console.log('4. League season');
  await tap(p,'[data-arg=liga]'); await tap(p,'#menu [data-arg=CAR]'); await p.screenshot({path:'e_liga.png'}); let games=0;
  while(games++<14){ if(await ev(p,()=>liga.stage==='out'||liga.stage==='done')) break; await tap(p,'.main'); await win(); await tap(p,'text=Ver la tabla'); }
  ok(await ev(p,()=>liga.stage==='done'&&liga.champion===userTeam&&Object.values(liga.table).every((r,i,l)=>r.pj===l.length-1)&&Object.values(liga.table).reduce((s,r)=>s+r.gf-r.gc,0)===0),'every round, semi-final and final; the table adds up',games-1+' matches');

  console.log('5. Friendly'); await tap(p,'text=Volver'); await tap(p,'text=Partido amistoso'); await tap(p,'#menu [data-arg=HER]'); ok(await p.locator('button:disabled').count()===1,'you cannot pick the same club twice'); await tap(p,'#menu [data-arg=ALA]'); await tap(p,'text=Queda empate'); await tap(p,'.main');
  ok(await ev(p,()=>M.home.kit.shirt!==M.away.kit.shirt),'red against red: the visitor changes shirt'); await ev(p,()=>{ M.half=2; M.phase='play'; M.dead=null; M.score=[1,1]; M.clock=halfLen; }); await p.waitForFunction(()=>scene==='OVER',null,{timeout:9000}); ok((await p.locator('h2').innerText())==='Empate','a drawn friendly stays a draw if you say so'); await c.close();

  console.log('6. Layout on eight screens');
  for(const [name,w,h,touch] of [['small Android',360,560,1],['narrow',320,508,1],['iPhone',390,664,1],['big phone',430,800,1],['small on its side',640,280,1],['iPhone on its side',750,342,1],['tablet',768,954,1],['computer',1280,720,0]]){
    const [c2,q]=await open({viewport:{width:w,height:h},hasTouch:!!touch,isMobile:!!touch,deviceScaleFactor:2}); const bads=[];
    const audit=async(where)=>{ const r=await ev(q,(w)=>{ const o=[], vis=e=>{ const r=e.getBoundingClientRect(); return r.width>0&&r.height>0; };
      if(document.documentElement.scrollWidth>innerWidth+1||menu.scrollWidth>menu.clientWidth+1) o.push('sideways scroll');
      for(const e of document.querySelectorAll('#menu button,#bP')) if(vis(e)&&getComputedStyle(e).visibility!=='hidden'){ const r=e.getBoundingClientRect(); if(r.height<44||r.width<44) o.push('small target '+e.textContent.trim().slice(0,14)+' '+Math.round(r.width)+'x'+Math.round(r.height)); if(e.scrollWidth>e.clientWidth+1) o.push('text cut '+e.textContent.trim().slice(0,16)); }
      for(const e of document.querySelectorAll('#menu *,#hud *')) if(vis(e)&&e.children.length===0&&e.textContent.trim()&&parseFloat(getComputedStyle(e).fontSize)<13&&!e.closest('svg')) o.push('tiny text '+e.textContent.trim().slice(0,14)+' '+getComputedStyle(e).fontSize);
      const m=menu.querySelector('#menu>.main, .panel .main, .card .main'); if(m&&!menu.hidden){ const r=m.getBoundingClientRect(); if(r.bottom>innerHeight+1||r.top<0||r.right>innerWidth+1||r.left<0) o.push('main button out of view'); }
      if(scene==='MATCH'&&touchUI){ const R=i=>document.getElementById(i).getBoundingClientRect(), hit=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>2&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2, circ=(a,b)=>Math.hypot(a.left+a.width/2-b.left-b.width/2,a.top+a.height/2-b.top-b.height/2)<(a.width+b.width)/2-1;
        for(const i of ['wheel','bA','bB','bP']){ const r=R(i); if(r.left<-1||r.top<-1||r.right>innerWidth+1||r.bottom>innerHeight+1) o.push(i+' off screen'); if(i!=='bP'&&hit(r,R('cv'))) o.push(i+' covers the pitch'); }
        if(circ(R('wheel'),R('bB'))||circ(R('wheel'),R('bA'))||circ(R('bA'),R('bB'))||hit(R('bP'),R('bB'))) o.push('controls overlap'); }
      if(scene==='MATCH'&&M.phase==='pens'){ const R=i=>document.getElementById(i).getBoundingClientRect(), hit=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>2&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2, g=R('cv'), k=g.width/W, sy=Math.min(H-20,232), at=(x0,y0,x1,y1)=>({left:g.left+(W/2+x0)*k,right:g.left+(W/2+x1)*k,top:g.top+(y0-TOP)*k,bottom:g.top+(y1-TOP)*k});
        if(!$('ask').textContent) o.push('no words'); for(const i of ['ask','tally']){ const e=$(i), r=R(i); if(r.left<0||r.top<0||r.right>innerWidth||r.bottom>innerHeight) o.push(i+' off screen'); if(e.scrollWidth>e.clientWidth+1) o.push(i+' cut'); if(hit(r,at(-103,59,103,127))) o.push(i+' covers the goal'); if(hit(r,at(-78,sy-60,32,sy+8))) o.push(i+' covers the kicker'); for(const j of ['bP','hud','bA'].concat(touchUI?['wheel']:[])) if(hit(r,R(j))) o.push(i+' over '+j); } if(hit(R('ask'),R('tally'))) o.push('words overlap'); }
      return o.map(x=>w+': '+x); },where); bads.push(...r); };
    await audit('title'); const act=touch?'tap':'click', go=async t=>q.locator(t).first()[act]();
    await go('text=Opciones'); await audit('options'); await go('.main'); await go('text=Torneo Apertura'); await audit('teams'); await go('[data-arg=BEL]'); await audit('league'); await go('text=Volver'); await go('text=Jugar la copa'); await go('[data-arg=ALA]'); await audit('cup'); await go('text=Volver'); await go('text=Partido amistoso'); await go('[data-arg=ALA]'); await go('[data-arg=TIB]'); await audit('friendly'); await go('.main'); await audit('help'); await go('.main'); await q.waitForTimeout(300); await audit('match'); await ev(q,()=>{ M.phase='play'; zoom(1); startPens(); hideMsg(); pens.t=0; updateMatch(); fit(); refresh(); }); await q.waitForTimeout(80); await audit('penalty, kicking'); await ev(q,()=>{ pens.turn=1; Object.assign(pens,PEN0,{t:0}); updateMatch(); refresh(); }); await q.waitForTimeout(80); await audit('penalty, keeping'); await go('#bP'); await audit('pause');
    await ev(q,()=>{ M.score=[3,1]; matchEnded(); }); await audit('result'); ok(!bads.length,name+' '+w+'x'+h,[...new Set(bads)].join(' | ')||undefined); await c2.close();
  }
  console.log('\nscript errors:',errs.length?[...new Set(errs)]:'none','| failed checks:',bad); await b.close(); process.exit(bad||errs.length?1:0);
})().catch(e=>{ console.log('STOPPED:',e.message.split('\n').slice(0,6).join('\n')); process.exit(2); });
