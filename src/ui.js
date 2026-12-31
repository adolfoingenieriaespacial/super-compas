/* ---------- 16. SCREENS ----------
   Menus are ordinary buttons on the page, not drawings: big, readable and tappable. */
const app=$('app'), view=$('view'), menu=$('menu'), toast=$('toast'), ctl=$('ctl'), wheel=$('wheel'), knob=$('knob'), bA=$('bA'), bB=$('bB'), bC=$('bC'), dirEl=$('dir');
let scene='TITLE', picking=0, zone=0, page=-1, seen=false, result=null, afterHelp='title', clock=0;
let touchUI=matchMedia('(pointer:coarse)').matches;

$('rueda').innerHTML=(()=>{               // the painted oxcart wheel: logo, steering wheel and trophy
  let s='<circle r="99" fill="#0b1f55"/><circle r="93" fill="#e8542a"/>';
  for(let i=0;i<12;i++) s+='<g transform="rotate('+i*30+')"><path d="M0-90 14-70 0-52-14-70z" fill="'+(i%2?'#ffc72c':'#fff')+'"/><path d="M0-56C13-42 10-26 0-16-10-26-13-42 0-56z" fill="'+(i%2?'#8fd3ff':'#ffc72c')+'"/><circle cx="21" cy="-77" r="5.5" fill="#0b1f55"/></g>';
  return s+'<circle r="21" fill="#0b1f55"/><circle r="15" fill="#fff"/><circle r="8" fill="#c8202f"/>';
})();
const wheelSVG='<svg viewBox="-100 -100 200 200" aria-hidden="true"><use href="#rueda"/></svg>';

function crest(t,s){                                     // of a national team, its flag
  if(t.flag) return `<span class="crest flag" style="--s:${s}px" aria-hidden="true"><svg viewBox="0 0 30 20">${flagOf(t)}</svg></span>`;
  const a=t.kit.shirt, b=t.kit.alt, bg={
    stripes:`repeating-linear-gradient(90deg,${a} 0 16.6%,${b} 16.6% 33.3%)`, hoops:`repeating-linear-gradient(${a} 0 20%,${b} 20% 40%)`,
    halves:`linear-gradient(90deg,${a} 50%,${b} 50%)`, sash:`linear-gradient(135deg,${a} 38%,${b} 38% 60%,${a} 60%)`, solid:a }[t.crest||t.kit.pattern];
  return `<span class="crest" style="--s:${s}px;background:${bg}" aria-hidden="true"><b>${t.code}</b></span>`;
}
const btn=(act,label,cls,small,arg)=>`<button type="button" class="btn ${cls||''}" data-do="${act}"${arg?` data-arg="${arg}"`:''}><b>${label}</b>${small?`<small>${small}</small>`:''}</button>`;
const cupGame=()=> tour.stage==='grupo'?tour.idx+1:tour.group.length+(tour.stage==='semi'?1:2);
const cupRound=()=> tour.stage==='grupo'?'Grupo':tour.stage==='semi'?'Semifinal':'Final';
const ligaRound=()=> liga.stage==='regular'?'Jornada '+(liga.round+1)+' de '+liga.rounds.length:liga.stage==='semi'?'Semifinal':'Final';
function ligaRival(){ const f=userFixture(); return f[0]===userTeam?f[1]:f[0]; }
/* The board: the pitch as it is seen in a match. eleven: a team on it, by the way it lines up; at: where each one goes, r: how big, men: their names */
const board=(w,h,inside)=>`<svg class="board" viewBox="0 0 ${w} ${h}" aria-hidden="true"><path d="M${w/2} 0V${h}M0 ${h*0.2}h${w*0.14}v${h*0.6}H0M${w} ${h*0.2}h${-w*0.14}v${h*0.6}h${w*0.14}M${w/2-h*0.17} ${h/2}a${h*0.17} ${h*0.17} 0 1 0 ${h*0.34} 0a${h*0.17} ${h*0.17} 0 1 0 ${-h*0.34} 0"/>${inside}</svg>`;
const squeezed=s=>{ ctx.save(); ctx.font='700 14px Compas,sans-serif'; const w=ctx.measureText(s).width; ctx.restore(); return w>60?' textLength="60" lengthAdjust="spacingAndGlyphs"':''; };          // a name that is too wide
const eleven=(form,r,at,cls,men)=>{ const l=[[0.5,0,1],...FORMS[form]].map(([x,y,n])=>[...at(x,y).map(v=>+v.toFixed(1)),n]);
  return `<g class="${cls||'own'}">${l.map(([x,y,n])=>`<circle cx="${x}" cy="${y}" r="${r}"/>${r>6?`<text x="${x}" y="${y}">${n}</text>`:''}`).join('')}${men?l.map(([x,y,n])=>`<text class="n" x="${x}" y="${n===1?y-r-7:y+r+8}"${squeezed(men[n-1])}>${men[n-1]}</text>`).join(''):''}</g>`; };          // the names over everybody
const manner=t=>`<p class="manner"><b>${t.short}:</b> ${t.how.replace(/\{(\d+)\}/g,(m,n)=>t.men[n-1])}</p>`;          // how the rival plays
const lines=(a,b,pic)=>`<button type="button" class="lines" data-do="form" aria-label="Tu formación: ${a.line}. Cambiarla"><span><b>${a.line}</b> <u>Cambiar</u></span><b>${b.form}</b>${pic||''}</button>`;          // how both line up, and yours can be changed
function versus(a,b,rest){                               // rest: what goes under it, or beside it where there is room
  const row=(n,k)=>`<li><i style="--v:${a[k]*20}%"></i><i class="r" style="--v:${b[k]*20}%"></i><span>${n}</span></li>`;
  const [l,r]=[a,b].map(t=>[[9,'star'],...Object.entries(t.gifts)].map(([n,k])=>`<li>${badge(k)}<b>${t.men[n-1]}</b> ${CAN[k]}</li>`));
  return `<div class="pre"><div><div class="versus"><p>${crest(a,74)}<b>${a.short}</b></p><em>contra</em><p>${crest(b,74)}<b>${b.short}</b></p></div>
    ${lines(a,b,board(360,104,eleven(a.line,8.5,(x,y)=>[13+y*190,x*104])+eleven(b.form,8.5,(x,y)=>[347-y*190,104-x*104],'foe')))}${manner(b)}</div>
    <div><ul class="men">${l.map((m,i)=>m+r[i]).join('')}</ul><ul class="bars">${row('Ataque','atk')}${row('Defensa','def')}${row('Velocidad','spd')}${row('Técnica','tec')}</ul>${rest}</div></div>`;
}
const venue=()=>{ const h=hostTeam(), w=mode==='mundial'&&worldGround(); return w&&w!==h?`<p class="lead">Se juega en ${[...new Set([w.city,w.short])].join(', ')}</p>`:h.ground?`<p class="lead">${h===userTeam?'En casa':'De visita'}: ${h.ground}</p>`:''; };
const seg=(name,label,list,cur,cls)=>`<fieldset class="${cls||''}"><legend>${label}</legend>${list.map(([v,t])=>`<button type="button" data-do="opt" data-arg="${name}:${v}" aria-pressed="${String(v)===String(cur)}">${t}</button>`).join('')}</fieldset>`;
const levels=()=>seg('diff','Dificultad',LADDER,diff,'lvl');
const tabs=(act,list,cur,cls)=>`<div class="tabs ${cls||''}">${list.map(([v,t])=>`<button type="button" data-do="${act}" data-arg="${v}" aria-pressed="${v===cur}">${t}</button>`).join('')}</div>`;
/* The teams to choose from: one of SETS, zone, a league or a zone of the World Cup. from, to: which of them there is a button for; one on its own needs none. What a club has under its name is where it is from; a national team, how good it is */
const CLUBS=LEAGUES.length, isClubs=()=>zone<CLUBS;
const zones=(from,to)=>CLUBS>1&&from<CLUBS&&to>CLUBS?zones(from,CLUBS)+zones(CLUBS,to):to-from<2?'':tabs('zone',SETS.slice(from,to).map((s,i)=>[from+i,CLUBS===1&&from+i===0?'Clubes':s.name]),zone,from===0&&CLUBS===1?'first':''), grid=(act,off)=>`<div class="teams">${SETS[zone].teams.map(t=>
  `<button type="button" data-do="${act}" data-arg="${t.id}"${t===off?' disabled':''}>${crest(t,40)}<span><b>${t.short}</b>${t.flag?`<i class="can" style="--v:${Math.round((t.atk+t.def+t.spd+t.tec-6)*7)}%"></i>`:`<small>${t.city}</small>`}</span></button>`).join('')}</div>`;
