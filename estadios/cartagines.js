/* Estadio Fello Meza, Cartago. Qué significa cada dato: LEEME.md, en esta misma carpeta. */
estadio({
  club: 'CAR',
  nombre: 'Estadio Fello Meza',
  ciudad: 'Cartago',
  cesped: 'natural',
  lleno: 0.93,
  franja: 2,                                      // la gradería queda lejos de la cancha: se pensó como estadio olímpico

  gradas: [                                       // Sombra
    { desde: 6, hasta: 78, pisos: [3, 4, 'palcos'], techo: true, palcos: [28, 56],
      letreros: ['ESTADIO FELLO MEZA', 'CARTAGINÉS'], muro: 'CARTAGINÉS' },
  ],
  cabeceras: [
    { filas: 6 },                                 // Preferencial Norte
    { filas: 6, visita: true },                   // Popular Sur
  ],
  torres: [2, 82],

  paisaje: {
    cerros: [
      { alto: [24, 36], ondas: 6, rugoso: 4, tonos: ['#6f9a9c', '#8db3ac'], bruma: 0.45, semilla: 3 },
      { alto: [4, 8], cumbres: [[55, 56, 42, 62]], tonos: ['#7d8a72', '#3f7d52', '#5c9a56'], bruma: 0.2, siembros: true, antenas: 55 },        // el Irazú
      { alto: [2, 11], ondas: 8, tonos: ['#3c7f47', '#4d9450'], bruma: 0.05, semilla: 21 },
    ],
    neblina: true,
    casas: 0.5,
    arboles: ['cipres', 'copa'],
  },
});
