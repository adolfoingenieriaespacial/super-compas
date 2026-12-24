/* Estadio Carlos Ugalde Álvarez, Ciudad Quesada. Qué significa cada dato: LEEME.md, en esta misma carpeta. */
estadio({
  club: 'SC',
  nombre: 'Estadio Carlos Ugalde',
  ciudad: 'Ciudad Quesada',
  cesped: 'sintetico',
  lleno: 0.86,
  colores: { grada: ['#b8484c', '#4a6fae'] },     // las graderías llevan el rojo y el azul del club

  gradas: [                                       // Este
    { desde: 10, hasta: 74, pisos: [6], visita: [63, 74], letreros: ['TOROS DEL NORTE', 'SAN CARLOS'], muro: 'SAN CARLOS' },
  ],
  cabeceras: [{ filas: 5 }, { filas: 5 }],        // Norte y Sur: hay gradería en los cuatro lados
  torres: [5, 79],

  paisaje: {                                      // la montaña que baja a la llanura, siempre verde y con neblina
    cerros: [
      { alto: [22, 34], cumbres: [[80, 60, 40, 44]], ondas: 6, rugoso: 5, tonos: ['#4f8a86', '#6aa58c'], bruma: 0.28, semilla: 101 },
      { alto: [8, 26], ondas: 8, rugoso: 4, tonos: ['#2f7a4a', '#4b9a55'], bruma: 0.08, semilla: 102 },
    ],
    neblina: true,
    edificios: 0.12,
    casas: 0.6,
    arboles: ['copa', 'palma'],
    semilla: 5,
  },
});
