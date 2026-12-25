/* Plantilla: copie este archivo con otro nombre, por ejemplo liberia.js, y cambie los datos.
   Los archivos que empiezan con _ no entran al juego. Qué significa cada dato: LEEME.md, en esta misma carpeta. */
estadio({
  club: 'PUN',                                    // el código del club en src/teams.js
  nombre: 'Estadio de ejemplo',                   // sale en la toma inicial; sin nombre, no hay toma
  ciudad: 'Ciudad',
  cesped: 'natural',                              // natural o sintetico
  lleno: 0.85,                                    // qué tan lleno está, de 0.1 a 1
  franja: 0.5,                                    // metros de césped entre los anuncios y la gradería, de 0 a 8

  // Graderías de la banda del frente. Los metros van de la esquina izquierda (0) a la derecha (84); los pisos, de abajo hacia arriba.
  gradas: [
    { desde: 6, hasta: 52, pisos: [3, 3, 'palcos'], techo: true, palcos: [18, 40], letreros: ['ESTADIO DE EJEMPLO'], muro: '{CLUB}' },
    { desde: 56, hasta: 78, pisos: [4], visita: [56, 78] },
  ],

  // Lo que hay detrás de cada marco: el izquierdo y el derecho. Sin filas, se ven un muro y árboles.
  cabeceras: [{ filas: 4 }, {}],

  torres: [3, 81],                                // postes de luz, en metros

  // Lo que se ve al fondo. También puede haber mar, cultivos, edificios, una iglesia y otro color de suelo.
  paisaje: {
    cerros: [                                     // del más lejano al más cercano
      { alto: [20, 34], ondas: 6, tonos: ['#5f8fb4', '#86aebf'], bruma: 0.4 },
      { alto: [4, 14], ondas: 8, tonos: ['#3a8048', '#4f9a54'], bruma: 0.08 },
    ],
    neblina: false,
    casas: 0.5,                                   // de 0 (ninguna) a 1 (muchas)
    arboles: ['copa', 'palma'],                   // copa, cipres o palma
  },
});
