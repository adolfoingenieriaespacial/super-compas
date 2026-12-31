/* Agua fría y montañas nevadas, para las selecciones con land: 'fiordo' en src/nations.js. */
estadio({
  club: '*fiordo',
  cesped: 'natural',
  lleno: 0.93,

  gradas: [
    { desde: 16, hasta: 68, pisos: [5, 'palcos'], techo: true, palcos: [28, 56], visita: [58, 68], letreros: ['{CLUB}', '{ESTADIO}'], muro: '{CLUB}' },
  ],
  cabeceras: [{ filas: 5 }, { filas: 5 }],
  torres: [5, 79],

  paisaje: {
    mar: { alto: 22, barcos: 3 },
    cerros: [
      { alto: [14, 32], cumbres: [[30, 58, 13, 17], [66, 50, 15, 13]], ondas: 7, rugoso: 8, tonos: ['#f4f7fa', '#a9bdcc', '#6d8a99', '#56788a'], bruma: 0.24 },
      { alto: [1, 9], ondas: 10, tonos: ['#2f6350', '#417a5c'], bruma: 0.1 },
    ],
    edificios: 0.2,
    casas: 0.6,
    arboles: ['cipres'],
  },
});
