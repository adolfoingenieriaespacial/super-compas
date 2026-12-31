/* Arena, palmas y edificios, para las selecciones con land: 'desierto' en src/nations.js. */
estadio({
  club: '*desierto',
  cesped: 'natural',
  lleno: 0.94,

  gradas: [
    { desde: 2, hasta: 82, pisos: [5, 'palcos', 4], techo: true, visita: [72, 82], letreros: ['{CLUB}', '{ESTADIO}'], muro: '{CLUB}' },
  ],
  cabeceras: [{ filas: 6 }, { filas: 6 }],

  paisaje: {
    cerros: [
      { alto: [6, 18], cumbres: [[58, 28, 22, 30]], ondas: 5, rugoso: 4, tonos: ['#c39a6c', '#d6b387'], bruma: 0.36 },
      { alto: [1, 6], ondas: 9, rugoso: 1, tonos: ['#cfa46a', '#dcb980'], bruma: 0.1 },
    ],
    suelo: '#d9b97f',
    edificios: 0.6,
    casas: 0.35,
    arboles: ['palma'],
  },
});
