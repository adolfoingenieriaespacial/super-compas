/* El de Costa Rica, en La Sabana. Qué significa cada dato: LEEME.md, en esta misma carpeta. */
estadio({
  club: 'crc',
  ciudad: 'San José',
  cesped: 'natural',
  lleno: 0.98,
  franja: 4,
  pista: '#b4563c',                               // la pista de atletismo
  colores: { muro: '#c8202f', techo: '#eef1f4', grada: ['#c8202f', '#1c3f94', '#c8202f'] },

  gradas: [                                       // dos pisos con palcos en medio, y el techo blanco
    { desde: -2, hasta: 86, pisos: [5, 'palcos', 5], techo: true, visita: [76, 86],
      letreros: ['{ESTADIO}', '{CLUB}'], muro: '{CLUB}' },
  ],
  cabeceras: [{ filas: 7 }, { filas: 7 }],

  paisaje: {                                      // los edificios de La Sabana y, detrás, los cerros de Escazú
    cerros: [
      { alto: [16, 26], cumbres: [[28, 60, 18, 26], [46, 48, 16, 22]], ondas: 6, rugoso: 6, tonos: ['#5d86a0', '#86aeb0'], bruma: 0.36, semilla: 161 },
      { alto: [2, 9], ondas: 9, tonos: ['#3f7d52', '#559a5c'], bruma: 0.1, semilla: 162 },
    ],
    edificios: 1,
    casas: 0.35,
    arboles: ['copa', 'cipres'],
    semilla: 9,
  },
});
