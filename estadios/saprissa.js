/* Estadio Ricardo Saprissa Aymá, San Juan de Tibás. Qué significa cada dato: LEEME.md, en esta misma carpeta. */
estadio({
  club: 'SAP',
  nombre: 'Estadio Ricardo Saprissa',
  ciudad: 'San Juan de Tibás',
  cesped: 'natural',
  lleno: 0.96,
  colores: { techo: '#f2f4f7' },

  gradas: [                                       // Oeste, la más grande: platea, dos niveles de palcos y sombra
    { desde: 2, hasta: 82, pisos: [5, 'palcos', 'palcos', 5], techo: true,
      letreros: ['LA CUEVA', 'DEPORTIVO SAPRISSA'], muro: 'SAPRISSA' },
  ],
  cabeceras: [{ filas: 7 }, { filas: 7, visita: true }],        // Sol Sur, de la Ultra Morada, y Sol Norte
  torres: [-1, 85],

  paisaje: {                                      // Tibás y, a la izquierda, los cerros de Escazú
    cerros: [
      { alto: [14, 24], cumbres: [[18, 58, 16, 24], [34, 46, 14, 26]], ondas: 6, rugoso: 6, tonos: ['#5d86a0', '#86aeb0'], bruma: 0.38, semilla: 81 },
      { alto: [2, 9], ondas: 9, tonos: ['#3f7d52', '#559a5c'], bruma: 0.12, semilla: 82 },
    ],
    edificios: 0.8,
    casas: 0.7,
    arboles: ['copa'],
    semilla: 3,
  },
});
