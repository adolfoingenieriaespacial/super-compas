/* La liga de Costa Rica: sus diez clubes, del mismo orden en que salen en el juego. Aquí no van los nombres de los equipos ni de los jugadores, que están en nombres/costa-rica.js.
   Qué significa cada dato: LEEME.md, en la carpeta datos/. */
liga({
  nombre: 'Costa Rica',                           // sale al escoger equipo cuando hay más de una liga
  torneo: 'Torneo Apertura',                      // cómo se llama su torneo

  equipos: [
    { id: 'HER', ciudad: 'Heredia', nivel: '5544', marcas: {4:'barrida', 10:'comba'}, formacion: '4-3-3', estilo: 'presion',
      uniforme: '#e01f26 #f5c518 #e01f26 #f5c518 rayas #ffffff', portero: '#1fa85c #112233' },
    { id: 'ALA', ciudad: 'Alajuela', nivel: '5454', marcas: {1:'vuela', 7:'veloz'}, formacion: '3-4-3', estilo: 'contra',
      uniforme: '#d8232a #111111 #111111 #d8232a banda #ffffff', portero: '#39c0e8 #111111', antes: 'LDA' },
    { id: 'TIB', ciudad: 'Tibás', nivel: '4545', marcas: {1:'vuela', 10:'comba'}, formacion: '4-2-3-1', estilo: 'toque',
      uniforme: '#6d2c8f #ffffff #ffffff #6d2c8f liso #ffffff', portero: '#f2e14c #2a2a2a', antes: 'SAP' },
    { id: 'CAR', ciudad: 'Cartago', nivel: '4434', marcas: {7:'veloz', 10:'comba'}, formacion: '4-4-2', estilo: 'orden',
      uniforme: '#1c4fa3 #ffffff #1c4fa3 #ffffff rayas #ffffff', portero: '#ff7a1a #112233' },
    { id: 'PUN', ciudad: 'Puntarenas', nivel: '3343', marcas: {5:'barrida', 11:'veloz'}, formacion: '4-4-2', estilo: 'bandas',
      uniforme: '#f2751f #111111 #111111 #f2751f franjas #111111', portero: '#3fd07a #111111' },
    { id: 'SIS', ciudad: 'San Isidro', nivel: '3433', marcas: {1:'vuela', 5:'barrida'}, formacion: '5-4-1', estilo: 'cerrojo',
      uniforme: '#4fa8dc #0b3c7e #0b3c7e #4fa8dc banda #ffffff', portero: '#e8e030 #112233', antes: 'PZ' },
    { id: 'GRE', ciudad: 'Grecia', nivel: '3344', marcas: {7:'veloz', 10:'comba'}, formacion: '4-3-3', estilo: 'medio',
      uniforme: '#141414 #f2f2f2 #141414 #141414 liso #ffffff', portero: '#e04f9a #111111', escudo: 'mitades', antes: 'SPO' },
    { id: 'QUE', ciudad: 'Ciudad Quesada', nivel: '3333', marcas: {4:'barrida', 10:'comba'}, formacion: '3-5-2', estilo: 'directo',
      uniforme: '#0e4fa8 #d22730 #0e4fa8 #d22730 banda #ffffff', portero: '#7a3fd0 #112233', antes: 'SC' },
    { id: 'PIT', ciudad: 'Pital', nivel: '2333', marcas: {1:'vuela', 11:'veloz'}, formacion: '5-4-1', estilo: 'rayo',
      aviso: 'cinco atrás, y apenas la ganan buscan a {11}, que es un rayo.',
      uniforme: '#1b3a93 #ffffff #111111 #1b3a93 rayas #ffffff', portero: '#d0d0d0 #111111', antes: 'INT' },
    { id: 'BEL', ciudad: 'Belén', nivel: '2342', marcas: {5:'barrida', 7:'veloz'}, formacion: '4-4-2', estilo: 'jauria',
      uniforme: '#141414 #f0b21a #141414 #f0b21a banda #f0b21a', portero: '#2fb0a0 #111111' },
  ],
});
