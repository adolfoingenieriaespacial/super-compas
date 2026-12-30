/* LOS NOMBRES REALES. Este archivo es lo que hace que esta sea la copia interna: el código es el mismo de la pública.
   JUEGO va en la portada y en lo que se comparte, y con ese nombre se guarda el avance de cada persona: si se cambia, empieza de cero. APP va debajo del ícono y en una de las vallas.

   equipo: hasta 16 letras. siglas: hasta 3, para el escudo y el marcador. estadio: hasta 30.
   letreros y muro: lo que dicen la franja de arriba y el muro de abajo de la gradería. Sin ellos, el nombre del estadio y el del equipo.
   jugadores: los once, del 1 al 11. Son inventados, los mismos de la copia pública. Cortos, porque el nombre va encima del que uno maneja: hasta 7 letras, y el portero 8. */
const JUEGO='Súper Compas ’26';
const APP='Súper Compas';
const OCULTA=true;                                                // para que no salga en los buscadores
const AVISO='Juego de aficionados, con jugadores inventados. No tiene relación oficial con los clubes ni con la liga.';          // va en la portada, abajo
const NOMBRES={
  HER:{ equipo:'Herediano', siglas:'HER', estadio:'Estadio Carlos Alvarado', letreros:['HEREDIANO','ESTADIO CARLOS ALVARADO'], muro:'EL TEAM',
    jugadores:['Sabas','Toño','Lorenzo','Bernabé','Moncho','Elio','Quique','Dago','Polo','Ciro','Rafa'] },
  ALA:{ equipo:'Alajuelense', siglas:'LDA', estadio:'Estadio Alejandro Morera Soto', letreros:['LA CATEDRAL DEL FÚTBOL','ALAJUELENSE'], muro:'LIGA DEPORTIVA ALAJUELENSE',
    jugadores:['Fermín','Chalo','Urías','Goyo','Tomás','Noel','Bruno','Lino','Jacobo','Milo','Isra'] },
  TIB:{ equipo:'Saprissa', siglas:'SAP', estadio:'Estadio Ricardo Saprissa', letreros:['LA CUEVA','DEPORTIVO SAPRISSA'], muro:'SAPRISSA',
    jugadores:['Macario','Güicho','Timoteo','Pancho','Roque','Cheo','Valdo','Nicanor','Lucho','Samu','Eloy'] },
  CAR:{ equipo:'Cartaginés', siglas:'CAR', estadio:'Estadio Fello Meza', letreros:['ESTADIO FELLO MEZA','CARTAGINÉS'], muro:'CARTAGINÉS',
    jugadores:['Horacio','Lencho','Ulises','Rogelio','Chema','Gaspar','Nando','Mateo','Tito','Joaco','Edo'] },
  PUN:{ equipo:'Puntarenas', siglas:'PUN', estadio:'Estadio Lito Pérez', letreros:['LA OLLA MÁGICA','PUNTARENAS'], muro:'FUERZA NARANJA',
    jugadores:['Onel','Camilo','Nazario','Fico','Medardo','Santi','Tavo','Gero','Beto','Dimas','Román'] },
  SIS:{ equipo:'Pérez Zeledón', siglas:'PZ', estadio:'Estadio Municipal', letreros:['GUERREROS DEL SUR','PÉREZ ZELEDÓN'], muro:'PÉREZ ZELEDÓN',
    jugadores:['Valente','Chus','Pascual','Tadeo','Rufino','Lázaro','Gabo','Memo','Nacho','Simón','Fabio'] },
  GRE:{ equipo:'Sporting', siglas:'SPO', estadio:'Estadio Puente de Piedra', letreros:['SPORTING FC'], muro:'SPORTING FC',
    jugadores:['Trino','Pepe','Donato','Marcial','Cundo','Saúl','Guille','Lalo','Juancho','Nico','Ramiro'] },
  QUE:{ equipo:'San Carlos', siglas:'SC', estadio:'Estadio Carlos Ugalde', letreros:['TOROS DEL NORTE','SAN CARLOS'], muro:'SAN CARLOS',
    jugadores:['Zenón','Paco','Félix','Chente','Hilario','Tulio','Maxi','Rufo','Nolasco','Luca','Otto'] },
  PIT:{ equipo:'Inter San Carlos', siglas:'INT', estadio:'Estadio de Pital', letreros:['ESTADIO DE PITAL','INTER SAN CARLOS'], muro:'INTER SAN CARLOS',
    jugadores:['Quintín','Gonza','Teófilo','Plácido','Cirilo','Mauro','Ivo','Sixto','Beltrán','Nano','Eladio'] },
  BEL:{ equipo:'Escorpiones', siglas:'BEL', estadio:'Polideportivo de Belén', letreros:['ESCORPIONES','POLIDEPORTIVO DE BELÉN'], muro:'BELÉN',
    jugadores:['Zacarías','Eliseo','Pastor','Tello','Genaro','Liborio','Rómulo','Modesto','Chepe','Abel','Fausto'] }
};
