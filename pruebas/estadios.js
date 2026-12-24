// the home grounds: who plays where, the opening shot, and that nothing is left unpainted. node estadios.js
const { chromium } = require('playwright');
const FILE='file://'+require('path').resolve(__dirname,'../index.html');
let bad=0; const ok=(c,t,x)=>{ if(!c) bad++; console.log((c?'  ok   ':'  FAIL ')+t+(x!==undefined?'  ['+x+']':'')); };
(async()=>{ const b=await chromium.launch(), errs=[];
 const open=async(w,h)=>{ const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true}), p=await c.newPage(); p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>['error','warning'].includes(m.type())&&errs.push(m.text())); await p.goto(FILE); await p.waitForTimeout(400); return p; };
 const p=await open(390,664), tap=async t=>{ await p.locator('button:visible').filter({hasText:t}).first().tap(); await p.waitForTimeout(150); };

 console.log('1. Who plays at home');
 const league=await p.evaluate(()=>{ const n={}; for(const t of TEAMS) n[t.id]=0; roundRobin(TEAMS.slice()).forEach(r=>r.forEach(([a])=>n[a.id]++)); return n; });
 ok(Object.values(league).every(v=>v===4||v===5),'in the league every club has four or five home games',Object.entries(league).map(e=>e.join(' ')).join(', '));
 const hosts=await p.evaluate(()=>{ const o={bad:[]}, keep=go; go=()=>{}; mode='liga'; for(const u of TEAMS){ userTeam=u; newLiga(); for(liga.round=0;liga.round<9;liga.round++){ const f=userFixture(); startMatch(); if(M.host!==f[0]||M.home.team!==u||M.away.team!==(f[0]===u?f[1]:f[0])) o.bad.push(u.id+liga.round); } }
   mode='copa'; userTeam=TEAMS[3]; newCup(); o.cup=[]; for(const [st,i] of [['grupo',0],['grupo',1],['grupo',2],['grupo',3],['semi',4],['final',4]]){ tour.stage=st; tour.idx=i; startMatch(); o.cup.push(M.host===userTeam?'casa':'visita'); }
   mode='amistoso'; oppTeam=TEAMS[0]; startMatch(); o.friendly=M.host===userTeam; tour=null; liga=null; go=keep; return o; });
 ok(!hosts.bad.length,'every league match is on the ground of the first of the two'); ok(hosts.cup.join()==='casa,visita,casa,visita,visita,casa','the cup goes by turns and the final is at home',hosts.cup.join(', ')); ok(hosts.friendly,'a friendly is at home');
 const strip=await p.evaluate(()=>{ const T=id=>TEAMS.find(t=>t.id===id), o=[]; go=(f=>f)(go); const s=scene; scene='T'; for(const h of TEAMS) for(const g of TEAMS){ if(h===g) continue; newMatch(g,h,false,1,true,0,h); if(M.away.kit.shirt!==h.kit.shirt) o.push(h.id); if(kitClash(M.home.kit.shirt,M.away.kit.shirt)) o.push(h.id+'='+g.id); } scene=s; return o; });
 ok(!strip.length,'the club at home always wears its first colours, and the visitor changes if they look alike',strip.join()||undefined);

 console.log('2. The opening shot');
 await p.reload(); await p.waitForTimeout(400); await p.evaluate(()=>{ seen=true; }); await tap('Partido amistoso'); await tap('Cartago'); await tap('Alajuela'); ok(/En casa: Estadio Fello Meza/.test(await p.locator('#menu').innerText()),'the card says where the match is played'); await tap(/^\s*Jugar/);
 ok(await p.evaluate(()=>M.phase)==='sede'&&/Estadio Fello Meza/.test(await p.locator('#toast').innerText()),'it starts with a look at the ground and its name'); const t0=Date.now(); await p.waitForFunction(()=>M.phase==='kickoff',null,{timeout:9000}); ok(true,'it ends by itself',((Date.now()-t0)/1000).toFixed(1)+' s'); await p.waitForFunction(()=>M.phase==='play',null,{timeout:5000}); ok(Math.abs(await p.evaluate(()=>cam.y-camClampY(ball.x)))<25,'and the camera is on the ball when play starts');
 await p.evaluate(()=>{ mode='amistoso'; startMatch(); }); await p.waitForTimeout(500); const r=await p.locator('#cv').boundingBox(); await p.touchscreen.tap(r.x+r.width*0.5,r.y+r.height*0.4); await p.waitForTimeout(80); ok(await p.evaluate(()=>M.phase)==='kickoff','one touch goes straight to the match');
 await p.evaluate(()=>{ startMatch(); }); await p.waitForTimeout(300); await p.evaluate(()=>pause()); await p.locator('text=Seguir jugando').tap(); await p.waitForTimeout(200); ok(await p.evaluate(()=>scene==='MATCH'&&M.phase==='sede'),'it can be paused');
 await p.evaluate(()=>{ userTeam=TEAMS[0]; startMatch(); }); ok(await p.evaluate(()=>M.phase)==='kickoff','a ground that has not been drawn yet starts as before');

 console.log('3. Every ground, from every place the camera can go');
 for(const [w,h] of [[390,664],[430,932],[750,342],[1280,720]]){ const q=await open(w,h); await q.evaluate(()=>{ seen=true; mode='amistoso'; userTeam=TEAMS[3]; oppTeam=TEAMS[0]; startMatch(); }); await q.waitForTimeout(150);
  const holes=await q.evaluate(()=>{ const out=[]; go=()=>{}; scene='T'; const test=mk(W,VH), g=test.getContext('2d',{willReadFrequently:true}); for(const t of TEAMS){ if(!GROUNDS[t.id]) continue; for(const wet of [0,1]){ newMatch(t,TEAMS.find(x=>x!==t),false,1,false,0,t); M.weather=wet?'lluvia':(M.ground.turf||'seca'); paintStadium();
     for(const cx of [camClamp(-1e6),LEN/2,camClamp(1e6)]) for(const cyy of [-SHOT,-RISE,0,25]){ cam.x=cx; cam.y=cyy; ctx.setTransform(1,0,0,1,0,0); ctx.clearRect(0,0,cv.width,cv.height); draw(); g.clearRect(0,0,W,VH); g.drawImage(cv,0,0,W,VH); const d=g.getImageData(0,0,Math.floor(W),Math.floor(VH)).data; let n=0; for(let i=3;i<d.length;i+=4) if(d[i]<255) n++; if(n) out.push(t.id+(wet?' wet':'')+' '+Math.round(cx)+','+cyy+': '+n); } } } return out; });
  ok(!holes.length,w+'x'+h+' without a hole',holes.slice(0,3).join(' | ')||undefined); await q.context().close(); }
 console.log('\nscript errors:',errs.length?[...new Set(errs)]:'none','| failed checks:',bad); await b.close(); process.exit(bad||errs.length?1:0);
})().catch(e=>{ console.log('STOPPED:',e.message.split('\n').slice(0,6).join('\n')); process.exit(2); });
