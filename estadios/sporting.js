/* Estadio Puente de Piedra, La Argentina de Grecia. Qué significa cada dato: LEEME.md, en esta misma carpeta. */
estadio({
  club: 'SPO',
  nombre: 'Estadio Puente de Piedra',
  ciudad: 'La Argentina de Grecia',
  cesped: 'sintetico',
  lleno: 0.72,
  colores: { grada: '#33373e' },                  // butacas

  gradas: [                                       // una sola, con el nombre del club escrito en las butacas
    { desde: 24, hasta: 64, pisos: [7], escaleras: 10, butacas: 'SPORTING', letreros: ['SPORTING FC'], muro: 'SPORTING FC' },
  ],
  cabeceras: [{}, { filas: 4, visita: true }],    // Sur, la nueva
  torres: [18, 70],
  pantalla: 76,

  paisaje: {                                      // la iglesia del pueblo está al lado de la cancha
    iglesia: 16,
    cerros: [
      { alto: [20, 32], cumbres: [[42, 48, 44, 50]], ondas: 5, rugoso: 4, tonos: ['#5f94a0', '#86b5a6'], bruma: 0.38, semilla: 121 },
      { alto: [5, 18], ondas: 8, tonos: ['#4a8a4e', '#7fae5a'], bruma: 0.1, siembros: true, semilla: 122 },
    ],
    cultivo: 'cana',
    casas: 0.35,
    arboles: ['copa'],
    semilla: 7,
  },
});
