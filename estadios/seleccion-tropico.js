/* Montaña verde y calor, para las selecciones con land: 'tropico' en src/nations.js. */
estadio({
  club: '*tropico',
  cesped: 'natural',
  lleno: 0.96,

  gradas: [
    { desde: 5, hasta: 79, pisos: [7], visita: [69, 79], letreros: ['{CLUB}', '{ESTADIO}'], muro: '{CLUB}' },
  ],
  cabeceras: [{ filas: 6 }, { filas: 6 }],
  torres: [2, 82],

  paisaje: {
    cerros: [
      { alto: [12, 26], cumbres: [[64, 46, 26, 30]], ondas: 6, rugoso: 5, tonos: ['#4f8a80', '#6fa88c'], bruma: 0.32 },
      { alto: [2, 13], ondas: 8, tonos: ['#2f7a46', '#4d9a52'], bruma: 0.08 },
    ],
    edificios: 0.15,
    casas: 0.75,
    arboles: ['palma', 'copa'],
  },
});
