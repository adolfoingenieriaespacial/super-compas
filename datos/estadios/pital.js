/* El de Pital de San Carlos. Qué significa cada dato: LEEME.md, en esta misma carpeta. */
estadio({
  club: 'PIT',
  ciudad: 'Pital de San Carlos',
  cesped: 'natural',
  lleno: 0.8,
  colores: { grada: '#b08d62' },                  // una gradería de madera

  gradas: [                                       // Este
    { desde: 18, hasta: 62, pisos: [4], techo: true, visita: [54, 62], letreros: ['{ESTADIO}', '{CLUB}'], muro: '{CLUB}' },
  ],
  torres: [12, 68],

  paisaje: {                                      // la llanura, los piñales y, lejos, los volcanes
    cerros: [
      { alto: [2, 8], cumbres: [[84, 26, 26, 20], [64, 18, 20, 22]], ondas: 5, rugoso: 2, tonos: ['#7ba7c0', '#a4c8cc'], bruma: 0.5, semilla: 111 },
      { alto: [0, 5], ondas: 10, rugoso: 2, tonos: ['#4d8f58', '#6ca862'], bruma: 0.18, semilla: 112 },
    ],
    cultivo: 'pina',
    casas: 0.18,
    arboles: ['copa', 'palma'],
    semilla: 6,
  },
});
