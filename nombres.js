/* LOS NOMBRES REALES. Este archivo es lo que hace que esta sea la copia interna: el código es el mismo de la pública.
   JUEGO va en la portada y en lo que se comparte, y con ese nombre se guarda el avance de cada persona: si se cambia, empieza de cero. APP va debajo del ícono y en una de las vallas.

   equipo: hasta 16 letras. siglas: hasta 3, para el escudo y el marcador. estadio: hasta 30.
   letreros y muro: lo que dicen la franja de arriba y el muro de abajo de la gradería. Sin ellos, el nombre del estadio y el del equipo. */
const JUEGO='Súper Compas ’26';
const APP='Súper Compas';
const OCULTA=true;                                                // para que no salga en los buscadores
const AVISO='Juego de aficionados. No tiene relación oficial con los clubes ni con la liga.';          // va en la portada, abajo
const NOMBRES={
  HER:{ equipo:'Herediano', siglas:'HER', estadio:'Estadio Carlos Alvarado', letreros:['HEREDIANO','ESTADIO CARLOS ALVARADO'], muro:'EL TEAM' },
  ALA:{ equipo:'Alajuelense', siglas:'LDA', estadio:'Estadio Alejandro Morera Soto', letreros:['LA CATEDRAL DEL FÚTBOL','ALAJUELENSE'], muro:'LIGA DEPORTIVA ALAJUELENSE' },
  TIB:{ equipo:'Saprissa', siglas:'SAP', estadio:'Estadio Ricardo Saprissa', letreros:['LA CUEVA','DEPORTIVO SAPRISSA'], muro:'SAPRISSA' },
  CAR:{ equipo:'Cartaginés', siglas:'CAR', estadio:'Estadio Fello Meza', letreros:['ESTADIO FELLO MEZA','CARTAGINÉS'], muro:'CARTAGINÉS' },
  PUN:{ equipo:'Puntarenas', siglas:'PUN', estadio:'Estadio Lito Pérez', letreros:['LA OLLA MÁGICA','PUNTARENAS'], muro:'FUERZA NARANJA' },
  SIS:{ equipo:'Pérez Zeledón', siglas:'PZ', estadio:'Estadio Municipal', letreros:['GUERREROS DEL SUR','PÉREZ ZELEDÓN'], muro:'PÉREZ ZELEDÓN' },
  GRE:{ equipo:'Sporting', siglas:'SPO', estadio:'Estadio Puente de Piedra', letreros:['SPORTING FC'], muro:'SPORTING FC' },
  QUE:{ equipo:'San Carlos', siglas:'SC', estadio:'Estadio Carlos Ugalde', letreros:['TOROS DEL NORTE','SAN CARLOS'], muro:'SAN CARLOS' },
  PIT:{ equipo:'Inter San Carlos', siglas:'INT', estadio:'Estadio de Pital', letreros:['ESTADIO DE PITAL','INTER SAN CARLOS'], muro:'INTER SAN CARLOS' },
  BEL:{ equipo:'Escorpiones', siglas:'BEL', estadio:'Polideportivo de Belén', letreros:['ESCORPIONES','POLIDEPORTIVO DE BELÉN'], muro:'BELÉN' }
};
