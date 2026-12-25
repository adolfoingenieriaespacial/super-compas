/* What you ask for while the ball is on its way, the mark for a team-mate out of sight, the ladder of levels and the length of a match. */
const { chromium } = require('playwright');
const FILE='file://'+require('path').resolve(process.env.JUEGO||__dirname+'/../index.html');
let bad=0; const ok=(c,t,x)=>{ if(!c) bad++; console.log((c?'  ok   ':'  FAIL ')+t+(x!==undefined?'  ['+x+']':'')); };
const part=async(name,f)=>{ console.log(name); try{ await f(); }catch(e){ ok(false,'it runs',String(e.message).split('\n')[0]); } };
(async()=>{ const b=await chromium.launch(), errs=[];
 const open=async(size,saved)=>{ const p=await b.newPage({viewport:size||{width:844,height:390}}); p.on('pageerror',e=>errs.push(e.message)); if(saved) await p.addInitScript(s=>localStorage.setItem('super-compas-26',s),saved); await p.goto(FILE); await p.waitForTimeout(400); return p; };
 // the clock of the page stops: from here on the test moves the match, one step at a time
 const still=p=>p.evaluate(()=>{ frame=()=>{}; seen=true; const id=x=>TEAMS.find(t=>t.id===x);
  window.fresh=()=>{ mode='amistoso'; userTeam=id('CAR'); oppTeam=id('SAP'); startMatch(); step(1200,()=>M.phase==='play'); M.dead=null; };
  window.step=(n,stop)=>{ let k=0; while(k++<n&&!(stop&&stop())){ updateMatch(); latch.A=latch.B=false; } return k<=n; };
  // a pass from one of yours to another, with the rivals far away; near: the one who gets it is in front of their goal
  window.pass=near=>{ fresh(); const [a,z]=[M.home.list[6],M.home.list[9]], g=goalMouth(M.home.dir), y=near?g.y-M.home.dir*190:CY;
    for(const o of players){ o.vx=o.vy=0; o.cool=o.down=0; if(o.side===M.away){ o.x=o.role==='GK'?CX:PITCH.x0+20; o.y=o.role==='GK'?g.y-M.home.dir*20:CY-M.home.dir*600; } }
    a.x=CX+20; a.y=y-M.home.dir*300; z.x=CX+30; z.y=y; take(a); M.control=a; prevPass=prevShoot=false; ball.cool=0; groundPass(a,z); return z; };
  window.after=(z,n)=>{ let got=-1, gone=-1, to=null, spd=0; for(let i=0;i<n;i++){ M.idle=0; step(1); if(got<0&&ball.owner===z) got=i; if(got>=0&&ball.owner!==z){ gone=i; to=ball.to; spd=Math.hypot(ball.vx,ball.vy); break; } } return {got,held:gone<0?999:gone-got,to:!!to,spd:Math.round(spd),last:ball.last===z}; }; });

 await part('1. What you ask for while the ball is on its way',async()=>{ const p=await open(); await still(p);
  const run=(near,key,wait)=>p.evaluate(([near,key,wait])=>{ const z=pass(near); step(wait); const flying=!ball.owner&&ball.to===z; if(key) latch[key]=true; step(1); const said={pass:bB.lastChild.textContent,shoot:bA.lastChild.textContent}; refresh(); const now={pass:bB.lastChild.textContent,shoot:bA.lastChild.textContent,onA:bA.classList.contains('on'),onB:bB.classList.contains('on')}; return Object.assign({flying,now},after(z,240)); },[near,key,wait]);
  const none=await run(false,'',18); ok(none.flying&&none.held===999,'without pressing anything he keeps the ball');
  const low=await run(false,'B',18); ok(low.flying&&low.held<=1&&low.to,'«Pasar»: he passes with his first touch',low.held+' steps after getting it');
  const shot=await run(true,'A',18); ok(shot.flying&&shot.held<=1&&!shot.to&&shot.spd>400,'«Tirar» in front of the goal: he shoots with his first touch',shot.held+' steps after getting it, speed '+shot.spd);
  ok(low.now.pass==='Pasar'&&shot.now.shoot==='Tirar','the buttons already say what they will do',low.now.pass+', '+shot.now.shoot); ok(low.now.onB&&!low.now.onA&&shot.now.onA,'and the one you pressed stays down until the ball gets there');
  const twice=await run(false,'B',3); ok(twice.held===999,'a double tap on the pass before is not taken for another one');
  const cut=await p.evaluate(()=>{ const z=pass(false); step(18); latch.B=true; step(1); take(M.away.list[5]); step(2); refresh(); const down=bB.classList.contains('on'); take(z); M.control=z; const r=after(z,60); return {down,held:r.held}; }); ok(!cut.down&&cut.held===999,'if a rival cuts it out, it is forgotten');
  const idle=await p.evaluate(()=>{ diff=0; const z=pass(false); step(18); latch.B=true; step(1); let i=0; while(ball.owner!==z&&i++<200) step(1); step(1); diff=1; return {held:ball.owner===z,to:!!ball.to}; }); ok(!idle.held&&idle.to,'also with the thumbs off the screen, when the game would play by itself'); });

 await part('2. The team-mate you cannot see',async()=>{ for(const [name,size] of [['lying down',{width:844,height:390}],['upright',{width:390,height:844}]]){ const p=await open(size); await still(p);
  const r=await p.evaluate(()=>{ const o={n:0,out:0,lost:0,map:0,sign:0,far:0,seen:0,free:0,marked:0}; fresh(); M.clock=9; refresh();
   for(let i=0;i<400;i++){ const me=M.home.list[1+i%10], z=M.home.list[1+(i*7+3)%10]; if(z===me) continue; for(const q of players){ q.x=rnd(PITCH.x0+30,PITCH.x1-30); q.y=rnd(PITCH.y0+30,PITCH.y1-30); } take(me); M.control=me; M.mate=z; M.phase='play'; M.home.dir=i%2?1:-1; for(let k=0;k<120;k++) cameraUpdate(); draw(); refresh(); o.n++;
     const m=offMark(z); if(onScreen(z)){ if(m) o.seen++; continue; } o.out++; if(!m){ o.lost++; continue; }
     if(m.x<8||m.x>W-8||m.y<TOP+8||m.y>H-8) o.far++; const w=W>300?54:62; if(m.x<6+w+8&&m.y<TOP+6+w*ACROSS/ALONG+8) o.map++; const d=dirEl.getBoundingClientRect(), v=cv.getBoundingClientRect(), k=v.width/W, X=v.left+m.x*k, Y=v.top+(m.y-TOP)*k, r=7*k; if(X+r>d.left&&X-r<d.right&&Y+r>d.top&&Y-r<d.bottom) o.sign++; m.free?o.free++:o.marked++; }
   return o; });
  ok(r.out>50&&!r.lost&&!r.seen,name+': there is a mark whenever he is out of sight, and only then',r.out+' of '+r.n); ok(!r.far&&!r.map&&!r.sign,name+': it is always inside the view, and never on the map or on the sign of which way you attack',[r.far,r.map,r.sign].join()); ok(r.free>10&&r.marked>4,name+': it tells whether he is free',r.free+' free, '+r.marked+' marked'); await p.close(); } });

 await part('3. The ladder of levels',async()=>{ const p=await open({width:320,height:568}); await still(p);
  const l=await p.evaluate(()=>{ mode='amistoso'; userTeam=TEAMS[0]; oppTeam=TEAMS[1]; go('VS'); const b=[...menu.querySelectorAll('[data-arg^="diff:"]')]; return {names:b.map(x=>x.textContent).join(' '),row:new Set(b.map(x=>x.getBoundingClientRect().top)).size,fits:b.every(x=>x.scrollWidth<=x.clientWidth+1&&x.getBoundingClientRect().right<=innerWidth),small:Math.min(...b.map(x=>Math.round(x.getBoundingClientRect().width)))}; });
  ok(l.names==='Fácil Intermedio Normal Difícil Experto','five of them, from easy to hard',l.names); ok(l.row===1&&l.fits&&l.small>=44,'they fit in one row on a 320 phone, wide enough for a thumb','the narrowest is '+l.small+' wide');
  const s=await p.evaluate(()=>{ const one=k=>{ const b=menu.querySelector('[data-arg="diff:'+k+'"]'); b.click(); return menu.querySelector('[data-arg="diff:'+k+'"]').getAttribute('aria-pressed'); }; const o={press:one('0.75'),d:diff}; startMatch(); o.speed=M.lv.speed; o.between=o.speed>levelAt(0).speed&&o.speed<levelAt(1).speed;
   const end=(a,b)=>{ M.half=2; M.score=[a,b]; matchEnded(); return result.step===undefined?'':DIFFS[result.step]; }; const g=(d,a,b)=>{ diff=d; startMatch(); return end(a,b); }; o.up=[g(0,3,0),g(0.75,3,0),g(1,3,0),g(2,3,0),g(3,3,0)].join(); o.down=[g(0,0,2),g(0.75,0,2),g(1,0,2),g(2,0,2),g(3,0,2)].join(); return o; });
  ok(s.press==='true'&&s.d===0.75&&s.between,'the new one plays between «Fácil» and «Normal»'); ok(s.up==='Intermedio,Normal,Difícil,Experto,'&&s.down===',Fácil,Intermedio,Normal,Difícil','after a one-sided match it offers the next step',s.up+' | '+s.down); });

 await part('4. The length of a match, and what was saved before',async()=>{ const read=p=>p.evaluate(()=>({halfLen,diff:DIFFS[diff],tie,seen}));
  const a=await open(); ok((await read(a)).halfLen===120,'somebody new starts with halves of 2:00'); const old=(o)=>JSON.stringify(Object.assign({v:2,halfLen:90,diff:1,tie:1,muted:false,seen:true,tour:null,liga:null},o));
  for(const [o,h,d] of [[{},120,'Normal'],[{diff:0},120,'Fácil'],[{diff:3},120,'Experto'],[{halfLen:180,diff:2},180,'Difícil'],[{halfLen:60},60,'Normal'],[{v:3,halfLen:120,diff:0.75},120,'Intermedio'],[{v:3,halfLen:90},90,'Normal']]){ const p=await open(null,old(o)), r=await read(p); ok(r.halfLen===h&&r.diff===d&&!r.seen,'saved with version '+(o.v===3?5:4)+': '+JSON.stringify(o)+', and the controls are explained once more',r.halfLen+' s, '+r.diff); await p.close(); }
  const p=await open(); await still(p); const r=await p.evaluate(()=>{ halfLen=90; diff=0.75; save(); const t=localStorage.getItem('super-compas-26'); halfLen=30; diff=3; load(t); return halfLen+' '+DIFFS[diff]; }); ok(r==='90 Intermedio','what you choose from now on is kept',r); });

 console.log('\nscript errors: '+([...new Set(errs)].join(' | ')||'none')+' | failed checks: '+bad); await b.close(); process.exit(bad||errs.length?1:0); })();