const table=(rows,cut)=>`<table><thead><tr><th></th><th>Equipo</th><th>PJ</th><th>DG</th><th>Pts</th></tr></thead><tbody>${rows.map((r,i)=>{ const d=r.gf-r.gc;
  return `<tr class="${r.t===userTeam?'me':''}${i===cut-1?' cut':''}"><td>${i+1}</td><td>${r.t.flag?crest(r.t,21):`<span style="background:${r.t.kit.shirt}"></span>`}${r.t.short}</td><td>${+r.pj}</td><td>${d>0?'+':''}${+d}</td><td>${+r.pts}</td></tr>`; }).join('')}</tbody></table>`;          // cut: how many go on
const pairing=t=>{ const w=t.n&&beat(t), one=(x,l)=>`<span class="${w&&w!==x?'gone':''}">${l?x.short:''}${crest(x,26)}${l?'':x.short}</span>`; return `<li class="${t.a===userTeam||t.b===userTeam?'me':''}">${one(t.a,1)}<b>${t.n?t.n.join(' – '):'contra'}</b>${one(t.b)}${t.p?`<small>${t.p.join(' a ')} en penales</small>`:''}</li>`; };          // a knock-out match, played or not
const low=s=>s[0].toLowerCase()+s.slice(1), whole=t=>t.short.replace(/ /g,'\u00a0');          // whole: a name that is not cut in two lines
const badge=k=>`<i class="s"><svg viewBox="-12 -12 24 24" aria-hidden="true"><path d="${MARKS[k]}"/></svg></i>`, CAN={star:'goleador', fast:'veloz', bend:'comba', reach:'barrida', fly:'vuela'};          // and in a word, what each mark says of a man
/* The keys, as they are written on the keyboard of whoever plays */
let asking='', wrong=false, afterKeys='OPTS';           // which thing is waiting for its key; whether the last one pressed was no good; where the screen was opened
const cap=k=>binds[k][1].replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`), arrows=()=>Object.keys(WAYS).every(k=>binds[k][0]===USUAL[k][0]), sides=()=>arrows()?'las flechas':cap('left')+' y '+cap('right');
function labels(){ for(const [el,k] of [[bA,'A'],[bB,'B'],[bC,'C']]) el.firstChild.textContent=binds[k][1]; }
function answer(code,key){                               // the key pressed while one is being asked for
  wrong=code!=='Escape'&&!usable(code);
  if(!wrong){ if(code!=='Escape'){ rebind(asking,code,written(code,key)); labels(); save(); } asking=''; }
  again();
}
function again(){ const y=menu.scrollTop, at=document.activeElement, arg=menu.contains(at)&&at.dataset.arg; go(scene); menu.scrollTop=y; if(arg){ const b=menu.querySelector(`[data-arg="${arg}"]`); if(b) b.focus({preventScroll:true}); } }          // draws the screen again without losing the place
const VIEWS={
  TITLE(){
    const all=f=>[...new Set(LEAGUES.map(f))], [n,m]=all(cupLong), [d,e]=all(l=>days(l.teams.length));          // the same number for every league, if it is
    const c=tour?`Seguís con ${tour.user.short}, partido ${cupGame()} de ${tour.group.length+2}`:m?'Ganá todos los partidos y sos campeón':`Ganá ${n} partidos y sos campeón`;
    const l=liga&&liga.stage!=='out'&&liga.stage!=='done'?`Seguís con ${liga.user.short}, ${ligaRound().toLowerCase()}`:'Todos contra todos'+(e?'':`, ${d} jornadas`);
    return `<div class="hero"><h1 class="logo" aria-label="${JUEGO}"><img src="data:image/png;base64,@JUGADOR@" alt="">${JUEGO.replace(/^(\S+) (\S+) (\S+)$/,(m,a,b,c)=>`<small>${a}</small>${b.replace('o',wheelSVG)}<i>${c}</i>`)}</h1></div>
      <div class="panel">${btn('play',tour?'Seguir la copa':'Jugar la copa','main',c,'copa')}${btn('play',CLUBS>1&&!liga?'Torneo de liga':leagueOf(liga?liga.user:TEAMS[0]).cup,'',l,'liga')}${btn('play','Mundial','',world&&world.alive&&!world.champion?`Seguís con ${world.user.short}, ${low(worldRound())}`:`${NATIONS.length} selecciones y clasificatoria`,'mundial')}${btn('rescues','Partidos por rescatar','',rescued.length?`Llevás ${rescued.length} de ${RESCUES.length}`:'Un minuto para darles vuelta')}${btn('play','Partido amistoso','','Vos elegís los dos equipos','amistoso')}
      <p class="pair">${btn('help','Cómo jugar','low')}${btn('opts','Opciones','low')}</p>
      <p class="fine">${AVISO} Versión ${VERSION}.</p></div>`;
  },
  PICK(){
    return `<h2>${picking?'Elegí el rival':isClubs()?'Elegí tu equipo':'Elegí tu selección'}</h2>${mode==='mundial'?seg('direct','Empezar en',[[0,'La clasificatoria'],[1,'El Mundial']],direct):''}
      ${zones(mode==='mundial'?CLUBS:0,mode==='mundial'||mode==='amistoso'?SETS.length:CLUBS)}${grid('team',picking&&userTeam)}${btn('back','Volver','low back')}`;
  },
  VS(){ return `<h2>Partido amistoso</h2>${versus(userTeam,oppTeam,venue()+levels()+seg('tie','Si empatan',[[1,'Tiempo extra y penales'],[0,'Queda empate']],tie,'lvl two'))}${btn('kickoff','Jugar','main')}${btn('back','Volver','low back')}`; },
  CUP(){
    const n=cupGame(), k=tour.group.length, foes=tour.group.concat(tour.semiOpp,tour.finalOpp);
    return `<h2>Copa: partido ${n} de ${k+2}</h2>${versus(userTeam,cupOpponent(),`${venue()}
      <ol class="steps">${foes.map((t,i)=>`<li class="${i+1<n?'won':i+1===n?'now':''}"><b>${i+1<=n||i<k?t.code:'?'}</b><small>${i<k?(i+1<n?'ganado':'grupo'):i===k?'semi':'final'}</small></li>`).join('')}</ol>
      ${levels()}`)}${btn('kickoff','Jugar','main')}<p class="pair">${btn('title','Volver','low back')}${btn('again',n>1?'Empezar otra copa':'Cambiar equipo','low')}</p>`;
  },
  LIGA(){
    const over=liga.stage==='out'||liga.stage==='done';
    const next=over?`<p class="lead">${liga.stage==='done'?`El campeón es ${liga.champion.short}.`:liga.eliminated?`Te eliminó ${liga.eliminated.short}.`:'Quedaste fuera de los cuatro primeros.'}</p>`
      :`<p class="lead">${ligaRound()}: ${whole(userTeam)} contra ${whole(ligaRival())}</p>${venue()}${lines(userTeam,ligaRival())}${manner(ligaRival())}`;
    return `<h2>${leagueOf(userTeam).cup}</h2>${next}${table(tableSorted(),4)}
      <p class="fine">Los cuatro primeros van a semifinales.</p>${over?btn('again','Empezar otro torneo','main'):levels()+btn('kickoff','Jugar','main')}
      <p class="pair">${btn('title','Volver','low back')}${over?'':btn('again','Empezar otro torneo','low')}</p>`;
  },
  WORLD(){
    const w=world, zona=w.stage==='zona', on=w.alive&&!w.champion, foe=on&&worldRival(), lost=w.ties.flat().find(t=>t.n&&[t.a,t.b].includes(w.user)&&beat(t)!==w.user), at=page<0?ownGroup():page;
    const next=on?`<p class="lead">${worldRound()}: ${whole(w.user)} contra ${whole(foe)}</p>${venue()}${lines(w.user,foe)}${manner(foe)}`
      :`<p class="lead">${zona?'Quedaste fuera: solo los cuatro primeros van al Mundial.':w.champion===w.user?`¡${w.user.short} es campeón del mundo!`:`${lost?`Te eliminó ${beat(lost).short} en ${THERE[w.ties.findIndex(l=>l.includes(lost))]}.`:'Quedaste fuera en la fase de grupos.'} El campeón es ${w.champion.short}.`}</p>`;
    return `<h2>${zona?'Clasificatoria':'Mundial en '+w.land}</h2>${next}${w.ties.map((l,i)=>`<h3>${KNOCK[i]}${i===2?'es':''}</h3><ul class="ties">${l.map(pairing).join('')}</ul>`).reverse().join('')}
      <h3>${zona?ZONES[at].name:at===6?'Los terceros':'Grupo '+'ABCDEF'[at]}</h3>${table(at===6?bestThirds(w.groups.map(standing)):standing(w.groups[at]),zona||at===6?4:2)}
      ${zona?tabs('page',ZONES.map((z,i)=>[i,z.name]),at):tabs('page',[...[...'ABCDEF'].map((c,i)=>[i,c]),[6,'Terceros']],at,'six')}
      <p class="fine">${zona?'Los cuatro primeros van al Mundial. Entre mejor quedés, mejor grupo.':'Pasan los dos primeros de cada grupo y los cuatro mejores terceros.'}</p>${on?levels()+btn('kickoff','Jugar','main'):btn('again','Empezar otro','main')}
      <p class="pair">${btn('title','Volver','low back')}${on?btn('again','Empezar otro','low'):''}</p>`;
  },
  RESCUES(){
    const next=nextRescue(), n=rescued.length;
    return `<h2>Partidos por rescatar</h2><p class="lead">${n<RESCUES.length?`Duran un minuto, o poco más, y cada uno es más difícil que el anterior.${n?` Llevás ${n} de ${RESCUES.length}.`:''}`:'¡Los rescataste todos!'}</p>
      <div class="teams">${RESCUES.map((r,i)=>`<button type="button" data-do="rescue" data-arg="${r.id}">${crest(teamBy(r.you),40)}<span><b>${i+1}. ${r.name}</b><small>${teamBy(r.you).short} contra ${teamBy(r.foe).short}. ${plight(r)}</small></span>${isDone(r)?'<i class="ok" role="img" aria-label="Rescatado"></i>':''}</button>`).join('')}</div>
      ${btn('rescue','Jugar el '+(RESCUES.indexOf(next)+1),'main',next.name,next.id)}${btn('title','Volver','low back')}`;
  },
  HELP(){
    const row=(pic,t)=>`<li><span class="pic">${pic}</span><p>${t}</p></li>`, T=touchUI, [A,B,C]=['A','B','C'].map(cap), but=(c,t,k)=>T?`<i class="${c}">${t}</i>`:`<kbd>${k}</kbd>`;
    return `<h2>Cómo jugar</h2><ul class="how">${row(T?`<i class="w">${wheelSVG}</i>`:['left','up','down','right'].map(k=>`<kbd>${cap(k)}</kbd>`).join(''),`<b>${T?'Pulgar izquierdo':arrows()?'Flechas':'Para correr'}:</b> corrés y apuntás los pases y los tiros. El del cartel amarillo sos vos.`)}
      ${row(but('a','Tirar',A),`<b>${T?'Botón amarillo':A}:</b> cerca del marco, tira; si lo sostenés, más fuerte. Lejos, manda un pase largo. Sin la bola, se barre.`)}
      ${row(but('b','Pasar',B),`<b>${T?'Botón celeste':B}:</b> pasa al que marca la flecha; si lo sostenés, se la manda al espacio. Sin la bola, se la quita al rival.`)}
      ${row(but('c','Quiebre',C),`<b>${T?'Botón blanco':C}:</b> con la bola, te quitás al rival: apretalo cuando se pone rojo, antes de que se cierre el aro. Sin la bola, pasás a manejar al del aro celeste.`)}
      ${row(but('c','Sombrero',C),`<b>Amagues:</b> hacia adelante, autopase, para salir corriendo; hacia un lado, quiebre, para el que viene de frente; quieto o hacia atrás, sombrero, para el que se barre.`)}
      ${row('<i class="w"><svg viewBox="-50 -50 100 100" aria-hidden="true"><use href="#bola"/></svg></i>','<b>De primera:</b> apretá antes de que te llegue la bola. <b>Pared:</b> pasá dos veces seguidas, y vuelve al que la dio.')}
      ${row(but('a','Globo',A),`<b>Comba:</b> después de patear, ${T?'mové la rueda':'apretá'} hacia un lado y la bola se dobla. <b>Globo:</b> solo contra el portero, tirá ${T?'con la rueda ':''}hacia atrás.`)}
      ${row(but('a','Volea',A),`<b>En el aire:</b> en un centro, ${T?'el botón amarillo':'el botón '+A} dice cómo va a rematar. ${T?'Rueda':arrows()?'Flecha':'Corriendo'} hacia el marco, palomita; hacia atrás, chilena.`)}
      ${row('<i class="n">9</i><i class="n o">7</i>','<b>Número en el borde:</b> un compañero que no se ve. Celeste, está libre; oscuro, marcado.')}
      ${row(Object.keys(MARKS).map(badge).join(''),'<b>Los que tienen marca:</b> la estrella corre más y tira mejor; el rayo es el más veloz; la curva le pega con más comba; el escudo se barre más lejos; el guante es un portero que vuela.')}
      ${row(but('a','Patear',A),`<b>Penales:</b> entre más sostenés ${T?'el botón':A}, más fuerte. Al atajar, ${T?'la rueda mueve':sides()+' mueven'} al portero: apretá cuando patee.`)}</ul>${T?'':'<p class="fine">Las teclas se cambian en Opciones y en la pausa.</p>'}${btn('helped',afterHelp==='kickoff'?'¡A jugar!':'Entendido','main back')}`;
  },
  OPTS(){
    return `<h2>Opciones</h2>${seg('half','Duración de cada tiempo',PERIODS.map(s=>[s,Math.floor(s/60)+':'+String(s%60).padStart(2,'0')]),halfLen)}
      ${levels()}${seg('mute','Sonido',[[0,'Con sonido'],[1,'Sin sonido']],muted?1:0)}${touchUI?'':btn('keys','Teclas','low',`Tirar: ${cap('A')} · Pasar: ${cap('B')} · Amagar y cambiar: ${cap('C')}`)}${btn('names','Nombres','low','De los equipos, los estadios y los jugadores')}${btn('title','Listo','main back')}`;
  },
  NAMES(){
    const f=(t,k,what)=>`<input data-club="${t.id}" data-k="${k}" value="${t[CALLED[k]]}" maxlength="${LONG[k]}" aria-label="${what} de ${t.city}" autocomplete="off" autocorrect="off" autocapitalize="${k==='siglas'?'characters':'words'}" spellcheck="false" enterkeyhint="done">`;
    return `<h2>Nombres</h2><p class="lead">Tocá un nombre y escribí el que querás. Solo cambia en este aparato.</p>
      ${zones(0,CLUBS)}<ul class="names">${SETS[zone].teams.map(t=>`<li>${crest(t,46)}${f(t,'equipo','Equipo')}${f(t,'siglas','Siglas')}${f(t,'estadio','Estadio')}<button type="button" data-do="men" data-arg="${t.id}">Cambiar los jugadores</button></li>`).join('')}</ul>${btn('squads','Jugadores de las selecciones','low')}${btn('given','Volver a los originales','low')}${btn('opts','Listo','main back')}`;
  },
  SQUADS(){ return `<h2>Selecciones</h2>${zones(CLUBS,SETS.length)}${grid('men')}${btn('names','Listo','main back')}`; },
  MEN(){
    const t=teamBy(squad), gift=n=>n===9?'star':t.gifts[n];
    return `<h2>${t.short}</h2><p class="lead">Tocá un nombre y escribí el que querás.</p>
      <ul class="names squad">${t.men.map((m,i)=>`<li><i style="background:${t.kit.shirt};color:${t.kit.num}">${i+1}</i><input data-club="${t.id}" data-k="jugador" data-n="${i+1}" value="${m}" maxlength="${LONG.jugador}" aria-label="Jugador ${i+1}" autocomplete="off" autocorrect="off" autocapitalize="words" spellcheck="false" enterkeyhint="done">${gift(i+1)?`<span>${badge(gift(i+1))}${CAN[gift(i+1)]}</span>`:''}</li>`).join('')}</ul>${btn('born','Volver a los originales','low')}${btn('manned','Listo','main back')}`;
  },
  FORM(){
    const t=userTeam;
    return `<h2>Tu formación</h2><div class="pre"><div>${board(360,198,eleven(t.line,10,(x,y)=>[30+y*380,16+x*162],'',t.men))}<p class="lead">${SAYS[t.line]}</p></div>
      <div><div class="forms">${Object.keys(FORMS).map(f=>`<button type="button" data-do="shape" data-arg="${f}" aria-pressed="${f===t.line}">${board(108,52,eleven(f,4,(x,y)=>[8+y*114,x*52]))}<b>${f}</b></button>`).join('')}</div>
      ${btn('men','Nombres de los jugadores','low')}</div></div>${btn('formed','Listo','main back')}`;
  },
  KEYS(){
    const one=(k,name,cls,more)=>`<button type="button" class="${cls||''}" data-do="ask" data-arg="${k}" aria-pressed="${asking===k}"><b>${name}</b>${more?`<small>${more}</small>`:''}<kbd>${asking===k?'?':cap(k)}</kbd></button>`;
    return `<h2>Teclas</h2><p class="lead" role="status">${asking?(wrong?'Esa no se puede usar: apretá otra':'Apretá la tecla que querés usar'):'Escogé qué cambiar y después apretá la tecla'}</p>
      <div class="keys">${one('A','Tirar','a','sin la bola, barrerse')}${one('B','Pasar','b','sin la bola, quitarla')}${one('C','Amagar','c','sin la bola, cambiar de jugador')}${one('left','Izquierda')}${one('up','Arriba')}${one('down','Abajo')}${one('right','Derecha')}</div>
      ${btn('usual','Volver a las originales','low')}${btn('chosen','Listo','main back')}`;
  },
  PAUSE(){ return `<div class="card"><h2>Pausa</h2>${btn('resume','Seguir jugando','main back')}${mode==='rescate'?btn('kickoff','Empezar de nuevo','low'):''}${btn('form','Tu formación: '+M.home.form,'low')}${btn('help','Cómo jugar','low')}${btn('sound',muted?'Poner sonido':'Quitar sonido','low')}${touchUI?'':btn('keys','Teclas','low')}${btn('quit','Salir del partido','low',['copa','liga','mundial'].includes(mode)?'Este partido no se guarda':'')}</div>`; },
  OVER(){
    const r=result, p=r.pens?`<p class="lead">Penales: ${r.pens[0]} a ${r.pens[1]}</p>`:r.extra?'<p class="lead">En tiempo extra</p>':'';
    return `<div class="card${r.champ?' champ':''}">${r.champ?`<div class="cup">${wheelSVG}${crest(userTeam,96)}</div>`:''}<h2>${r.head}</h2>
      <p class="score"><span>${crest(M.home.team,44)}</span><b>${r.score[0]} – ${r.score[1]}</b><span>${crest(M.away.team,44)}</span></p>${p}<p class="lead">${r.sub}</p>${r.goals.length?`<ul class="goals">${r.goals.map(g=>`<li class="${g.side?'':'me'}"><b>${g.at}</b> ${tale(g,true)}</li>`).join('')}</ul>`:''}${r.buttons.replace('</button>','</button>'+(r.step===undefined?'':r.step===diff?`<p class="fine">Ahora jugás en ${DIFFS[diff]}.</p>`:btn('level',(r.step>diff?'Subir a ':'Bajar a ')+DIFFS[r.step],'low','',String(r.step))))}</div>`;
  }
};
let squad='', afterMen='NAMES', afterForm='VS';          // whose men are on the screen, and where that one and the board were opened
let shown=0;                               // when the screen you see came out
function go(name){
  scene=name; shown=performance.now(); if(name!=='KEYS') asking=''; releaseAll(); app.dataset.s=name; menu.hidden=name==='MATCH';
  if(name!=='MATCH'){ menu.className='m-'+name.toLowerCase(); menu.innerHTML=VIEWS[name](); menu.scrollTop=0; }
  else menu.innerHTML='';
  crowd(0, name==='MATCH'&&!muted); fit(); last=0;
}
function startDemo(){                     // two clubs play by themselves behind the title
  const a=TEAMS[Math.floor(Math.random()*TEAMS.length)], b=TEAMS[(TEAMS.indexOf(a)+1+Math.floor(Math.random()*(TEAMS.length-1)))%TEAMS.length];
  inDemo=true; newMatch(a,b,false,2,true); M.pt=0.2; inDemo=false;
}
function hostTeam(){                       // whose ground: in the league the first of the fixture, later on the better placed; in the cup by turns, and the final; a friendly is at home
  if(mode==='copa') return (tour.stage==='grupo'?tour.idx%2===0:tour.stage==='final')?userTeam:cupOpponent();
  if(mode==='liga'){ const f=userFixture(); return liga.stage==='final'&&liga.top?f.slice().sort((a,b)=>liga.top.indexOf(a)-liga.top.indexOf(b))[0]:f[0]; }
  return mode==='mundial'?worldFixture()[0]:userTeam;
}
function startMatch(){
  const foe=mode==='copa'?cupOpponent():mode==='liga'?ligaRival():mode==='mundial'?worldRival():oppTeam;
  if(mode==='rescate') startRescue(); else newMatch(userTeam, foe, mode==='amistoso'?tie:mode==='mundial'?world.stage==='llaves':mode==='copa'||liga.stage!=='regular', diff, false, mode==='copa'?cupStep():mode==='mundial'?worldStep():mode==='liga'&&liga.stage!=='regular'?0.3:0, hostTeam(), null, mode==='mundial'?worldGround():null);
  prevPass=prevShoot=true;                // the tap that opened the match is not a kick
  $('hT').innerHTML=chip(M.home); $('aT').innerHTML=chip(M.away);
  go('MATCH'); if(M.phase==='sede') show(M.where.ground, M.ground.ciudad||(M.where.flag&&M.where.short!==M.where.ground?M.where.short:''), 3, 'sede'); else if(M.rescue){ if(M.phase!=='penal') show(stands(rescue.score), wants(rescue), 2.6); } else show('Atacás hacia la '+attackWord(), '', 2.4);
}
const chip=s=>`<i style="background:linear-gradient(90deg,${s.kit.shirt} 62%,${s.kit.alt} 62%)"></i><b>${s.team.code}</b>`;
const attackWord=()=> M.home.dir<0?'derecha':'izquierda';
function matchEnded(){
  const [a,b]=M.score, pk=pens&&pens.done?[pens.a.filter(Boolean).length,pens.b.filter(Boolean).length]:null, won=a>b||(a===b&&pk&&pens.winner===0);
  const home=btn('title','Menú principal','low'); let head=won?'¡Ganaste!':a===b&&!pk?'Empate':'Perdiste', sub='', buttons='', champ=false, goes=false, round='';
  if(mode==='copa'){
    if(won){ champ=tour.stage==='final'; cupAfterWin(); if(champ) tour=null;
      sub=champ?`${userTeam.short} gana la copa.`:tour.stage==='semi'?'¡Pasaste a la semifinal!':tour.stage==='final'?'¡Estás en la final!':`Faltan ${tour.group.length+3-cupGame()} para ser campeón.`;
      buttons=champ?btn('title','Terminar','main'):btn('cup','Siguiente partido','main')+home; }
    else { sub='No pasa nada: podés jugarlo otra vez.'; buttons=btn('kickoff','Jugar otra vez','main')+home; }
  } else if(mode==='liga'){
    ligaAfterMatch(); champ=liga.stage==='done'&&liga.champion===userTeam;
    sub=champ?`${userTeam.short} gana el torneo.`:liga.stage==='final'?'¡Estás en la final!':liga.stage==='semi'?'¡Clasificaste a la semifinal!':liga.stage==='out'?'Se acabó el torneo para vos.':liga.stage==='done'?`El campeón es ${liga.champion.short}.`:'Mirá cómo quedó la tabla.';
    buttons=btn('table','Ver la tabla','main')+home;
  } else if(mode==='mundial'){
    const w=world, zona=w.stage==='zona'; round=(zona?'Clasificatoria al Mundial, ':'Mundial, ')+low(worldRound()); worldTurn(pk?{n:[a,b],p:pk}:{n:[a,b]}); champ=w.champion===userTeam; goes=zona&&w.stage!=='zona';
    sub=champ?`${userTeam.short} es campeón del mundo.`:goes?`¡${userTeam.short} va al Mundial!`:!w.alive?(zona?'Quedaste fuera del Mundial.':'Se acabó el Mundial para vos.'):w.stage==='llaves'?`¡Estás en ${THERE[w.ties.length-1]}!`:'Mirá cómo quedó la tabla.';
    buttons=btn('world',goes?'Ver el sorteo':w.stage==='llaves'?'Ver las llaves':'Ver la tabla','main')+home;
  } else if(mode==='rescate'){
    const done=saves(rescue,M.score); if(done&&!isDone(rescue)) rescued.push(rescue.id); const left=RESCUES.length-rescued.length, next=nextRescue(RESCUES.indexOf(rescue));
    head=done?'¡Lo rescataste!':'No alcanzó'; sub=done?(left?`Llevás ${rescued.length} de ${RESCUES.length}.`:'¡Los rescataste todos!'):saves(rescue,rescue.score)?'Había que aguantar.':rescue.need?'Había que ganar.':'Con el empate bastaba.';
    buttons=(done&&left?btn('rescue','El que sigue','main',next.name,next.id):btn('kickoff','Otra vez','main'))+btn('rescues','Ver todos','low')+home;
  } else { sub=`${M.home.team.short} contra ${M.away.team.short}`; buttons=btn('kickoff','Revancha','main')+btn('play','Cambiar equipos','low','','amistoso')+home; }
  if(champ) head='¡Campeón!'; if(goes) head='¡Clasificaste!';
  const at=LADDER.findIndex(l=>l[0]===diff), step=mode==='rescate'?undefined:(LADDER[won&&(a-b>=3||champ)?at+1:!won&&b-a>=2?at-1:-1]||[])[0];              // one-sided? offer the next level up or down
  result={head,sub,buttons:buttons.replace('</button>','</button>'+btn('share','Compartir el partido','low')),champ:champ||goes,round,score:[a,b],pens:pk,extra:M.half>2,step,goals:M.goals}; save(); go('OVER');
}
const LINK='https://adolfoingenieriaespacial.github.io/mejenga/';          // what is shared always leads to the public copy
const before=()=>{ const [a,b]=rescue.score; return `Partido por rescatar ${RESCUES.indexOf(rescue)+1} de ${RESCUES.length}: ${a<b?`perdía ${b} a ${a}`:a>b?`ganaba ${a} a ${b}`:`iba ${a} a ${b}`} en el minuto ${rescue.from} y quedó\n`; };
const story=()=>`${JUEGO}\n${M.rescue?before():result.round?result.round+'\n':''}${M.home.team.short} ${result.score.join(' – ')} ${M.away.team.short}${result.pens?` (${result.pens.join(' – ')} en penales)`:''}\n${result.goals.map(g=>g.at+' '+tale(g,true)+'\n').join('')}${LINK}`;
const DO={
  title(){ startDemo(); go('TITLE'); },
  play(m){ mode=m; picking=0; page=-1; zone=m==='mundial'?CLUBS:0;
    if(m==='mundial'&&world){ userTeam=world.user; go('WORLD'); } else if(m==='copa'&&tour){ userTeam=tour.user; go('CUP'); } else if(m==='liga'&&liga){ userTeam=liga.user; go('LIGA'); } else go('PICK'); },
  zone(i){ zone=+i; again(); }, page(i){ page=+i; again(); }, world(){ page=-1; go('WORLD'); }, squads(){ zone=Math.max(CLUBS,zone); go('SQUADS'); },
  team(id){ const t=teamBy(id); if(!t) return;
    if(picking){ oppTeam=t; go('VS'); return; }
    userTeam=t;
    if(mode==='copa'){ newCup(); save(); go('CUP'); } else if(mode==='liga'){ newLiga(); save(); go('LIGA'); } else if(mode==='mundial'){ newWorld(); save(); DO.world(); } else { picking=1; go('PICK'); } },
  rescues(){ go('RESCUES'); }, rescue(id){ rescue=RESCUES.find(r=>r.id===id); mode='rescate'; userTeam=teamBy(rescue.you); oppTeam=teamBy(rescue.foe); DO.kickoff(); },
  back(){ if(scene==='VS'){ picking=1; go('PICK'); } else if(picking){ picking=0; go('PICK'); } else DO.title(); },
  again(){ zone=setOf(userTeam); if(mode==='copa') tour=null; else if(mode==='liga') liga=null; else world=null; save(); picking=0; go('PICK'); },
  cup(){ go('CUP'); }, table(){ go('LIGA'); },
  kickoff(){ if(!seen){ afterHelp='kickoff'; go('HELP'); } else startMatch(); },
  help(){ afterHelp=scene==='PAUSE'?'PAUSE':'title'; go('HELP'); },
  helped(){ seen=true; save(); if(afterHelp==='kickoff') startMatch(); else if(afterHelp==='PAUSE') go('PAUSE'); else DO.title(); },
  opts(){ go('OPTS'); },
  opt(a){ const [k,v]=a.split(':'); if(k==='half') halfLen=+v; if(k==='diff') diff=+v; if(k==='tie') tie=+v; if(k==='direct') direct=+v; if(k==='mute') muted=v==='1'; save(); again(); },
  keys(){ afterKeys=scene; go('KEYS'); }, chosen(){ go(afterKeys); },
  ask(k){ asking=asking===k?'':k; wrong=false; again(); },
  usual(){ binds={...USUAL}; asking=''; labels(); save(); again(); },
  names(){ if(!isClubs()) zone=0; go('NAMES'); }, given(){ for(const id in mine) amend(id,without(mine[id],Object.keys(CALLED))); again(); },
  men(id){ squad=id||userTeam.id; afterMen=scene; go('MEN'); }, manned(){ go(afterMen); }, born(){ if(mine[squad]) amend(squad,without(mine[squad],['jugadores'])); again(); },
  form(){ afterForm=scene; go('FORM'); }, formed(){ go(afterForm); },
  shape(f){ amend(userTeam.id,f===userTeam.form?without(mine[userTeam.id],['forma']):{...mine[userTeam.id],forma:f}); if(afterForm==='PAUSE'){ lineUp(M.home,f); watchmen(); } again(); },          // in the middle of a match they walk to their new places
  level(v){ diff=+v; save(); go('OVER'); },
  sound(){ muted=!muted; save(); go('PAUSE'); },
  share(){                                 // to whatever the phone shares with; and where that is not possible, copied to be pasted
    const text=story(), b=menu.querySelector('[data-do=share] b'), copy=()=>navigator.clipboard.writeText(text).then(()=>{ b.textContent='Copiado: ya lo podés pegar'; }).catch(()=>{ b.textContent='No se pudo copiar'; });
    if(navigator.share) navigator.share({text}).catch(e=>{ if(e.name!=='AbortError') copy(); }); else if(navigator.clipboard) copy(); else b.textContent='No se pudo copiar';
  },
  resume(){ go('MATCH'); }, quit(){ DO.title(); }
};
menu.addEventListener('click',e=>{ const b=e.target.closest('[data-do]'); if(b&&!b.disabled){ unlock(); sfx.ui(); DO[b.dataset.do](b.dataset.arg); } });
/* A name, while it is being written. When he leaves the box it is as it stayed, and an empty one has gone back to the original */
const clubOf=i=>teamBy(i.dataset.club), said=i=>i.dataset.n?clubOf(i).men[i.dataset.n-1]:clubOf(i)[CALLED[i.dataset.k]];          // said: what it is called now
const without=(o,l)=>Object.fromEntries(Object.entries(o||{}).filter(([k])=>!l.includes(k)));
function amend(id,m){ if(Object.keys(m).length) mine[id]=m; else delete mine[id]; call(); save(); for(const p of players) p.name=p.team.men[p.num-1]; }          // what is changed in a club, also with a match under way
menu.addEventListener('input',e=>{
  const i=e.target, {club,k,n}=i.dataset; if(!k) return; const v=plain(k,i.value), m={...mine[club]}, own=NOMBRES[club];
  if(n){ m.jugadores={...m.jugadores,[n]:v}; if(!v||v===own.jugadores[n-1]) delete m.jugadores[n]; amend(club,Object.keys(m.jugadores).length?m:without(m,['jugadores'])); return; }
  m[k]=v; amend(club,!v||v===own[k]?without(m,[k]):m);
  const li=i.closest('li'), c=clubOf(i).code, short=li.querySelector('[data-k=siglas]'); li.querySelector('.crest b').textContent=c; if(short!==i) short.value=c;
});
menu.addEventListener('change',e=>{ const i=e.target; if(i.dataset.k) i.value=said(i); });
let entered=null;                            // the first touch takes the whole name, so that what he writes replaces it; the second one puts the cursor where he touches
menu.addEventListener('focusin',e=>{ entered=e.target; });
menu.addEventListener('click',e=>{ if(e.target.dataset.k&&entered===e.target) entered.select(); entered=null; });
function pause(){ if(scene==='MATCH') go('PAUSE'); }
$('bP').addEventListener('click',pause);

/* --- messages over the pitch --- */
function show(t,sub,dur,cls){
  if(M&&M.demo) return;
  msgT=dur||1.6; toast.className=cls||''; toast.innerHTML='<b></b><span></span>';
  toast.firstChild.textContent=t; toast.lastChild.textContent=sub||''; toast.hidden=false;
}
function hideMsg(){ msgT=0; toast.hidden=true; }
const put=(el,v)=>{ if(el.dataset.v!==v){ el.dataset.v=v; el.textContent=v; } };
function minute(){ const [from,n]=M.rescue?[M.rescue.from,90-M.rescue.from]:MINUTES[M.half-1]; return from+Math.min(n,Math.floor(M.clock/periodLen()*n))+"'"; }
function refresh(){                       // scoreboard and button names, touched only when they change
  const one=!!(pens&&pens.one), pk=M.phase==='pens', s=pk&&!one?pens.a.filter(Boolean).length+' – '+pens.b.filter(Boolean).length:M.score[0]+' – '+M.score[1];
  put($('hS'),s); put($('hC'),pk&&!one?'Penales':M.rescue?secondsLeft():minute()); $('hC').classList.toggle('last',!!M.rescue&&periodLen()-M.clock<10); if(app.classList.contains('pens')!==pk){ app.classList.toggle('pens',pk); fit(); } $('tally').hidden=one;
  if(pk){
    const mine=penUserKicks(), k=pens.phase==='anim'?pens.anim-PEN.run:-9, end=pens.shot&&k>=pens.shot.T?pens.end:''; put(bA.lastChild,mine?'Patear':'Atajar'); bA.classList.remove('hot','now'); bA.classList.toggle('on',touch.A);
    put($('ask'),pens.done?'¡Gana '+(pens.winner?M.away:M.home).team.short+'!':end?{gol:'¡Gol!',ataja:'¡Atajada!',palo:'¡Al palo!','travesaño':'¡Al travesaño!',fuera:'¡Afuera!',arriba:'¡Por arriba!'}[end]:pens.phase==='ready'?(mine?'Te toca patear':'Te toca atajar'):k<0.1?(mine?'Apuntá y sostené: entre más, más fuerte':touchUI?'Movelo con la rueda y apretá cuando patee':`Movelo con ${arrows()?'las flechas':binds.left[1]+' y '+binds.right[1]} y apretá ${binds.A[1]} cuando patee`):'');
    const dots=(el,l)=>{ const from=Math.max(0,pens.a.length-5), h=[0,1,2,3,4].map(i=>'<i'+(l[from+i]===undefined?'':l[from+i]?' class="g"':' class="m"')+'></i>').join(''); if(el.dataset.v!==h){ el.dataset.v=h; el.innerHTML=h; } };
    dots($('pa'),pens.a); dots($('pb'),pens.b); return;
  }
  const p=M.control, on=M.phase==='play', has=on&&(ball.owner===p||coming(p)||!!p.act), near=on&&(has||loose(p))&&inShootRange(p), air=on&&(p.act||M.up);
  put(bA.lastChild,air?AIR[air.k].name:near?(has&&overHim(p)?'Globo':'Tirar'):!has?'Barrer':inTheBox(p)?'Centrar':'Pase largo'); put(bB.lastChild,has?'Pasar':'Quitar');
  bA.classList.toggle('hot',near); bA.classList.toggle('now',M.chance); bA.classList.toggle('on',touch.A||!!p.air||!!early&&!early.low&&!early.turn); bB.classList.toggle('on',touch.B||!!early&&early.low);         // it stays down until he does it
  const mine=on&&(ball.owner===p||coming(p)); put(bC.lastChild,mine?FEINTS[(p.feint||trickOf(p)).k].name:'Cambiar'); bC.hidden=!M.next&&!mine; bC.classList.toggle('off',mine&&p.trick>0&&!p.feint);
  bC.classList.toggle('now',mine&&!p.feint&&M.away.list.some(q=>q.lunge&&q.lunge.at===p)); bC.classList.toggle('on',touch.C||!!early&&!!early.turn);                       // red while somebody is going for his ball
  dirEl.hidden=M.phase==='sede'||M.phase==='goal'||Math.abs(see(goalMouth(M.home.dir))[0]-W/2)<W/2-8;                      // it would cover the goal, and by then you see where it is
  dirEl.className=(M.home.dir<0?'der':'izq')+(M.phase==='kickoff'||M.clock<5?' big':'');
}

/* ---------- 17. LAYOUT ----------
   Upright phone: pitch above, thumbs below. Lying down: pitch in the middle, thumbs at the sides.
   On a phone the camera is closer, so that the players are a quarter bigger. Tablets and computers have room for the whole width,
   and a shoot-out needs the whole goal. */
let rest={x:0,y:0}, reach=50;
function fit(){
  const cs=getComputedStyle(app), px=k=>parseFloat(cs[k])||0;
  const w=app.clientWidth-px('paddingLeft')-px('paddingRight'), h=app.clientHeight-px('paddingTop')-px('paddingBottom'); if(w<=0||h<=0) return;
  const tall=h>w*1.05, home=scene==='TITLE', hud=tall&&!home?56:0;
  app.classList.toggle('tall',tall); app.classList.toggle('touch',touchUI);
  const duel=app.classList.contains('pens'), side=!tall&&touchUI&&!home?clamp(w*0.15,96,150):0, below=tall&&!home?(touchUI?200:84):0, near=touchUI&&!home&&Math.min(w,h)<600&&!duel, low=near?166:208;
  const nw=tall?(near?clamp(Math.floor(w*low/(h-hud-below)),204,256):256):near?clamp(Math.floor((w-side*2)*low/h),240,300):320;
  const s=home?(tall?w/nw:Math.max(h/208,(w-340)/nw)):Math.min((w-side*2)/nw,(h-hud-below)/low);
  const nv=tall?clamp(Math.floor((h-hud-(home?menu.querySelector('.panel').offsetHeight-px('paddingBottom')-6:touchUI?236:84))/s),low,300):low;            // a long phone shows more of the pitch
  UI=near?Math.min((w-side*2)/(tall?256:320),(h-hud-below)/208)/s:1;                                             // as big as they would be with the camera in its usual place
  if(cv.width!==nw*R||cv.height!==nv*R){ VIEW=[nw,nv]; cv.width=nw*R; cv.height=nv*R; if(M&&M.phase==='sede') openingShot(); else { zoom(1); if(M) pointAt(ball); } }
  const cw=Math.floor(nw*s), ch=Math.floor(nv*s); cv.style.width=cw+'px'; cv.style.height=ch+'px'; view.style.width=cw+'px'; view.style.height=ch+'px';
  app.style.setProperty('--k',(s*UI).toFixed(3)); app.style.setProperty('--low',(hud+ch+14)+'px'); app.style.setProperty('--cw',cw+'px'); app.style.setProperty('--ch',ch+'px');
  const at=(el,x,y,d)=>{ el.style.left=x+'px'; el.style.top=y+'px'; el.style.width=el.style.height=d+'px'; };
  if(touchUI){
    let wd, a, b, c;
    if(tall){ const top=hud+ch, area=h-top, room=duel?area-clamp(w*0.051,17,24)*1.15-47:area; wd=clamp(Math.min(area*0.66,w*0.38,room),92,190); a=clamp(Math.min(area*0.5,w*0.29,room),84,132); b=a*0.84;
      rest={x:Math.max(wd/2+14,w*0.25), y:duel?h-wd/2-Math.max(10,(room-wd)/2):top+area*0.52}; at(bA,w-a/2-(duel?w*0.09:16),duel?rest.y:h-a/2-Math.max(16,area*0.1),a);
      const d=(a+b)/2+8; at(bB,w-a/2-16-d*0.8,h-a/2-Math.max(16,area*0.1)-d*0.6,b); const free=area-a-Math.max(16,area*0.1)-9; c=clamp(a*0.7,58,Math.min(84,free-18)); at(bC,w-c/2-10,top+free-c/2,c); }
    else { const g=(w-cw)/2; wd=clamp(Math.min(g-10,h*0.46),84,180); a=clamp(Math.min(g-16,h*0.33),72,124); b=a*0.86;
      rest={x:Math.max(wd/2+4,g/2), y:h-wd/2-Math.max(14,h*0.1)}; at(bA,w-Math.max(a/2+6,g/2),h-a/2-14,a); at(bB,w-Math.max(a/2+6,g/2),h-a-b/2-24,b); c=clamp(a*0.7,58,80); at(bC,w-Math.max(a/2+6,g/2),h-a-b-c/2-34,c); }
    reach=wd*0.3; wheel.style.width=wheel.style.height=wd+'px'; placeWheel(rest.x,rest.y);
  } else for(const el of [bA,bB,bC]) el.removeAttribute('style');
  draw();
}
function placeWheel(x,y){ wheel.style.left=x+'px'; wheel.style.top=y+'px'; }
let fitT=0;
function refit(){ fit(); clearTimeout(fitT); fitT=setTimeout(fit,250); }        // phones report the new size a moment late
addEventListener('resize',refit); addEventListener('orientationchange',refit);
if(window.visualViewport) visualViewport.addEventListener('resize',refit);

/* ---------- 18. THUMBS AND KEYS ----------
   Left half: the wheel appears where the thumb lands. Right half: the nearer button. */
let stick=null; const held=new Map();
addEventListener('pointerdown',e=>{ if(e.pointerType==='touch'&&!touchUI){ touchUI=true; fit(); } },true);   // a finger anywhere brings up the thumb controls
function local(e){ const r=ctl.getBoundingClientRect(); return {x:e.clientX-r.left, y:e.clientY-r.top, w:r.width}; }
function steerTo(p){
  let dx=p.x-stick.x, dy=p.y-stick.y; const d=Math.hypot(dx,dy);
  if(d>reach){ const k=1-reach/d; stick.x+=dx*k; stick.y+=dy*k; dx-=dx*k; dy-=dy*k; placeWheel(stick.x,stick.y); }   // the wheel follows a long drag
  const f=d<7?0:Math.min(1,d/(reach*0.7))/(Math.hypot(dx,dy)||1);
  touch.jx=dx*f; touch.jy=dy*f; knob.style.transform='translate('+dx+'px,'+dy+'px)';
}
function buttons(){ touch.A=touch.B=touch.C=false; for(const k of held.values()) touch[k]=true; bA.classList.toggle('on',touch.A); bB.classList.toggle('on',touch.B); bC.classList.toggle('on',touch.C); }
function letGo(id){
  if(stick&&stick.id===id){ stick=null; touch.jx=touch.jy=0; knob.style.transform=''; wheel.classList.remove('on'); placeWheel(rest.x,rest.y); }
  if(held.delete(id)) buttons(); if(pens&&!held.size) pens.finger=null;
}
function releaseAll(){ if(stick) letGo(stick.id); held.clear(); if(pens) pens.finger=null; buttons(); latch.A=latch.B=latch.C=false; for(const k in keys) keys[k]=false; }
ctl.addEventListener('pointerdown',e=>{
  if(scene!=='MATCH'||(e.pointerType==='mouse'&&e.button)) return;
  if(M.phase==='sede') M.pt=0;             // a touch anywhere goes on to the match
  const p=local(e); try{ ctl.setPointerCapture(e.pointerId); }catch(_){}
  if(M.phase==='pens' && onGoal(e)){ hold(e); return; }
  if(touchUI&&p.x<p.w/2){ if(!stick){ stick={id:e.pointerId,x:p.x,y:p.y}; wheel.classList.add('on'); placeWheel(p.x,p.y); } return; }
  const far=el=>{ const r=el.getBoundingClientRect(); return Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)/r.width; }, [d,k]=[[far(bA),'A'],[far(bB),'B'],[bC.hidden?9:far(bC),'C']].sort((a,b)=>a[0]-b[0])[0];
  if(d>1.1) return;
  held.set(e.pointerId,k); latch[k]=true; buttons();
});
ctl.addEventListener('pointermove',e=>{ if(stick&&stick.id===e.pointerId) steerTo(local(e)); else if(pens&&held.has(e.pointerId)&&pens.finger) onGoal(e); });
for(const ev of ['pointerup','pointercancel','lostpointercapture']) ctl.addEventListener(ev,e=>letGo(e.pointerId));
ctl.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});       // no zoom, no magnifier, no swipe-back while playing
ctl.addEventListener('contextmenu',e=>e.preventDefault());
/* In a penalty a finger or the mouse on the goal does both things at once: where it is, he aims; and while it is down, the button is. */
function onGoal(e){
  const r=cv.getBoundingClientRect(), u=(e.clientX-r.left)/r.width, v=(e.clientY-r.top)/r.height; if(u<0||u>1||v<0||v>1) return false;
  pens.finger={x:(u-0.5)*W, z:62+PEN.bar-TOP-v*VH}; return true;
}
function hold(e){ held.set(e.pointerId,'A'); latch.A=true; buttons(); }
cv.addEventListener('pointerdown',e=>{ if(scene==='MATCH'&&M.phase==='pens'&&!e.button&&onGoal(e)){ try{ cv.setPointerCapture(e.pointerId); }catch(_){} hold(e); } });
cv.addEventListener('pointermove',e=>{ if(pens&&M.phase==='pens'&&(e.pointerType==='mouse'||held.has(e.pointerId))) onGoal(e); });
for(const ev of ['pointerup','pointercancel','lostpointercapture']) cv.addEventListener(ev,e=>letGo(e.pointerId));
addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey) return;
  if(e.target.dataset&&e.target.dataset.k){ if(['Enter','NumpadEnter','Escape'].includes(e.code)) e.target.blur(); return; }          // he is writing a name
  const c=e.code, k=bound(c); if(asking){ e.preventDefault(); if(!e.repeat) answer(c,e.key); return; }
  if(scene==='MATCH'){
    if(c==='Escape'||c==='KeyP'&&!k){ pause(); return; }
    if(!k){ if(!e.repeat&&(M.phase==='sede'||M.phase==='goal')) latch.A=true; return; }          // where any button goes on, any key does
    e.preventDefault(); if(touchUI){ touchUI=false; fit(); }
    if(!e.repeat&&k in latch) latch[k]=true;
    if(!e.repeat||!(k in latch)) keys[c]=true; if(pens) pens.finger=null; return;          // a button still held from the screen before does not count as pressed
  }
  const all=[...menu.querySelectorAll('button:not([disabled])')], cur=all.indexOf(document.activeElement), main=menu.querySelector('.main')||all[0];
  const way=Object.keys(WAYS).find(w=>USUAL[w][0]===c);
  if(way){
    e.preventDefault(); if(cur<0){ (main||all[0]).focus(); return; }
    const a=all[cur].getBoundingClientRect(), [mx,my]=WAYS[way]; let best=null, bs=1e9;
    for(const b of all){ if(b===all[cur]) continue; const r=b.getBoundingClientRect(), dx=r.left+r.width/2-a.left-a.width/2, dy=r.top+r.height/2-a.top-a.height/2, f=dx*mx+dy*my, s=Math.abs(dx*my)+Math.abs(dy*mx);
      if(f>4&&f+s*2<bs){ bs=f+s*2; best=b; } }
    if(best) best.focus();
  } else if((c==='Enter'||c==='NumpadEnter'||c==='Space')&&cur<0){ if(main){ e.preventDefault(); if(!e.repeat&&(scene!=='OVER'||performance.now()-shown>700)) main.click(); } }          // the space bar may still be down from the match: the result is not skipped with it
  else if(c==='Escape'){ const b=menu.querySelector('.back'); if(b) b.click(); }
});
addEventListener('keyup',e=>{ keys[e.code]=false; });
addEventListener('blur',()=>{ releaseAll(); pause(); });
document.addEventListener('visibilitychange',()=>{ if(document.hidden) pause(); else newest(); });

/* An installed game can stay open for days, and a phone may keep an old copy for some minutes. So when it opens, and when you
   come back to it, it asks for the version that is online and starts again if it is another one: never with a match under way. */
const between=()=>!['MATCH','PAUSE','HELP','KEYS','NAMES','SQUADS','MEN','FORM'].includes(scene);
function newest(){
  if(between()&&location.protocol!=='file:') fetch(location.pathname,{cache:'no-cache'}).then(r=>r.ok?r.text():'').then(t=>{
    const v=(t.match(/const VERSION='(.+?)'/)||[])[1];
    if(v&&v!==VERSION&&between()&&sessionStorage.getItem('asked')!==KEY+v){ sessionStorage.setItem('asked',KEY+v); location.reload(); }        // once for each version, whatever the server answers
  }).catch(()=>{});
}

/* ---------- 19. SAVED PROGRESS ----------
   Kept on this phone or computer only, and each copy of the game has its own. Everything works without it.
   A team goes in by its id, so a cup, a season or a World Cup in which there was one that is no longer in the game, or a league that has others now, is left out; the rest of what was saved stays. */
const KEY=bare(JUEGO).toLowerCase().replace(/ /g,'-'), FIRST='super-compas-26';          // FIRST: where it was kept until version 10
const TOLD=12;                                           // the last version in which the buttons learnt something new: whoever saw «Cómo jugar» before it sees it once more
const pack=()=>JSON.stringify({v:5,halfLen,diff,tie,muted,seen:seen&&TOLD,binds,tour,liga,world,mine,rescued},(k,v)=>v&&v.kit&&v.id?{[v.flag?'N':'T']:v.id}:v);          // T: a club. N: a country, which version 14 does not know, and leaves alone
function save(){ try{ localStorage.setItem(KEY,pack()); }catch(e){} }
function load(text){
  try{
    if(/^\{"v":[1-4]\b/.test(text)) text=text.replace(/"([A-Z]+)"/g,(m,id)=>OLD[id]?`"${OLD[id]}"`:m);
    const s=JSON.parse(text,(k,v)=>v&&(v.T||v.N)?teamBy(v.T||v.N):v);
    if(s.v===1){ if(s.halfLen===60) s.halfLen=90; if(s.diff===0) s.diff=1; }        // the bigger pitch came with new starting values
    else if(![2,3,4,5].includes(s.v)) return;
    if(s.v<3){ if(s.halfLen===90) s.halfLen=120; }                                                  // so did the longer halves
    if(PERIODS.includes(s.halfLen)) halfLen=s.halfLen; if(DIFFS[s.diff]) diff=s.diff; if(s.tie===0) tie=0; muted=!!s.muted; seen=s.seen>=TOLD;
    const ks=s.binds&&Object.keys(USUAL).map(k=>s.binds[k]); if(ks&&ks.every(v=>Array.isArray(v)&&usable(v[0])&&typeof v[1]==='string'&&v[1].length<9)&&new Set(ks.map(v=>v[0])).size===ks.length) Object.keys(USUAL).forEach((k,i)=>{ binds[k]=ks[i]; });
    for(const t of ALL){ const m=(s.mine||{})[t.id]||{}, o={}, j={}; for(const k in CALLED){ const v=plain(k,m[k]); if(v) o[k]=v; } for(let n=1;n<12;n++){ const v=plain('jugador',(m.jugadores||{})[n]); if(v) j[n]=v; }
      if(Object.keys(j).length) o.jugadores=j; if(Object.keys(FORMS).includes(m.forma)) o.forma=m.forma; if(Object.keys(o).length) mine[t.id]=o; } call();
    if(Array.isArray(s.rescued)) rescued=RESCUES.map(r=>r.id).filter(id=>s.rescued.includes(id));
    const c=s.tour, l=s.liga, fine=f=>{ try{ return f(); }catch(e){} };
    if(c&&fine(()=>{ const own=leagueOf(c.user), ours=t=>own.teams.includes(t); return c.group.length===cupLong(own)-2&&[...c.group,c.semiOpp,c.finalOpp].every(ours)&&['grupo','semi','final'].includes(c.stage)&&c.idx>=0&&c.idx<=c.group.length; })) tour=c;
    if(l&&fine(()=>{ const own=leagueOf(l.user).teams, n=days(own.length); return l.rounds.length===n&&l.round>=0&&l.round<=n&&['regular','semi','final','out','done'].includes(l.stage)&&Object.keys(l.table).length===own.length&&own.every(t=>l.table[t.id].t===t); })) liga=l;
    if(s.world&&fine(()=>sound(s.world))) world=s.world;
  }catch(e){}
}

/* ---------- 20. MAIN LOOP ---------- */
let acc=0, last=0;
function frame(now){
  requestAnimationFrame(frame);           // first, so one bad frame can never freeze the game
  const live=scene==='MATCH'||scene==='TITLE', raw=last?Math.min(0.25,(now-last)/1000):0, dt=Math.abs(raw-RT)<0.002?RT:raw; last=now;       // on an ordinary screen, exactly one step per picture
  crowd(M?M.heat:0, scene==='MATCH'&&!muted);
  if(ahead<FRAMES) drawing(ahead++);
  if(!live||!M) return;
  acc=Math.min(acc+dt,RT*5);              // a slow phone plays a little slower instead of jumping ahead
  const s=scene;
  while(acc>=RT&&scene===s){ acc-=RT; clock+=RT; inDemo=M.demo; updateMatch(); inDemo=false; latch.A=latch.B=latch.C=false; }
  if(scene!==s) return;
  draw(); if(s==='MATCH') refresh();
}
document.documentElement.lang='es';
if(document.fonts&&document.fonts.load) document.fonts.load('700 10px Compas').then(()=>{ LETTERS.clear(); paintBoards(); }).catch(()=>{});
{
  let s=null; const hot=window.claude&&window.claude.hot;
  try{ s=localStorage.getItem(KEY)||localStorage.getItem(FIRST); }catch(e){}
  try{ if(hot&&hot.snapshot) hot.snapshot(()=>({save:pack()})); if(!s&&hot&&hot.data) s=hot.data.save; }catch(e){}
  if(s) load(s);
}
labels(); DO.title(); requestAnimationFrame(frame); newest();
