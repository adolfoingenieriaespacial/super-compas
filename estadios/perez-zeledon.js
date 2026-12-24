/* Estadio Municipal de Pérez Zeledón, San Isidro de El General. Qué significa cada dato: LEEME.md, en esta misma carpeta. */
estadio({
  club: 'PZ',
  nombre: 'Estadio Municipal',
  ciudad: 'San Isidro de El General',
  cesped: 'sintetico',
  lleno: 0.8,

  gradas: [                                       // Sol
    { desde: 9, hasta: 75, pisos: [6], entradas: 3, escaleras: 5.5, visita: [64, 75],
      letreros: ['GUERREROS DEL SUR', 'PÉREZ ZELEDÓN'], muro: 'PÉREZ ZELEDÓN' },
  ],
  torres: [4, 80],

  paisaje: {                                      // la ciudad y, detrás, la cordillera de Talamanca
    cerros: [
      { alto: [33, 52], ondas: 7, rugoso: 6, tonos: ['#5f8fb4', '#86aebf'], bruma: 0.35, semilla: 31 },
      { alto: [18, 36], ondas: 8, rugoso: 5, tonos: ['#3f7f86', '#5a9b8c'], bruma: 0.2, semilla: 41 },
      { alto: [1, 15], ondas: 9, tonos: ['#2f7a4c', '#4a9a54'], bruma: 0.04, semilla: 51 },
    ],
    casas: 0.8,
    arboles: ['palma', 'copa'],
  },
});
