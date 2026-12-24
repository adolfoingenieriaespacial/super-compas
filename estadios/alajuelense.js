/* Estadio Alejandro Morera Soto, Alajuela. Qué significa cada dato: LEEME.md, en esta misma carpeta. */
estadio({
  club: 'LDA',
  nombre: 'Estadio Alejandro Morera Soto',
  ciudad: 'Alajuela',
  cesped: 'natural',
  lleno: 0.95,

  gradas: [                                       // Este: dos pisos, y paneles solares en el techo
    { desde: 5, hasta: 79, pisos: [5, 'palcos', 5], techo: 'solar', palcos: [26, 58], visita: [70, 79],
      letreros: ['LA CATEDRAL DEL FÚTBOL', 'ALAJUELENSE'], muro: 'LIGA DEPORTIVA ALAJUELENSE' },
  ],
  cabeceras: [{ filas: 7 }, { filas: 7 }],        // Norte y Sur
  torres: [2, 82],                                // los postes están en las esquinas

  paisaje: {
    cerros: [
      { alto: [22, 38], cumbres: [[30, 52, 40, 50]], ondas: 5, rugoso: 4, tonos: ['#6491a8', '#8ab4b4'], bruma: 0.42, semilla: 71 },
      { alto: [4, 14], ondas: 8, tonos: ['#3c8050', '#4f9a58'], bruma: 0.1, semilla: 72 },
    ],
    edificios: 0.35,
    casas: 0.8,
    arboles: ['copa', 'palma'],
    semilla: 2,
  },
});
