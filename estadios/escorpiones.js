/* Polideportivo de Belén, San Antonio de Belén. En 2026 el club juega de prestado mientras le cambian el césped: esta es su cancha.
   Qué significa cada dato: LEEME.md, en esta misma carpeta. */
estadio({
  club: 'BEL',
  nombre: 'Polideportivo de Belén',
  ciudad: 'San Antonio de Belén',
  cesped: 'sintetico',
  lleno: 0.75,
  franja: 4,
  pista: '#b4563c',                               // el Polideportivo tiene pista de atletismo; que rodee la cancha es supuesto
  colores: { letras: '#f0b21a' },

  gradas: [                                       // una sola, sin techo
    { desde: 20, hasta: 64, pisos: [5], visita: [55, 64], letreros: ['ESCORPIONES', 'POLIDEPORTIVO DE BELÉN'], muro: 'BELÉN' },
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
