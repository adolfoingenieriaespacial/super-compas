/* Vista previa: node datos/estadios/_ver.js PUN   (el código del club; '*' es la cancha genérica, y '*costa', una de las de las selecciones; sin código, todas)
   Arma el juego, revisa las fichas y deja una imagen por estadio, e_PUN.png, en la carpeta del juego.
   Son cuatro vistas: la toma inicial, la esquina izquierda, la derecha y el estadio con lluvia. Necesita Playwright. */
const fs=require('fs'), path=require('path'), { spawnSync }=require('child_process'), { chromium }=require('playwright');
const root=path.resolve(__dirname,'../..'), only=process.argv[2];
(async()=>{
  if(spawnSync('python3',[path.join(root,'src','build.py')],{stdio:'inherit'}).status) process.exit(1);          // revisa las fichas y arma el juego
  const clubs=Object.keys(require('../_revisa.js').review(root).SHEETS.estadios).filter(c=>!only||c===only); if(!clubs.length){ console.log('No hay ninguna ficha con el club '+only+' en datos/estadios/.'); process.exit(1); }
  const b=await chromium.launch(), p=await b.newPage({viewport:{width:750,height:342}}); p.on('pageerror',e=>console.log('Error en el juego:',e.message)); await p.goto('file://'+path.join(root,'index.html')); await p.waitForTimeout(500);
  for(const club of clubs){
    const r=await p.evaluate(club=>{ const t=club==='*'?TEAMS[0]:ALL.find(x=>x.id===club||'*'+x.land===club);
      go=()=>{}; scene='FOTO'; VIEW=[320,208]; zoom(1); cv.width=W*R; cv.height=VH*R; const o=document.createElement('canvas'); o.width=1288; o.height=840; const g=o.getContext('2d'), drawn=drawRadar; drawRadar=()=>{};
      [[0,0,0],[-1,1,0],[1,1,0],[0,0,1]].forEach(([x,near,wet],i)=>{ newMatch(t,TEAMS.find(u=>u!==t),false,1,true,0,t); M.ground=STADIUMS[club]; M.weather=wet?'lluvia':M.ground.cesped==='sintetico'?'sintética':'seca'; paintStadium(); if(near) pointAt({x:PITCH.x0+60,y:x<0?PITCH.y1:PITCH.y0}); else { M.phase='sede'; M.pt=LOOK*0.45; openingShot(); } draw(); g.drawImage(cv,(i%2)*648,(i>>1)*424,640,416); });
      drawRadar=drawn; return o.toDataURL('image/png'); },club);
    const out='e_'+(club==='*'?'generico':club.replace('*',''))+'.png'; fs.writeFileSync(path.join(root,out),Buffer.from(r.split(',')[1],'base64')); console.log(club+' -> '+out);
  }
  await b.close();
})();
