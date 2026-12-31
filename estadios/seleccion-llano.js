/* Tierra plana y verde, para las selecciones con land: 'llano' en src/nations.js. */
estadio({
  club: '*llano',
  cesped: 'natural',
  lleno: 0.94,

  gradas: [
    { desde: 4, hasta: 80, pisos: [4, 'palcos', 3], techo: true, palcos: [20, 64], visita: [70, 80], letreros: ['{CLUB}', '{ESTADIO}'], muro: '{CLUB}' },
  ],
  cabeceras: [{ filas: 6 }, { filas: 6 }],
  torres: [1, 83],

  paisaje: {
    cerros: [
      { alto: [1, 6], ondas: 5, rugoso: 1, tonos: ['#7fa9a4', '#98bda9'], bruma: 0.45 },
      { alto: [0, 4], ondas: 11, rugoso: 2, tonos: ['#3f7f48', '#5a9a54'], bruma: 0.12 },
    ],
    edificios: 0.25,
    casas: 0.55,
    iglesia: 72,
    arboles: ['copa'],
  },
});
