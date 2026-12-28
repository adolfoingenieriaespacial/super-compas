/* The game installed on a phone: that it can be installed, and that it always opens the version that is online. */
const { chromium } = require('playwright'), http=require('http'), fs=require('fs'), path=require('path'), crypto=require('crypto');
const ROOT=path.dirname(path.resolve(process.env.JUEGO||__dirname+'/../index.html')), HERE=fs.readFileSync(ROOT+'/index.html','utf8'), NOW=HERE.match(/const VERSION='(.+?)'/)[1], TYPES={html:'text/html; charset=utf-8',png:'image/png',webmanifest:'application/manifest+json'};
let bad=0; const ok=(c,t,x)=>{ if(!c) bad++; console.log((c?'  ok   ':'  FAIL ')+t+(x!==undefined?'  ['+x+']':'')); };
const part=async(name,f)=>{ console.log(name); try{ await f(); }catch(e){ ok(false,'it runs',String(e.message).split('\n')[0]); } };

// answers like GitHub: whoever has a copy may use it for ten minutes without asking
let online=NOW, stuck=false, asked=0;
const page=v=>HERE.replace(/const VERSION='.+?'/,`const VERSION='${v}'`);
const server=http.createServer((q,a)=>{ const f=q.url.replace(/^\/mejenga\//,'').split('?')[0]||'index.html', file=path.join(ROOT,f);
  if(!q.url.startsWith('/mejenga/')||!fs.existsSync(file)){ a.writeHead(404); return a.end(); }
  if(f==='index.html') asked++;
  const doc=stuck&&q.headers['sec-fetch-dest']==='document', body=f==='index.html'?Buffer.from(page(doc?NOW:online)):fs.readFileSync(file), tag='"'+crypto.createHash('md5').update(body).digest('hex')+'"';
  const h={'content-type':TYPES[f.split('.').pop()]||'text/plain','cache-control':'max-age=600',etag:tag}; if(q.headers['if-none-match']===tag){ a.writeHead(304,h); return a.end(); } a.writeHead(200,h); a.end(body); });

(async()=>{ await new Promise(r=>server.listen(0,'127.0.0.1',r)); const URL='http://127.0.0.1:'+server.address().port+'/mejenga/', b=await chromium.launch(), errs=[];
 const phone=async()=>{ const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true}), p=await c.newPage(); p.on('pageerror',e=>errs.push(e.message)); await p.goto(URL); await p.waitForFunction(()=>scene==='TITLE'); return p; };
 const version=p=>p.evaluate(()=>VERSION), wait=ms=>new Promise(r=>setTimeout(r,ms));
 // the phone goes to another app and comes back
 const away=p=>p.evaluate(()=>{ Object.defineProperty(document,'hidden',{get:()=>true,configurable:true}); document.dispatchEvent(new Event('visibilitychange')); });
 const back=async p=>{ await p.evaluate(()=>{ Object.defineProperty(document,'hidden',{get:()=>false,configurable:true}); document.dispatchEvent(new Event('visibilitychange')); }); await wait(900); await p.waitForFunction(()=>typeof scene==='string'&&!!M); };

 await part('1. It can be installed',async()=>{ const p=await phone(), s=await p.context().newCDPSession(p);
  const m=await s.send('Page.getAppManifest'), j=JSON.parse(m.data); ok(!m.errors.length&&j.display==='standalone','the phone understands the sheet',j.short_name+', '+j.display);
  const e=(await s.send('Page.getInstallabilityErrors')).installabilityErrors.map(x=>x.errorId).filter(x=>x!=='in-incognito'); ok(!e.length,'and nothing is missing to install it',e.join()||'nothing');
  const at=(f,d)=>{ const x=fs.readFileSync(path.join(ROOT,f)); return x.toString('latin1',1,4)==='PNG'&&x.readUInt32BE(16)===d&&x.readUInt32BE(20)===d; };
  ok(j.icons.every(i=>at(i.src,+i.sizes.split('x')[0]))&&at(await p.evaluate(()=>document.querySelector('[rel=apple-touch-icon]').getAttribute('href')),180),'the icons are there, in the sizes it says',j.icons.map(i=>i.sizes+(i.purpose?' '+i.purpose:'')).join(', ')+', 180 for the iPhone');
  await p.context().close(); });

 await part('2. It opens the version that is online',async()=>{ online=NOW; let p=await phone();
  asked=0; await p.evaluate(()=>{ window.same=1; }); await away(p); await back(p); ok(await p.evaluate(()=>window.same===1)&&asked===1,'nothing new: it stays as it was, and asks only once');
  await p.evaluate(()=>{ mode='copa'; DO.team('PUN'); }); online='90'; await away(p); await back(p); ok(await version(p)==='90','left open in the background: the new one comes in on coming back',NOW+' to '+await version(p));
  ok(await p.evaluate(()=>scene==='TITLE'&&tour&&tour.user.id==='PUN'&&/Seguir la copa/.test(menu.innerText)),'and the cup goes on where it was');
  await p.goto('about:blank'); online='91'; await p.goto(URL); await wait(900); ok(await version(p)==='91','closed and opened with a copy a minute old: also the new one',await version(p)); await p.context().close(); });

 await part('3. Without getting in the way',async()=>{ online=NOW; let p=await phone();
  await p.evaluate(()=>{ seen=true; mode='amistoso'; userTeam=TEAMS[0]; oppTeam=TEAMS[1]; startMatch(); M.score=[2,1]; }); online='92'; await away(p); await back(p);
  ok(await p.evaluate(()=>scene==='PAUSE'&&M.score.join()==='2,1')&&await version(p)===NOW,'with a match under way it stays, and the match goes on');
  await p.evaluate(()=>DO.quit()); await away(p); await back(p); ok(await version(p)==='92','once the match is over, the next time it does change');
  await p.context().setOffline(true); await away(p); await back(p); ok(await p.evaluate(()=>scene==='TITLE')&&await version(p)==='92','without internet, an open game goes on as it was'); await p.context().close();
  online=NOW; p=await phone(); online='93'; stuck=true; asked=0; await away(p); await back(p); await wait(1500); ok(asked<=4&&await version(p)===NOW,'a server that says one thing and gives another does not make it start over and over',asked+' requests'); stuck=false; await p.context().close(); });

 console.log('\nscript errors: '+([...new Set(errs)].join(' | ')||'none')+' | failed checks: '+bad); await b.close(); server.close(); process.exit(bad||errs.length?1:0); })();
