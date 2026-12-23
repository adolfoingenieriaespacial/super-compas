const { chromium, devices } = require('playwright');
const FILE='file://'+require('path').resolve(__dirname,'../index.html');
(async()=>{ const b=await chromium.launch(); const {defaultBrowserType,...o}=devices['Pixel 7'];
 // a phone that says it has a mouse
 { const c=await b.newContext(o), p=await c.newPage(); await p.goto(FILE); await p.waitForTimeout(300); await p.evaluate(()=>{ touchUI=false; fit(); }); await p.locator('text=Jugar la copa').tap(); await p.locator('text=Saprissa').tap(); await p.locator('.main').tap(); const h=await p.locator('.how').innerText(); await p.locator('.main').tap(); console.log('phone that claims to have a mouse:', await p.evaluate(()=>touchUI&&getComputedStyle(wheel).display!=='none'&&scene)==='MATCH'&&/Pulgar/.test(h)?'thumb controls appear':'FAIL'); await c.close(); }
 // hours of unattended play through the real screens, natural endings only
 const runs=await Promise.all([1,2,3,4].map(async n=>{ const c=await b.newContext(o), p=await c.newPage(), e=[]; p.on('pageerror',x=>e.push(x.message)); await p.goto(FILE); await p.waitForTimeout(300);
  const r=await p.evaluate(async n=>{ const S={matches:0,choice:0,pens:0,extra:0,champion:0,lost:0,rain:0,screens:{},maxSprites:0,stuck:null,nan:0,minutes:0}; seen=true; halfLen=30; diff=n-1; const pressed=q=>{ const b=typeof q==='string'?menu.querySelector(q):q; if(b) b.click(); }; let idle=0;
   const T0=performance.now(); let steps=0;
   while(performance.now()-T0<100000){ S.screens[scene]=(S.screens[scene]||0)+1;
     if(scene==='MATCH'){ if(M.knockout&&M.half===2&&M.phase==='play'&&M.clock>halfLen-0.05&&!M.t){ M.t=1; if(Math.random()<.6) M.score=[1,1]; else if(Math.random()<.7) M.score=[2,1]; } if(steps%40===0){ const a=Math.random()*6.283, on=Math.random()<.8; touch.jx=on?Math.cos(a)*.6+(M.home.dir<0?.6:-.6):0; touch.jy=on?Math.sin(a):0; } if(Math.random()<.02) latch[Math.random()<.5?'A':'B']=true;
        if(M.phase==='pens'&&pens.phase==='aim'&&Math.random()<.05) penPick([-1,0,1][Math.random()*3|0]);
        inDemo=true; updateMatch(); inDemo=false; latch.A=latch.B=false; steps++; if(steps%25===0&&scene==='MATCH'){ draw(); refresh(); } if(!isFinite(ball.x+ball.y+cam.x)) S.nan++; if(++idle>60*600){ S.stuck=M.phase; break; } S.maxSprites=Math.max(S.maxSprites,SPR.size); }
     else { idle=0; touch.jx=touch.jy=0; if(scene==='TITLE') pressed(menu.querySelectorAll('.btn')[Math.random()<.65?0:1+(Math.random()*2|0)]); else if(scene==='PICK') pressed([...menu.querySelectorAll('.teams button:not([disabled])')][Math.random()*9|0]);
        else if(scene==='CHOICE'){ S.choice++; const pk=Math.random()<.5; S[pk?'pens':'extra']++; pressed(menu.querySelectorAll('.btn')[pk?0:1]); } else if(scene==='OVER'){ S.matches++; if(M.weather==='lluvia') S.rain++; if(result.champ) S.champion++; if(result.head==='Perdiste') S.lost++; pressed(Math.random()<.93?'.main':menu.querySelectorAll('.btn')[1]||'.main'); } else pressed('.main'); }
     if(steps%4000===0) await new Promise(r=>setTimeout(r)); }
   S.minutes=Math.round(steps/3600); return S; },n); r.errors=e; await c.close(); return r; }));
 for(const r of runs) console.log(JSON.stringify(r)); await b.close(); })();
