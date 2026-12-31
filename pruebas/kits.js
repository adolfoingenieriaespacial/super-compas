// can everybody be told apart? Every pair of teams, clubs and countries, on both grounds: shirts, keepers, numbers and the dots on the little map. node kits.js
const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch(), p=await b.newPage({viewport:{width:390,height:664}}); await p.goto('file://'+require('path').resolve(process.env.JUEGO||__dirname+'/../index.html')); await p.waitForTimeout(300);
 const r=await p.evaluate(()=>{ go=()=>{}; paintStadium=()=>{}; scene='T'; const o={all:ALL.length*(ALL.length-1)*2,pairs:0,shirts:[],keepers:[],numbers:[],map:[],closest:{shirts:999,map:999}};
   const rgb=v=>v[0]==='#'?hex2rgb(v):v.match(/\d+/g).slice(0,3).map(Number), far=(a,b)=>{ const x=rgb(a), y=rgb(b); return Math.round(Math.hypot(x[0]-y[0],x[1]-y[1],x[2]-y[2])); };
   const dots=()=>{ const seen=[]; ctx.fillRect=(x,y,w)=>{ if(Math.abs(w-2.3)<0.01) seen.push(ctx.fillStyle); }; drawRadar(); delete ctx.fillRect; return [seen[1],seen[12]]; };      // eleven of the visitors, then eleven at home
   for(const a of ALL) for(const c of ALL) for(const host of [a,c]){ if(a===c) continue; newMatch(a,c,false,3,false,0,host); o.pairs++; const h=M.home.kit.shirt, w=M.away.kit.shirt, id=a.id+'-'+c.id, d=far(h,w), m=far(...dots());
     o.closest.shirts=Math.min(o.closest.shirts,d); o.closest.map=Math.min(o.closest.map,m); if(d<118) o.shirts.push(id); if(m<85) o.map.push(id+' '+m);
     for(const s of [M.home,M.away]){ if(far(s.gkPal.base,h)<118||far(s.gkPal.base,w)<118) o.keepers.push(id+':'+s.team.id); if(s.team.flag&&far(s.kit.num,s.kit.shirt)<110) o.numbers.push(id+':'+s.team.id); } } return o; });
 console.log(JSON.stringify(r)); const ok=r.pairs===r.all&&!r.shirts.length&&!r.keepers.length&&!r.numbers.length&&!r.map.length; console.log(ok?'ok: everybody can be told apart':'FAIL'); await b.close(); if(!ok) process.exitCode=1; })();
