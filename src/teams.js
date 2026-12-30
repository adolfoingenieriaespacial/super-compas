/* ---------- 1. TEAM DATA (edit freely) ----------
   What each one is called is in nombres.js. gifts: the shirts of the two men who, besides the 9, can do something the rest cannot (GIFT, in engine.js) */
const TEAMS = [
  {id:'HER', city:'Heredia',
   kit:{shirt:'#e01f26', alt:'#f5c518', shorts:'#e01f26', socks:'#f5c518', pattern:'stripes', num:'#ffffff'},
   gk:{shirt:'#1fa85c', shorts:'#112233'}, atk:5, def:5, spd:4, tec:4, gifts:{10:'bend', 4:'reach'}},
  {id:'ALA', city:'Alajuela',
   kit:{shirt:'#d8232a', alt:'#111111', shorts:'#111111', socks:'#d8232a', pattern:'sash', num:'#ffffff'},
   gk:{shirt:'#39c0e8', shorts:'#111111'}, atk:5, def:4, spd:5, tec:4, gifts:{7:'fast', 1:'fly'}},
  {id:'TIB', city:'Tibás',
   kit:{shirt:'#6d2c8f', alt:'#ffffff', shorts:'#ffffff', socks:'#6d2c8f', pattern:'solid', num:'#ffffff'},
   gk:{shirt:'#f2e14c', shorts:'#2a2a2a'}, atk:4, def:5, spd:4, tec:5, gifts:{10:'bend', 1:'fly'}},
  {id:'CAR', city:'Cartago',
   kit:{shirt:'#1c4fa3', alt:'#ffffff', shorts:'#1c4fa3', socks:'#ffffff', pattern:'stripes', num:'#ffffff'},
   gk:{shirt:'#ff7a1a', shorts:'#112233'}, atk:4, def:4, spd:3, tec:4, gifts:{7:'fast', 10:'bend'}},
  {id:'PUN', city:'Puntarenas',
   kit:{shirt:'#f2751f', alt:'#111111', shorts:'#111111', socks:'#f2751f', pattern:'hoops', num:'#111111'},
   gk:{shirt:'#3fd07a', shorts:'#111111'}, atk:3, def:3, spd:4, tec:3, gifts:{11:'fast', 5:'reach'}},
  {id:'SIS', city:'San Isidro',
   kit:{shirt:'#4fa8dc', alt:'#0b3c7e', shorts:'#0b3c7e', socks:'#4fa8dc', pattern:'sash', num:'#ffffff'},
   gk:{shirt:'#e8e030', shorts:'#112233'}, atk:3, def:4, spd:3, tec:3, gifts:{5:'reach', 1:'fly'}},
  {id:'GRE', city:'Grecia',
   kit:{shirt:'#141414', alt:'#f2f2f2', shorts:'#141414', socks:'#141414', pattern:'solid', num:'#ffffff'},
   crest:'halves', gk:{shirt:'#e04f9a', shorts:'#111111'}, atk:3, def:3, spd:4, tec:4, gifts:{7:'fast', 10:'bend'}},
  {id:'QUE', city:'Ciudad Quesada',
   kit:{shirt:'#0e4fa8', alt:'#d22730', shorts:'#0e4fa8', socks:'#d22730', pattern:'sash', num:'#ffffff'},
   gk:{shirt:'#7a3fd0', shorts:'#112233'}, atk:3, def:3, spd:3, tec:3, gifts:{10:'bend', 4:'reach'}},
  {id:'PIT', city:'Pital',
   kit:{shirt:'#1b3a93', alt:'#ffffff', shorts:'#111111', socks:'#1b3a93', pattern:'stripes', num:'#ffffff'},
   gk:{shirt:'#d0d0d0', shorts:'#111111'}, atk:2, def:3, spd:3, tec:3, gifts:{11:'fast', 1:'fly'}},
  {id:'BEL', city:'Belén',
   kit:{shirt:'#141414', alt:'#f0b21a', shorts:'#141414', socks:'#f0b21a', pattern:'sash', num:'#f0b21a'},
   gk:{shirt:'#2fb0a0', shorts:'#111111'}, atk:2, def:3, spd:4, tec:2, gifts:{7:'fast', 5:'reach'}}
];

/* Names. What whoever plays has written goes before the one in nombres.js, and stays on his phone or computer */
const LONG={equipo:16, siglas:3, estadio:30}, CALLED={equipo:'short', siglas:'code', estadio:'ground'};          // how many letters each may have; and what it is called in a club
let mine={};                                             // club by club, only what he has changed
const cut=(s,n)=>[...s].slice(0,n).join('').trim(), bare=s=>s.toUpperCase().normalize('NFD').replace(/[^A-Z0-9 ]/g,'');          // bare: capital letters without their accents
function plain(k,v){ const s=cut(String(v===undefined?'':v).replace(/[<>&"]/g,'').replace(/\s+/g,' ').trim(),LONG[k]); return k==='siglas'?s.toUpperCase():s; }          // without what the page would take for code
function call(){
  for(const t of TEAMS){ const own=NOMBRES[t.id], m=mine[t.id]||{}; for(const k in CALLED) t[CALLED[k]]=m[k]||own[k]; t.signs=mine[t.id]?{}:own; t.men=own.jugadores;
    if(m.equipo&&!m.siglas) t.code=cut(bare(m.equipo).replace(/ /g,''),3)||own.siglas; }          // a new name brings its own three letters
}
call();
