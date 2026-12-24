// the stadiums: that every sheet is well filled in, that what is built moves with the pitch, who plays where, the opening shot and that nothing is left unpainted. node estadios.js
const { chromium } = require('playwright'); const fs=require('fs'), path=require('path');
const FILE='file://'+path.resolve(__dirname,'../index.html'), DIR=path.resolve(__dirname,'../estadios');
let bad=0; const ok=(c,t,x)=>{ if(!c) bad++; console.log((c?'  ok   ':'  FAIL ')+t+(x!==undefined?'  ['+x+']':'')); };

/* what a sheet may say. Each entry: is the value right?, and what was expected */
const num=(a,b)=>[v=>typeof v==='number'&&v>=a&&v<=b,'un número de '+a+' a '+b], text=[v=>typeof v==='string'&&v.length>0,'un texto entre comillas'], yes=[v=>typeof v==='boolean','true o false'], color=[v=>/^#[0-9a-f]{6}$/i.test(v),'un color como #1c4fa3'];
const list=(of,n)=>[v=>Array.isArray(v)&&(!n||v.length===n)&&v.every(of[0]),'una lista'+(n?' de '+n:'')+' con '+of[1]], some=(...l)=>[v=>l.includes(v),'uno de estos: '+l.join(', ')], parts=rules=>({rules});
const COLORS=parts({muro:color,techo:color,grada:color,letras:color});
const HILL=parts({'*alto':list(num(0,80),2),'*tonos':[v=>Array.isArray(v)&&v.length>1&&v.every(color[0]),'dos o más colores como #1c4fa3'],ondas:num(1,20),rugoso:num(0,12),bruma:num(0,0.85),semilla:num(0,999),cumbres:list([v=>Array.isArray(v)&&v.length===4&&v.every(n=>typeof n==='number'),'[lugar, alto, ancho a la izquierda, ancho a la derecha]']),siembros:yes,antenas:num(0,100)});
const SHEET=parts({'*club':text,nombre:text,ciudad:text,cesped:some('natural','sintetico'),lleno:num(0.1,1),franja:num(0,2),colores:COLORS,torres:list(num(-4,88)),
  '*gradas':[parts({'*desde':num(-4,88),'*hasta':num(-4,88),'*pisos':list(num(1,9)),techo:yes,palcos:list(num(-4,88),2),visita:list(num(-4,88),2),entradas:num(0,8),escaleras:num(3,20),letreros:list(text),muro:text})],
  cabeceras:[parts({filas:num(0,7),visita:yes}),2], paisaje:parts({cerros:[HILL],neblina:yes,casas:num(0,1),arboles:list(some('copa','cipres','palma'))})});
function check(v,rules,at,out){ if(typeof v!=='object'||!v){ out.push(at+' debe ir entre llaves { }'); return; }
  for(const k in rules) if(k[0]==='*'&&v[k.slice(1)]===undefined) out.push('falta '+(at?at+'.':'')+k.slice(1));
  for(const k in v){ const r=rules[k]||rules['*'+k], name=(at?at+'.':'')+k; if(!r){ out.push('no existe el dato '+name); continue; }
    if(r.rules) check(v[k],r.rules,name,out); else if(r[0].rules){ if(!Array.isArray(v[k])||r[1]&&v[k].length!==r[1]) out.push(name+' debe ser una lista'+(r[1]?' de '+r[1]:'')); else v[k].forEach((x,i)=>check(x,r[0].rules,name+'['+i+']',out)); } else if(!r[0](v[k])) out.push(name+' debe ser '+r[1]); } }
function readSheet(file){ let sheet=null; new Function('estadio',fs.readFileSync(file,'utf8'))(s=>{ sheet=s; }); return sheet; }
module.exports={readSheet,problems(sheet,clubs){ const o=[]; check(sheet,SHEET.rules,'',o); if(sheet&&clubs&&sheet.club!=='*'&&!clubs.includes(sheet.club)) o.push('no existe el club '+sheet.club+'; hay '+clubs.join(', '));
  if(!o.length){ sheet.gradas.forEach((g,i)=>{ if(g.hasta-g.desde<4) o.push('gradas['+i+'] debe medir al menos 4 metros'); }); let h=0; for(const g of sheet.gradas) h=Math.max(h,g.pisos.reduce((a,b)=>a+b,0)*4+(g.pisos.length-1)*4+(g.palcos?7.5:0)+(g.techo?19:7.5)); if(h+5.5+(sheet.franja||0)*7>92) o.push('la gradería más alta no cabe en la pantalla: quite filas o pisos'); } return o; }};

if(require.main===module) (async()=>{ const b=await chromium.launch(), errs=[];
 const open=async(w,h,file)=>{ const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true}), p=await c.newPage(); p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>['error','warning'].includes(m.type())&&!/willReadFrequently/.test(m.text())&&errs.push(m.text())); await p.goto(file||FILE); await p.waitForTimeout(400); return p; };
 const p=await open(390,664), tap=async t=>{ await p.locator('button:visible').filter({hasText:t}).first().tap(); await p.waitForTimeout(150); };

 console.log('1. The sheets');
 const clubs=await p.evaluate(()=>TEAMS.map(t=>t.id)), inGame=await p.evaluate(()=>Object.keys(STADIUMS)), seen=[];
 for(const f of fs.readdirSync(DIR).filter(f=>f.endsWith('.js')&&f!=='_ver.js')){ let s=null,o; try{ s=readSheet(path.join(DIR,f)); o=module.exports.problems(s,clubs); }catch(e){ o=[e.message]; } ok(!o.length,f,o.join(' | ')||undefined); if(f[0]!=='_'&&s) seen.push(s.club); }
 ok(seen.slice().sort().join()===inGame.slice().sort().join()&&new Set(seen).size===seen.length,'every sheet is in the game, one for each club',inGame.join(' ')); ok(inGame.includes('*'),'there is a plain ground for the rest');
 const wrong=module.exports.problems({club:'XYZ',gradas:[{desde:0,pisos:'seis',techo:'si'}],color:1},clubs); ok(wrong.length===5,'a badly filled sheet is told what is wrong',wrong.length+' avisos');

 console.log('2. What is built moves with the pitch');
 const pace=await p.evaluate(()=>{ const keep=go; go=()=>{}; scene='T'; const T=id=>TEAMS.find(t=>t.id===id), out={}; W=320; VH=244; H=TOP+VH; cv.width=W*R; cv.height=VH*R; const drawn=drawMatchScene; newMatch(T('CAR'),T('LDA'),false,1,true,0,T('CAR')); players.length=0; M.weather='seca'; paintStadium();
   const strip=(x,cy,v,h)=>{ cam.x=x; cam.y=cy; draw(); const g=cv.getContext('2d').getImageData(0,Math.round((v-cy-TOP)*R),cv.width,Math.round(h*R)).data, n=cv.width, l=new Float32Array(n); for(let i=0;i<g.length;i+=4) l[(i>>2)%n]+=g[i]+g[i+1]*2+g[i+2]; return l; };
   const shift=(a,b,max)=>{ let best=1e18,at=0; for(let d=0;d<=max;d++){ let e=0,n=0; for(let i=0;i<a.length-max;i+=1){ const q=b[i]-a[i+d]; e+=q*q; n++; } if(e/n<best){ best=e/n; at=d; } } return at; };
   const far=PITCH.x0-18; for(const [name,cy,v,h,k] of [['stand',-40,8,10,kx(far)],['roof and its sign',-40,-15,5,kx(far)],['wall',-40,26,3,kx(far)],['far hoardings',-40,38,6,kx(far)],['grass by the far line',-40,46,2,kx(PITCH.x0-10)],['near hoardings',150,SY(PITCH.x1+34)+cam.y+2,4,kx(PITCH.x1+34)]]){ const x0=LEN/2-60, step=40, a=strip(x0,cy,v,h), b=strip(x0+step,cy,v,h); out[name]=[shift(a,b,200)/R/step,k]; }
   go=keep; return out; });
 for(const n in pace) ok(Math.abs(pace[n][0]-pace[n][1])<0.01,n,pace[n].map(v=>v.toFixed(3)).join(' and the pitch ')); await p.reload(); await p.waitForTimeout(400);

 console.log('3. Who plays at home');
 const league=await p.evaluate(()=>{ const n={}; for(const t of TEAMS) n[t.id]=0; roundRobin(TEAMS.slice()).forEach(r=>r.forEach(([a])=>n[a.id]++)); return n; });
 ok(Object.values(league).every(v=>v===4||v===5),'in the league every club has four or five home games',Object.entries(league).map(e=>e.join(' ')).join(', '));
 const hosts=await p.evaluate(()=>{ const o={bad:[]}, keep=go; go=()=>{}; mode='liga'; for(const u of TEAMS){ userTeam=u; newLiga(); for(liga.round=0;liga.round<9;liga.round++){ const f=userFixture(); startMatch(); if(M.host!==f[0]||M.ground!==groundOf(f[0])||M.home.team!==u||M.away.team!==(f[0]===u?f[1]:f[0])) o.bad.push(u.id+liga.round); } }
   mode='copa'; userTeam=TEAMS[3]; newCup(); o.cup=[]; for(const [st,i] of [['grupo',0],['grupo',1],['grupo',2],['grupo',3],['semi',4],['final',4]]){ tour.stage=st; tour.idx=i; startMatch(); o.cup.push(M.host===userTeam?'casa':'visita'); }
   mode='amistoso'; oppTeam=TEAMS[0]; startMatch(); o.friendly=M.host===userTeam; tour=null; liga=null; go=keep; return o; });
 ok(!hosts.bad.length,'every league match is on the ground of the first of the two'); ok(hosts.cup.join()==='casa,visita,casa,visita,visita,casa','the cup goes by turns and the final is at home',hosts.cup.join(', ')); ok(hosts.friendly,'a friendly is at home');
 const strip=await p.evaluate(()=>{ const o=[], s=scene; scene='T'; for(const h of TEAMS) for(const g of TEAMS){ if(h===g) continue; newMatch(g,h,false,1,true,0,h); if(M.away.kit.shirt!==h.kit.shirt) o.push(h.id); if(kitClash(M.home.kit.shirt,M.away.kit.shirt)) o.push(h.id+'='+g.id); } scene=s; return o; });
 ok(!strip.length,'the club at home always wears its first colours, and the visitor changes if they look alike',strip.join()||undefined);

 console.log('4. The opening shot');
 await p.reload(); await p.waitForTimeout(400); await p.evaluate(()=>{ window.stadium=STADIUMS.CAR.nombre; seen=true; }); await tap('Partido amistoso'); await tap('Cartago'); await tap('Alajuela'); ok((await p.locator('#menu').innerText()).includes('En casa: '+await p.evaluate(()=>stadium)),'the card says where the match is played'); await tap(/^\s*Jugar/);
 ok(await p.evaluate(()=>M.phase)==='sede'&&(await p.locator('#toast').innerText()).includes(await p.evaluate(()=>stadium)),'it starts with a look at the ground and its name'); const t0=Date.now(); await p.waitForFunction(()=>M.phase==='kickoff',null,{timeout:9000}); ok(true,'it ends by itself',((Date.now()-t0)/1000).toFixed(1)+' s'); await p.waitForFunction(()=>M.phase==='play',null,{timeout:5000}); ok(Math.abs(await p.evaluate(()=>cam.y-camClampY(ball.x)))<25,'and the camera is on the ball when play starts');
 await p.evaluate(()=>{ mode='amistoso'; startMatch(); }); await p.waitForTimeout(500); const r=await p.locator('#cv').boundingBox(); await p.touchscreen.tap(r.x+r.width*0.5,r.y+r.height*0.4); await p.waitForTimeout(80); ok(await p.evaluate(()=>M.phase)==='kickoff','one touch goes straight to the match');
 await p.evaluate(()=>{ startMatch(); }); await p.waitForTimeout(300); await p.evaluate(()=>pause()); await p.locator('text=Seguir jugando').tap(); await p.waitForTimeout(200); ok(await p.evaluate(()=>scene==='MATCH'&&M.phase==='sede'),'it can be paused');
 const plain=clubs.find(c=>!inGame.includes(c)); if(plain) ok(await p.evaluate(c=>{ userTeam=TEAMS.find(t=>t.id===c); oppTeam=TEAMS.find(t=>t.id!==c); startMatch(); return M.phase; },plain)==='kickoff','a club without a sheet starts straight away',plain);

 console.log('5. Every ground, from every place the camera can go');
 const holes=(q)=>q.evaluate(()=>{ const out=[]; go=()=>{}; scene='T'; const test=mk(W,VH), g=test.getContext('2d',{willReadFrequently:true}); for(const id of Object.keys(STADIUMS)){ const t=TEAMS.find(x=>x.id===id)||TEAMS.find(x=>!STADIUMS[x.id]); if(!t) continue; for(const wet of [0,1]){ newMatch(t,TEAMS.find(x=>x!==t),false,1,false,0,t); M.weather=wet?'lluvia':'seca'; paintStadium();
     for(const cx of [camClamp(-1e6),LEN/2,camClamp(1e6)]) for(const cyy of [-SHOT,-RISE,0,25,camClampY(1e6)]){ cam.x=cx; cam.y=cyy; ctx.setTransform(1,0,0,1,0,0); ctx.clearRect(0,0,cv.width,cv.height); draw(); g.clearRect(0,0,W,VH); g.drawImage(cv,0,0,W,VH); const d=g.getImageData(0,0,Math.floor(W),Math.floor(VH)).data; let n=0; for(let i=3;i<d.length;i+=4) if(d[i]<255) n++; if(n) out.push(id+(wet?' wet':'')+' '+Math.round(cx)+','+cyy+': '+n); } } } return out; });
 for(const [w,h] of [[390,664],[430,932],[750,342],[1280,720]]){ const q=await open(w,h); await q.evaluate(()=>{ seen=true; mode='amistoso'; userTeam=TEAMS[3]; oppTeam=TEAMS[0]; startMatch(); }); await q.waitForTimeout(150); const o=await holes(q); ok(!o.length,w+'x'+h+' without a hole',o.slice(0,3).join(' | ')||undefined); await q.context().close(); }

 console.log('6. Adding a stadium is adding one file');
 { const { execFileSync }=require('child_process'), os=require('os'), tmp=fs.mkdtempSync(path.join(os.tmpdir(),'sc-')); for(const d of ['src','estadios']) fs.cpSync(path.resolve(__dirname,'..',d),path.join(tmp,d),{recursive:true}); const club=plain||clubs[0];
   for(const f of fs.readdirSync(path.join(tmp,'estadios'))) if(f[0]!=='_'&&f.endsWith('.js')&&readSheet(path.join(tmp,'estadios',f)).club===club) fs.rmSync(path.join(tmp,'estadios',f));
   fs.writeFileSync(path.join(tmp,'estadios','nuevo.js'),fs.readFileSync(path.join(DIR,'_plantilla.js'),'utf8').replace(/club: '[A-Z]+'/,"club: '"+club+"'")); execFileSync('python3',[path.join(tmp,'src','build.py')]);
   const q=await open(390,664,'file://'+path.join(tmp,'index.html')); await q.evaluate(c=>{ seen=true; mode='amistoso'; userTeam=TEAMS.find(t=>t.id===c); oppTeam=TEAMS.find(t=>t.id!==c); startMatch(); },club); await q.waitForTimeout(200); const name=readSheet(path.join(DIR,'_plantilla.js')).nombre;
   ok(await q.evaluate(()=>M.phase==='sede'&&M.ground.nombre)===name&&!(await holes(q)).length,'the template, given to '+club+', is played without touching anything else'); await q.context().close(); fs.rmSync(tmp,{recursive:true}); }
 console.log('\nscript errors:',errs.length?[...new Set(errs)]:'none','| failed checks:',bad); await b.close(); process.exit(bad||errs.length?1:0);
})().catch(e=>{ console.log('STOPPED:',e.message.split('\n').slice(0,6).join('\n')); process.exit(2); });
