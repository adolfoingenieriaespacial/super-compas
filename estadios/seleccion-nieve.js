/* Un pueblo al pie de la cordillera nevada, para las selecciones con land: 'nieve' en src/nations.js. */
estadio({
  club: '*nieve',
  cesped: 'natural',
  lleno: 0.92,

  gradas: [
    { desde: 12, hasta: 72, pisos: [4, 3], techo: true, visita: [62, 72], letreros: ['{CLUB}', '{ESTADIO}'], muro: '{CLUB}' },
  ],
  cabeceras: [{ filas: 5 }, { filas: 5 }],
  torres: [4, 80],

  paisaje: {
    cerros: [
      { alto: [26, 44], cumbres: [[42, 76, 13, 16], [60, 62, 10, 15], [20, 58, 12, 12]], ondas: 7, rugoso: 9, tonos: ['#f6f9fc', '#cbd7e2', '#8fa5b6', '#7793a0'], bruma: 0.2 },
      { alto: [4, 16], ondas: 7, tonos: ['#3d7a52', '#64a062'], bruma: 0.1, siembros: true },
    ],
    casas: 0.7,
    iglesia: 14,
    arboles: ['cipres', 'copa'],
  },
});
