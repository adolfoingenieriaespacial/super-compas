/* El de Heredia, en Santa Bárbara. Qué significa cada dato: LEEME.md, en esta misma carpeta. */
estadio({
  club: 'HER',
  ciudad: 'Santa Bárbara de Heredia',
  cesped: 'sintetico',
  lleno: 0.92,
  colores: { letras: '#f5c518' },

  gradas: [
    { desde: 12, hasta: 53, pisos: [6], techo: true, letreros: ['{CLUB}', '{ESTADIO}'], muro: '{CLUB}' },        // Oeste, la más vieja, con techo de zinc
    { desde: 57, hasta: 77, pisos: [4], escaleras: 10, visita: [66, 77] },        // y una más baja
  ],
  cabeceras: [{ filas: 4 }, { filas: 4 }],
  torres: [8, 80],

  paisaje: {                                      // cafetales en las faldas del Poás y del Barva
    cerros: [
      { alto: [18, 30], cumbres: [[76, 50, 46, 60]], ondas: 5, rugoso: 4, tonos: ['#5b8f98', '#84b3a6'], bruma: 0.4, semilla: 61 },
      { alto: [6, 20], ondas: 7, tonos: ['#3d8250', '#6ba25c'], bruma: 0.12, siembros: true, semilla: 62 },
    ],
    cultivo: 'cafe',
    casas: 0.25,
    arboles: ['copa'],
    semilla: 1,
  },
});
