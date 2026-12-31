/* Tierra clara, olivos y cipreses, para las selecciones con land: 'seco' en src/nations.js. */
estadio({
  club: '*seco',
  cesped: 'natural',
  lleno: 0.96,

  gradas: [
    { desde: 2, hasta: 82, pisos: [4, 5], techo: true, visita: [72, 82], letreros: ['{CLUB}', '{ESTADIO}'], muro: '{CLUB}' },
  ],
  cabeceras: [{ filas: 7 }, { filas: 7 }],
  torres: [-1, 85],

  paisaje: {
    cerros: [
      { alto: [8, 20], cumbres: [[70, 34, 20, 26]], ondas: 6, rugoso: 4, tonos: ['#8f9c8a', '#a9ad8e'], bruma: 0.4 },
      { alto: [2, 9], ondas: 8, tonos: ['#7d8a52', '#a39a62'], bruma: 0.1, siembros: true },
    ],
    suelo: '#b3a56c',
    edificios: 0.55,
    casas: 0.6,
    arboles: ['cipres', 'copa'],
  },
});
