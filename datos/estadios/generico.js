/* La cancha de los clubes que todavía no tienen su propia ficha. Toma los colores y el nombre de cada uno. */
estadio({
  club: '*',
  lleno: 0.85,

  gradas: [
    { desde: 8, hasta: 76, pisos: [6], techo: true, visita: [65, 76], letreros: ['{CLUB}'] },
  ],
  torres: [4, 80],

  paisaje: {
    cerros: [
      { alto: [16, 30], ondas: 5, tonos: ['#5f9a94', '#86b5a4'], bruma: 0.35 },
      { alto: [2, 12], ondas: 7, tonos: ['#3a8048', '#4f9a54'], bruma: 0.08 },
    ],
    casas: 0.4,
    arboles: ['copa'],
  },
});
