/* El de San Antonio de Belén. Qué significa cada dato: LEEME.md, en esta misma carpeta. */
estadio({
  club: 'BEL',
  ciudad: 'San Antonio de Belén',
  cesped: 'sintetico',
  lleno: 0.75,
  franja: 4,
  pista: '#b4563c',                               // una pista de atletismo alrededor de la cancha
  colores: { letras: '#f0b21a' },

  gradas: [                                       // una sola, sin techo
    { desde: 20, hasta: 64, pisos: [5], visita: [55, 64], letreros: ['{CLUB}', '{ESTADIO}'], muro: '{CLUB}' },
  ],
  torres: [12, 72],

  paisaje: {
    cerros: [
      { alto: [10, 20], cumbres: [[66, 50, 18, 26], [82, 40, 14, 20]], ondas: 6, rugoso: 6, tonos: ['#5a86a4', '#88b0b8'], bruma: 0.4, semilla: 131 },
      { alto: [2, 10], ondas: 9, tonos: ['#3e8052', '#58a05e'], bruma: 0.12, semilla: 132 },
    ],
    edificios: 0.35,
    casas: 0.5,
    arboles: ['copa', 'palma'],
    semilla: 8,
  },
});
