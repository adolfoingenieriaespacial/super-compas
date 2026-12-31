/* Una ciudad grande en terreno plano, para las selecciones con land: 'ciudad' en src/nations.js. */
estadio({
  club: '*ciudad',
  cesped: 'natural',
  lleno: 0.97,

  gradas: [
    { desde: 1, hasta: 83, pisos: [5, 'palcos', 5], techo: true, visita: [73, 83], letreros: ['{CLUB}', '{ESTADIO}'], muro: '{CLUB}' },
  ],
  cabeceras: [{ filas: 7 }, { filas: 7 }],

  paisaje: {
    cerros: [{ alto: [1, 7], ondas: 6, rugoso: 2, tonos: ['#8ca6b8', '#a9bec6'], bruma: 0.6 }],
    edificios: 1,
    casas: 0.25,
    arboles: ['copa'],
  },
});
