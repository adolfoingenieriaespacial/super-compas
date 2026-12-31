/* Una ciudad alta entre montañas secas con nieve arriba, para las selecciones con land: 'altiplano' en src/nations.js. */
estadio({
  club: '*altiplano',
  cesped: 'natural',
  lleno: 0.95,

  gradas: [
    { desde: 3, hasta: 81, pisos: [5, 4], visita: [71, 81], letreros: ['{CLUB}', '{ESTADIO}'], muro: '{CLUB}' },
  ],
  cabeceras: [{ filas: 7 }, { filas: 7 }],
  torres: [0, 84],

  paisaje: {
    cerros: [
      { alto: [20, 34], cumbres: [[36, 70, 17, 21], [78, 60, 14, 18]], ondas: 6, rugoso: 7, tonos: ['#f2f5f8', '#b9c3cc', '#8a8f95', '#a29a8c'], bruma: 0.22 },
      { alto: [6, 20], ondas: 7, rugoso: 4, tonos: ['#93805f', '#a8956f'], bruma: 0.12 },
    ],
    suelo: '#93906a',
    edificios: 0.35,
    casas: 1,
    arboles: ['copa'],
  },
});
