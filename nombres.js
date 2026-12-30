/* LOS NOMBRES REALES. Este archivo es lo que hace que esta sea la copia interna: el código es el mismo de la pública.
   JUEGO va en la portada y en lo que se comparte, y con ese nombre se guarda el avance de cada persona: si se cambia, empieza de cero. APP va debajo del ícono y en una de las vallas.

   equipo: hasta 16 letras. siglas: hasta 3, para el escudo y el marcador. estadio: hasta 30.
   letreros y muro: lo que dicen la franja de arriba y el muro de abajo de la gradería. Sin ellos, el nombre del estadio y el del equipo.
   jugadores: el once de cada club en la recta final del Apertura 2026, del 1 al 11, y debajo sus nombres completos. El número es su puesto en este juego (1 portero, 2 y 3 laterales, 4 y 5 centrales, 6, 8 y 10 mediocampo, 7 y 11 extremos, 9 delantero), no el de su camiseta.
   Hasta 10 letras: el nombre va encima del que uno maneja, y uno largo sale más apretado. Dos con el mismo apellido en un club llevan algo distinto. */
const JUEGO='Súper Compas ’26';
const APP='Súper Compas';
const OCULTA=true;                                                // para que no salga en los buscadores
const AVISO='Juego de aficionados. No tiene relación oficial con los clubes, la liga ni los jugadores.';          // va en la portada, abajo
const NOMBRES={
  HER:{ equipo:'Herediano', siglas:'HER', estadio:'Estadio Carlos Alvarado', letreros:['HEREDIANO','ESTADIO CARLOS ALVARADO'], muro:'EL TEAM',
    jugadores:['Carvajal','Quirós','Araya','Rubio','Brown','Juárez','Fuller','Cruz','Lesme','Aguilar','Bravo'] },
    // Danny Carvajal, Haxzel Quirós, Darryl Araya, Everardo Rubio, Keyner Brown, Eduardo Juárez, Keysher Fuller, Allan Cruz, Fernando Lesme, Elías Aguilar, Emerson Bravo
  ALA:{ equipo:'Alajuelense', siglas:'LDA', estadio:'Estadio Alejandro Morera Soto', letreros:['LA CATEDRAL DEL FÚTBOL','ALAJUELENSE'], muro:'LIGA DEPORTIVA ALAJUELENSE',
    jugadores:['Ortega','Piñar','Matarrita','González','Molina','Wilson','Michel','Sosa','Cisneros','Pérez','Díaz'] },
    // Washington Ortega, Fernando Piñar, Ronald Matarrita, Giancarlo González, Yeison Molina, Roan Wilson, Kenyel Michel, Yerlan Sosa, Ronaldo Cisneros, Creichel Pérez, Luis Díaz
  TIB:{ equipo:'Saprissa', siglas:'SAP', estadio:'Estadio Ricardo Saprissa', letreros:['LA CUEVA','DEPORTIVO SAPRISSA'], muro:'SAPRISSA',
    jugadores:['Madriz','Taylor','Mora','Waston','Escobar','Acuña','Gerson','Soto','Williams','Torres','Paradela'] },
    // Abraham Madriz, Gerald Taylor, Joseph Mora, Kendall Waston, Fidel Escobar, Sebastián Acuña, Gerson Torres, Andrey Soto, Newton Williams, Mariano Torres, Luis Paradela
  CAR:{ equipo:'Cartaginés', siglas:'CAR', estadio:'Estadio Fello Meza', letreros:['ESTADIO FELLO MEZA','CARTAGINÉS'], muro:'CARTAGINÉS',
    jugadores:['Briceño','Barahona','Quirós','Cordero','Mesén','Flores','Morán','López','Hernández','Villalobos','González'] },
    // Kevin Briceño, Carlos Barahona, José Luis Quirós, Randall Cordero, Diego Mesén, Luis Flores, Manuel Morán, Douglas López, Alonso Hernández, Mauricio Villalobos, José de Jesús González
  PUN:{ equipo:'Puntarenas', siglas:'PUN', estadio:'Estadio Lito Pérez', letreros:['LA OLLA MÁGICA','PUNTARENAS'], muro:'FUERZA NARANJA',
    jugadores:['Pineda','Gómez','Villalobos','Decas','Cordero','Tejeda','Castrillo','Segura','Rodríguez','Comachi','Cole'] },
    // Adonis Pineda, Kliver Gómez, Krisler Villalobos, Wesly Decas, Derek Cordero, Yeltsin Tejeda, Dariel Castrillo, Ulises Segura, Doryan Rodríguez, Lucas Comachi, Raheem Cole
  SIS:{ equipo:'Pérez Zeledón', siglas:'PZ', estadio:'Estadio Municipal', letreros:['GUERREROS DEL SUR','PÉREZ ZELEDÓN'], muro:'PÉREZ ZELEDÓN',
    jugadores:['Ajú','Rodríguez','Núñez','Fernández','Aguilar','Aguirre','Amador','Rentería','Alvarado','Porras','Sequeira'] },
    // Miguel Ajú, Rawy Rodríguez, Mauricio Núñez, William Fernández, Manuel Aguilar, Joaquín Aguirre, Axel Amador, Wilber Rentería, José Alvarado, José Alejandro Porras, Barlon Sequeira
  GRE:{ equipo:'Sporting', siglas:'SPO', estadio:'Estadio Puente de Piedra', letreros:['SPORTING FC'], muro:'SPORTING FC',
    jugadores:['Moreira','Salas','Chévez','Espinoza','Soto','Pineda','Pinto','Méndez','George','López','Carballo'] },
    // Leonel Moreira, Youstin Salas, Adrián Chévez, Kevin Espinoza, Ariel Soto, Carlos Pineda, José Mario Pinto, Josimar Méndez, Mayron George, Álex López, Renzo Carballo
  QUE:{ equipo:'San Carlos', siglas:'SC', estadio:'Estadio Carlos Ugalde', letreros:['TOROS DEL NORTE','SAN CARLOS'], muro:'SAN CARLOS',
    jugadores:['Vega','Evans','Castillo','Piedra','Agüero','Valverde','Venegas','Martínez','Vidal','Cerdas','Córdoba'] },
    // José David Vega, Jordy Evans, Gerardo Castillo, Yosel Piedra, Jean Carlo Agüero, Jefry Valverde, Jeikel Venegas, Christian Martínez, Raúl Vidal, Kenneth Cerdas, Roberto Córdoba
  PIT:{ equipo:'Inter San Carlos', siglas:'INT', estadio:'Estadio de Pital', letreros:['ESTADIO DE PITAL','INTER SAN CARLOS'], muro:'INTER SAN CARLOS',
    jugadores:['Cruz','Martínez','Rodríguez','Pérez','Ramos','Azofeifa','Bolaños','Villan','Torres','Campbell','Vega'] },
    // Aarón Cruz, Carlos Martínez, Armando Rodríguez, Juan Luis Pérez, Joel Ramos, Wilmer Azofeifa, Joseph Bolaños, Yamir Villan, Erick Torres, Joel Campbell, Randy Vega
  BEL:{ equipo:'Escorpiones', siglas:'BEL', estadio:'Polideportivo de Belén', letreros:['ESCORPIONES','POLIDEPORTIVO DE BELÉN'], muro:'BELÉN',
    jugadores:['Álvarez','Mena','Morales','Ordóñez','Morera','Muñoz','Hidalgo','Salazar','Pimpinati','Fonseca','Fernández'] }
    // Johnny Álvarez, Leandro Mena, Elián Morales, Carlos Ordóñez, Pablo Morera, Christian Muñoz, Abner Hidalgo, Emanuel Salazar, Danilo Pimpinati, Greivin Fonseca, Ian Fernández
};
