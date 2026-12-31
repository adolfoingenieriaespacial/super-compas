/* ---------- 1b. TEAMS ----------
   From the sheets to what the rest of the game uses. Here a club and a national team are the same thing, and neither the match nor the screens know which they are, but for the flag:
     id, city           how it is saved, and where it is from
     short, code, ground, men    what it is called, its three letters, its ground and its eleven, by their shirts: what whoever plays has written goes first (call)
     kit, gk            shirt, second colour, shorts, socks, pattern, number and, if it has one, the shirt it changes to; and those of the goalkeeper
     atk def spd tec    how good it is, from 1 to 5
     gifts              the shirts of those who, besides the 9, can do something that the rest cannot (GIFT, in engine.js)
     form, line         how it lines up; and how it does when whoever plays has it
     plays, how         what it is like when the machine has it, from -1 to 1 (EASY, in engine.js); and that, in words, for whoever is going to play against it. {7}: the name of that shirt
     flag, looks, land  of a national team: its flag, what each of its men looks like (LOOKS, in view.js) and what there is around its ground */
const PATTERNS={rayas:'stripes', franjas:'hoops', banda:'sash', liso:'solid', mitades:'halves'}, MARKED={veloz:'fast', comba:'bend', barrida:'reach', vuela:'fly'}, HABITS={presion:'press', ancho:'wide', largo:'long', centros:'cross', final:'late'};
const GLOVES=['#f2e14c','#35d0c0','#ff7a1a','#e04f9a','#7a3fd0','#39c0e8','#b7e04a'];          // the goalkeeper of a team that does not say how he is dressed: by turns
const renamed=(o,by)=>Object.fromEntries(Object.entries(o||{}).map(([k,v])=>[by[k]||k,v]));
/* JUEGO, APP: what the game is called, and under its icon. AVISO: at the foot of the cover. NOMBRES: what everybody is called in this copy.
   FORMS: the ways to line up, from the back to the front. Each man: from one touchline to the other, from his own goal to theirs, and his shirt. SAYS: what each one gives and what it takes. JOIN: with which ones the two on the wings and the 10 go up; HOLD: and the man in the middle at the back never leaves his place */
const {nombre:JUEGO, icono:APP, aviso:AVISO}=SHEETS.juego, NOMBRES=SHEETS.nombres, FORMS={}, SAYS={}, JOIN={}, HOLD={};
for(const f in SHEETS.formaciones){ const s=SHEETS.formaciones[f]; FORMS[f]=s.puestos; SAYS[f]=s.dice; JOIN[f]=!!s.suben; HOLD[f]=!!s.fijos; }
function teamOf(s, said, n){                             // s: its sheet; said: how many of the others play like it already; n: which one it is
  const [shirt,alt,shorts,socks,pattern,num,away]=s.uniforme.split(' '), [atk,def,spd,tec]=[...s.nivel].map(Number), style=SHEETS.estilos[s.estilo], turn=said[s.estilo]=(said[s.estilo]||0)+1, own=NOMBRES[s.id]=NOMBRES[s.id]||{}, gk=(s.portero||GLOVES[n%GLOVES.length]+' #14213d').split(' ');
  const of=k=>k==='goleador'?9:/^\d+$/.test(k)?k:Object.keys(s.marcas).find(i=>s.marcas[i]===k);          // whose shirt it is
  own.equipo=own.equipo||s.nombre; own.siglas=own.siglas||s.id.toUpperCase(); own.estadio=own.estadio||s.estadio||s.ciudad;
  return {id:s.id, city:s.ciudad, kit:{shirt,alt,shorts,socks,pattern:PATTERNS[pattern],num,...(away&&{away})}, gk:{shirt:gk[0],shorts:gk[1]}, ...(s.escudo&&{crest:PATTERNS[s.escudo]}), atk,def,spd,tec, gifts:Object.fromEntries(Object.entries(s.marcas).map(([i,k])=>[i,MARKED[k]])),
    form:s.formacion, plays:renamed(style.juega,HABITS), how:(s.aviso||style.avisos[(turn-1)%style.avisos.length]).replace(/\{(\w+)\}/g,(m,k)=>`{${of(k)}}`), ...(s.bandera&&{flag:s.bandera}), ...(s.aspecto&&{looks:s.aspecto}), ...(s.tierra&&{land:s.tierra})};
}
/* LEAGUES and ZONES: {name, teams}, and of a league, cup: what its tournament is called. TEAMS: every club; NATIONS: every national team; SETS: where to choose from, the leagues first */
const LEAGUES=SHEETS.ligas.map(l=>{ const said={}; return {name:l.nombre, cup:l.torneo, teams:l.equipos.map((s,i)=>teamOf(s,said,i))}; });
const abroad={}, ZONES=SHEETS.zonas.map((z,i)=>({name:z.nombre, teams:z.equipos.map((s,k)=>teamOf(s,abroad,i*8+k))}));
const TEAMS=LEAGUES.flatMap(l=>l.teams), NATIONS=ZONES.flatMap(z=>z.teams), ALL=[...TEAMS,...NATIONS], SETS=[...LEAGUES,...ZONES];
const teamBy=id=>ALL.find(t=>t.id===id), leagueOf=t=>LEAGUES.find(l=>l.teams.includes(t)), zoneOf=t=>ZONES.findIndex(z=>z.teams.includes(t)), setOf=t=>SETS.findIndex(s=>s.teams.includes(t));
/* LANDS: where a World Cup can be, and whose grounds there are there. A team can be from another continent than its zone, and with fewer than four there is no World Cup */
const LANDS={}; SHEETS.zonas.forEach((z,i)=>z.equipos.forEach((s,k)=>{ const c=s.continente||z.continente; (LANDS[c]=LANDS[c]||[]).push(ZONES[i].teams[k]); })); for(const c in LANDS) if(LANDS[c].length<4) delete LANDS[c];
const OLD=Object.fromEntries(SHEETS.ligas.flatMap(l=>l.equipos.filter(s=>s.antes).map(s=>[s.antes,s.id])));          // what some clubs were called in what was saved until version 10

/* Names. What whoever plays has written goes before the one in nombres/, and stays on his phone or computer */
const LONG={equipo:16, siglas:3, estadio:30, jugador:12}, CALLED={equipo:'short', siglas:'code', estadio:'ground'};          // how many letters each may have; and what it is called in a club
let mine={};                                             // team by team, only what he has changed: its names, those of its men, by their shirts, and how it lines up
const cut=(s,n)=>[...s].slice(0,n).join('').trim(), bare=s=>s.toUpperCase().normalize('NFD').replace(/[^A-Z0-9 ]/g,'');          // bare: capital letters without their accents
function plain(k,v){ const s=cut(String(v===undefined?'':v).replace(/[<>&"]/g,'').replace(/\s+/g,' ').trim(),LONG[k]); return k==='siglas'?s.toUpperCase():s; }          // without what the page would take for code
function call(){
  for(const t of ALL){ const own=NOMBRES[t.id], m=mine[t.id]||{}; for(const k in CALLED) t[CALLED[k]]=m[k]||own[k]; t.signs=Object.keys(CALLED).some(k=>m[k])?{}:own;
    t.men=own.jugadores.map((n,i)=>(m.jugadores||{})[i+1]||n); t.line=m.forma||t.form;          // line: how he lines up when he has that club
    if(m.equipo&&!m.siglas) t.code=cut(bare(m.equipo).replace(/ /g,''),3)||own.siglas; }          // a new name brings its own three letters
}
call();
