/* Llanura seca con pocos árboles, para las selecciones con land: 'sabana' en src/nations.js. */
estadio({
  club: '*sabana',
  cesped: 'natural',
  lleno: 0.95,

  gradas: [
    { desde: 6, hasta: 78, pisos: [4, 4], techo: true, visita: [68, 78], letreros: ['{CLUB}', '{ESTADIO}'], muro: '{CLUB}' },
  ],
  cabeceras: [{ filas: 6 }, { filas: 6 }],
  torres: [2, 82],

  paisaje: {
    cerros: [
      { alto: [3, 12], cumbres: [[40, 22, 20, 24]], ondas: 5, rugoso: 3, tonos: ['#8d9a86', '#a8a886'], bruma: 0.42 },
      { alto: [0, 4], ondas: 9, rugoso: 1, tonos: ['#8a8d4e', '#a9a05a'], bruma: 0.1 },
    ],
    suelo: '#b0a05a',
    edificios: 0.3,
    casas: 0.35,
    arboles: ['copa'],
  },
});
