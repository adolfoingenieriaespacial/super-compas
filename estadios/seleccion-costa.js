/* Una ciudad frente al mar, para las selecciones con land: 'costa' en src/nations.js. */
estadio({
  club: '*costa',
  cesped: 'natural',
  lleno: 0.95,

  gradas: [
    { desde: 14, hasta: 70, pisos: [5, 'palcos'], techo: true, palcos: [26, 58], visita: [60, 70], letreros: ['{CLUB}', '{ESTADIO}'], muro: '{CLUB}' },
  ],
  cabeceras: [{ filas: 6 }, { filas: 6 }],
  torres: [3, 81],

  paisaje: {
    mar: { alto: 26, barcos: 6 },
    cerros: [{ alto: [2, 12], cumbres: [[24, 34, 9, 12], [72, 26, 12, 16]], ondas: 7, rugoso: 4, tonos: ['#5f8f86', '#7fae98'], bruma: 0.34 }],
    edificios: 0.7,
    casas: 0.4,
    arboles: ['palma', 'copa'],
  },
});
