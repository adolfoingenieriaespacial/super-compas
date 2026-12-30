/* ---------- 1. TEAM DATA (edit freely) ----------
   What each one is called is in nombres.js. gifts: the shirts of the two men who, besides the 9, can do something the rest cannot (GIFT, in engine.js)
   form    how they line up (FORMS, in core.js); and when whoever plays has that club, how he starts
   plays   what they are like when the machine has them, from -1 to 1. What is not said is 0
             press  -1 they wait near their own goal, and when they win it they go off like a shot; 1 they come for it far away from there, two at a time
             wide   -1 everybody together, 1 along the touchlines
             long   -1 short passes and no hurry, 1 straight to the ones in front
             cross  -1 hardly ever, 1 whenever they can
             late   1 if they are losing in the second half they all go forward, -1 if they are winning they shut the door
   how     and that, for whoever is going to play against them. {9}: the name of that shirt */
const TEAMS = [
  {id:'HER', city:'Heredia',
   kit:{shirt:'#e01f26', alt:'#f5c518', shorts:'#e01f26', socks:'#f5c518', pattern:'stripes', num:'#ffffff'},
   gk:{shirt:'#1fa85c', shorts:'#112233'}, atk:5, def:5, spd:4, tec:4, gifts:{10:'bend', 4:'reach'},
   form:'4-3-3', plays:{press:1}, how:'aprietan arriba, de dos en dos. Si pasás esa primera línea, te queda campo.'},
  {id:'ALA', city:'Alajuela',
   kit:{shirt:'#d8232a', alt:'#111111', shorts:'#111111', socks:'#d8232a', pattern:'sash', num:'#ffffff'},
   gk:{shirt:'#39c0e8', shorts:'#111111'}, atk:5, def:4, spd:5, tec:4, gifts:{7:'fast', 1:'fly'},
   form:'3-4-3', plays:{press:-0.7, wide:0.2, long:0.1}, how:'esperan en su cancha y salen volando al contragolpe, con {7} de primero.'},
  {id:'TIB', city:'Tibás',
   kit:{shirt:'#6d2c8f', alt:'#ffffff', shorts:'#ffffff', socks:'#6d2c8f', pattern:'solid', num:'#ffffff'},
   gk:{shirt:'#f2e14c', shorts:'#2a2a2a'}, atk:4, def:5, spd:4, tec:5, gifts:{10:'bend', 1:'fly'},
   form:'4-2-3-1', plays:{long:-1}, how:'la tocan corto y sin apuro, hasta que aparece {10}. Salí a quitársela.'},
  {id:'CAR', city:'Cartago',
   kit:{shirt:'#1c4fa3', alt:'#ffffff', shorts:'#1c4fa3', socks:'#ffffff', pattern:'stripes', num:'#ffffff'},
   gk:{shirt:'#ff7a1a', shorts:'#112233'}, atk:4, def:4, spd:3, tec:4, gifts:{7:'fast', 10:'bend'},
   form:'4-4-2', plays:{late:1}, how:'van ordenados, pero si pierden en el segundo tiempo se vienen todos. Ahí te queda campo.'},
  {id:'PUN', city:'Puntarenas',
   kit:{shirt:'#f2751f', alt:'#111111', shorts:'#111111', socks:'#f2751f', pattern:'hoops', num:'#111111'},
   gk:{shirt:'#3fd07a', shorts:'#111111'}, atk:3, def:3, spd:4, tec:3, gifts:{11:'fast', 5:'reach'},
   form:'4-4-2', plays:{wide:1, cross:1}, how:'atacan por las puntas y centran todo lo que pueden. Cerrales la banda.'},
  {id:'SIS', city:'San Isidro',
   kit:{shirt:'#4fa8dc', alt:'#0b3c7e', shorts:'#0b3c7e', socks:'#4fa8dc', pattern:'sash', num:'#ffffff'},
   gk:{shirt:'#e8e030', shorts:'#112233'}, atk:3, def:4, spd:3, tec:3, gifts:{5:'reach', 1:'fly'},
   form:'5-4-1', plays:{press:-0.8, long:0.3, late:-1}, how:'se meten todos atrás y te dejan la bola. Movela de lado a lado, o probá de lejos.'},
  {id:'GRE', city:'Grecia',
   kit:{shirt:'#141414', alt:'#f2f2f2', shorts:'#141414', socks:'#141414', pattern:'solid', num:'#ffffff'},
   crest:'halves', gk:{shirt:'#e04f9a', shorts:'#111111'}, atk:3, def:3, spd:4, tec:4, gifts:{7:'fast', 10:'bend'},
   form:'4-3-3', plays:{wide:-1, long:-0.6, cross:-1}, how:'se juntan por el medio y la tocan al pie. Las bandas son tuyas.'},
  {id:'QUE', city:'Ciudad Quesada',
   kit:{shirt:'#0e4fa8', alt:'#d22730', shorts:'#0e4fa8', socks:'#d22730', pattern:'sash', num:'#ffffff'},
   gk:{shirt:'#7a3fd0', shorts:'#112233'}, atk:3, def:3, spd:3, tec:3, gifts:{10:'bend', 4:'reach'},
   form:'3-5-2', plays:{long:0.8}, how:'nada de toquecitos: pelotazo a los de arriba y a pelear el rebote.'},
  {id:'PIT', city:'Pital',
   kit:{shirt:'#1b3a93', alt:'#ffffff', shorts:'#111111', socks:'#1b3a93', pattern:'stripes', num:'#ffffff'},
   gk:{shirt:'#d0d0d0', shorts:'#111111'}, atk:2, def:3, spd:3, tec:3, gifts:{11:'fast', 1:'fly'},
   form:'5-4-1', plays:{press:-0.7, long:0.7}, how:'cinco atrás, y apenas la ganan buscan a {11}, que es un rayo.'},
  {id:'BEL', city:'Belén',
   kit:{shirt:'#141414', alt:'#f0b21a', shorts:'#141414', socks:'#f0b21a', pattern:'sash', num:'#f0b21a'},
   gk:{shirt:'#2fb0a0', shorts:'#111111'}, atk:2, def:3, spd:4, tec:2, gifts:{7:'fast', 5:'reach'},
   form:'4-4-2', plays:{press:1, wide:-1}, how:'corren todos detrás de la bola. Soltala rápido: del otro lado no queda nadie.'}
];

