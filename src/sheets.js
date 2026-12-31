/* ---------- 1. WHAT THE GAME IS PLAYED WITH ----------
   Whatever can be added or changed without touching how it is played is in two folders outside this one, and nothing in src/ names any of it:
     datos/    leagues and their clubs, national teams, grounds, ways to line up and to play, matches to rescue, hoardings. The same in every copy of the game
     nombres/  what the game, the clubs, their grounds and their men are called. Each copy has its own
   Every file there hands in its sheets with one of these words. What goes in each sheet is told in datos/LEEME.md; that they are well filled in, by datos/_revisa.js, before the game is put together.
   build.py puts all those files in here, each group in the order of its names, right after this one; and teams.js turns them into what the rest of the game uses. */
const SHEETS={juego:null, ligas:[], zonas:[], nombres:{}, estadios:{}, formaciones:{}, estilos:{}, rescates:[], vallas:[]};
const WORDS={
  juego(s){ SHEETS.juego=s; },
  liga(s){ SHEETS.ligas.push(s); },
  zona(s){ SHEETS.zonas.push(s); },
  nombres(l){ for(const id in l) SHEETS.nombres[id]=Array.isArray(l[id])?{jugadores:l[id]}:l[id]; },          // of a national team, the men are enough
  estadio(s){ SHEETS.estadios[s.club]=s; },
  formacion(nombre,dice,puestos,mas){ SHEETS.formaciones[nombre]={dice,puestos,...mas}; },
  estilo(id,juega,avisos){ SHEETS.estilos[id]={juega,avisos}; },
  rescate(s){ SHEETS.rescates.push(s); },
  vallas(l){ SHEETS.vallas=l; }
};
