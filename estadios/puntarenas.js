/* Estadio Miguel «Lito» Pérez, Puntarenas: la Olla Mágica. Qué significa cada dato: LEEME.md, en esta misma carpeta. */
estadio({
  club: 'PUN',
  nombre: 'Estadio Lito Pérez',
  ciudad: 'Puntarenas',
  cesped: 'natural',
  lleno: 0.9,
  colores: { grada: '#d98a4e' },                  // el naranja con que pintaron la Oeste

  gradas: [                                       // Norte, la de sombra
    { desde: 13, hasta: 71, pisos: [6], techo: true, letreros: ['LA OLLA MÁGICA', 'PUNTARENAS'], muro: 'FUERZA NARANJA' },
  ],
  cabeceras: [{ filas: 5 }, { filas: 5, visita: true }],        // Oeste, la de la samba, y Este
  torres: [6, 78],

  paisaje: {                                      // el estero, el manglar y, al otro lado, la cordillera
    mar: { alto: 30, barcos: 5 },
    cerros: [
      { alto: [8, 22], ondas: 6, rugoso: 4, tonos: ['#6f9fba', '#94bfc6'], bruma: 0.45, semilla: 91 },
      { alto: [1, 5], ondas: 14, rugoso: 1, tonos: ['#2f7148', '#3f8352'], bruma: 0.1, semilla: 92 },
    ],
    suelo: '#d3b983',                             // la ciudad está sobre una lengua de arena
    casas: 0.35,
    arboles: ['palma'],
    semilla: 4,
  },
});