/* Names. What whoever plays has written goes before the one in nombres.js, and stays on his phone or computer */
const LONG={equipo:16, siglas:3, estadio:30, jugador:10}, CALLED={equipo:'short', siglas:'code', estadio:'ground'};          // how many letters each may have; and what it is called in a club
let mine={};                                             // club by club, only what he has changed: its names, those of its men, by their shirts, and how it lines up
const cut=(s,n)=>[...s].slice(0,n).join('').trim(), bare=s=>s.toUpperCase().normalize('NFD').replace(/[^A-Z0-9 ]/g,'');          // bare: capital letters without their accents
function plain(k,v){ const s=cut(String(v===undefined?'':v).replace(/[<>&"]/g,'').replace(/\s+/g,' ').trim(),LONG[k]); return k==='siglas'?s.toUpperCase():s; }          // without what the page would take for code
function call(){
  for(const t of TEAMS){ const own=NOMBRES[t.id], m=mine[t.id]||{}; for(const k in CALLED) t[CALLED[k]]=m[k]||own[k]; t.signs=Object.keys(CALLED).some(k=>m[k])?{}:own;
    t.men=own.jugadores.map((n,i)=>(m.jugadores||{})[i+1]||n); t.line=m.forma||t.form;          // line: how he lines up when he has that club
    if(m.equipo&&!m.siglas) t.code=cut(bare(m.equipo).replace(/ /g,''),3)||own.siglas; }          // a new name brings its own three letters
}
call();
