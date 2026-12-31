/* Vista previa: node estadios/_ver.js PUN   (el código del club; '*' es la cancha genérica, y '*costa', una de las de las selecciones; sin código, todas)
   Arma el juego, revisa las fichas y deja una imagen por estadio, e_PUN.png, en la carpeta del juego.
   Son cuatro vistas: la toma inicial, la esquina izquierda, la derecha y el estadio con lluvia. Necesita Playwright. */
const fs=require('fs'), path=require('path'), { execFileSync }=require('child_process'), { chromium }=require('playwright');
const { readSheet, problems }=require('../pruebas/estadios.js'), root=path.resolve(__dirname,'..'), only=process.argv[2];
(async()=>{
  const sheets=fs.readdirSync(__dirname).filter(f=>f.endsWith('.js')&&f[0]!=='_').map(f=>{ try{ return {f,s:readSheet(path.join(__dirname,f))}; }catch(e){ return {f,error:e.message}; } }).filter(x=>x.error||!only||x.s&&x.s.club===only);
  if(!sheets.length){ console.log('No hay ninguna ficha con el club '+only+' en estadios/.'); process.exit(1); }
  let bad=false; for(const x of sheets){ const o=x.error?[x.error]:problems(x.s); if(o.length){ bad=true; console.log(x.f+':'); o.forEach(m=>console.log('  - '+m)); } } if(bad) process.exit(1);
  execFileSync('python3',[path.join(root,'src','build.py')],{stdio:'inherit'});
  const b=await chromium.launch(), p=await b.newPage({viewport:{width:750,height:342}}); p.on('pageerror',e=>console.log('Error en el juego:',e.message)); await p.goto('file://'+path.join(root,'index.html')); await p.waitForTimeout(500);
  for(const {f,s} of sheets){
    const r=await p.evaluate(club=>{ const t=club==='*'?TEAMS[0]:ALL.find(x=>x.id===club||'*'+x.land===club); if(!t) return null;
      go=()=>{}; scene='FOTO'; VIEW=[320,208]; zoom(1); cv.width=W*R; cv.height=VH*R; const o=document.createElement('canvas'); o.width=1288; o.height=840; const g=o.getContext('2d'), drawn=drawRadar; drawRadar=()=>{};
      [[0,0,0],[-1,1,0],[1,1,0],[0,0,1]].forEach(([x,near,wet],i)=>{ newMatch(t,TEAMS.find(u=>u!==t),false,1,true,0,t); M.ground=STADIUMS[club]; M.weather=wet?'lluvia':M.ground.cesped==='sintetico'?'sintética':'seca'; paintStadium(); if(near) pointAt({x:PITCH.x0+60,y:x<0?PITCH.y1:PITCH.y0}); else { M.phase='sede'; M.pt=LOOK*0.45; openingShot(); } draw(); g.drawImage(cv,(i%2)*648,(i>>1)*424,640,416); });
      drawRadar=drawn; return o.toDataURL('image/png'); },s.club);
    if(!r){ console.log(f+': no existe el club '+s.club+' en src/teams.js'); continue; }
    const out='e_'+(s.club==='*'?'generico':s.club.replace('*',''))+'.png'; fs.writeFileSync(path.join(root,out),Buffer.from(r.split(',')[1],'base64')); console.log(f+' -> '+out);
  }
  await b.close();
})();
