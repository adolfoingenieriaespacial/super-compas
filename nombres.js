/* LOS NOMBRES REALES. Este archivo es lo que hace que esta sea la copia interna: el código es el mismo de la pública.
   JUEGO va en la portada y en lo que se comparte, y con ese nombre se guarda el avance de cada persona: si se cambia, empieza de cero. APP va debajo del ícono y en una de las vallas.

   equipo: hasta 16 letras. siglas: hasta 3, para el escudo y el marcador. estadio: hasta 30.
   letreros y muro: lo que dicen la franja de arriba y el muro de abajo de la gradería. Sin ellos, el nombre del estadio y el del equipo.
   jugadores: el once de cada club en la recta final del Apertura 2026, del 1 al 11, y debajo sus nombres completos. El número es su puesto en este juego (1 portero, 2 y 3 laterales, 4 y 5 centrales, 6, 8 y 10 mediocampo, 7 y 11 extremos, 9 delantero), no el de su camiseta.
   Hasta 12 letras: el nombre va encima del que uno maneja, y uno largo sale más apretado. Dos con el mismo apellido en un club llevan algo distinto. */
const JUEGO='Súper Compas ’26';
const APP='Súper Compas';
const OCULTA=true;                                                // para que no salga en los buscadores
const AVISO='Juego de aficionados. No tiene relación oficial con los clubes, las selecciones, las ligas ni los jugadores.';          // va en la portada, abajo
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
/* Las selecciones: los once de cada una, del 1 al 11 por su puesto en este juego, y debajo sus nombres completos. Los países están en src/nations.js, porque se llaman igual en las dos copias.
   Las 29 que fueron al Mundial 2026 llevan a los que más jugaron ahí, según sus alineaciones (GitHub: mominullptr/FIFA-World-Cup-2026-Dataset). Costa Rica, a los que empezaron contra Ecuador y Argentina en noviembre de 2026 (La Nación, El Mundo CR, Everardo Herrera).
   Las otras 18, a los de su última convocatoria de 2026 (Wikipedia en inglés, la página de cada selección; Camerún, Nigeria y Zambia, la Copa África de fin de 2025). */
const SELECCIONES={
  // Norte, Centro y Oceanía
  CRC:['Sequeira','Myrie','Salazar','Vargas','Calvo','Borges','Mora','Soto','Ugalde','Méndez','Alcócer'],  // Costa Rica
    // Patrick Sequeira, Kenay Myrie, Aarón Salazar, Juan Pablo Vargas, Francisco Calvo, Celso Borges, Carlos Mora, Andrey Soto, Manfred Ugalde, Josimar Méndez, Josimar Alcócer
  MEX:['Rangel','Sánchez','Gallardo','Montes','Vásquez','Lira','Alvarado','Romo','Jiménez','Mora','Quiñones'],  // México
    // Raúl Rangel, Jorge Sánchez, Jesús Gallardo, César Montes, Johan Vásquez, Érik Lira, Roberto Alvarado, Luis Romo, Raúl Jiménez, Gilberto Mora, Julián Quiñones
  USA:['Freese','Dest','Robinson','Ream','Freeman','Richards','Tillman','Adams','Balogun','McKennie','Pulisic'],  // Estados Unidos
    // Matt Freese, Sergiño Dest, Antonee Robinson, Tim Ream, Alex Freeman, Chris Richards, Malik Tillman, Tyler Adams, Folarin Balogun, Weston McKennie, Christian Pulisic
  CAN:['Crépeau','Johnston','Laryea','Cornelius','Bombito','Eustáquio','Buchanan','Saliba','David','Koné','Ahmed'],  // Canadá
    // Maxime Crépeau, Alistair Johnston, Richie Laryea, Derek Cornelius, Moïse Bombito, Stephen Eustáquio, Tajon Buchanan, Nathan Saliba, Jonathan David, Ismaël Koné, Ali Ahmed
  HON:['Menjívar','Sacaza','Rosales','Maldonado','Martínez','Flores','Rivas','Arriaga','Figueroa','Rodríguez','Palma'],  // Honduras
    // Edrick Menjívar, Cristopher Sacaza, Joseph Rosales, Denil Maldonado, Julián Martínez, Deiby Flores, Rigoberto Rivas, Kervin Arriaga, Keyrol Figueroa, Edwin Rodríguez, Luis Palma
  SLV:['González','Sibrián','Valladares','Cruz','Clavel','Martínez','Pérez','Cerritos','Gil','Osorio','Henríquez'],  // El Salvador
    // Mario González, Julio Sibrián, Diego Valladares, Jorge Cruz, Adán Clavel, Christian Martínez, Joshua Pérez, Alexis Cerritos, Brayan Gil, Harold Osorio, Jairo Henríquez
  AUS:['Beach','Italiano','Bos','Souttar','Circati','Burgess','Volpato',"O'Neill",'Touré','Metcalfe','Irankunda'],  // Australia
    // Patrick Beach, Jacob Italiano, Jordan Bos, Harry Souttar, Alessandro Circati, Cameron Burgess, Cristian Volpato, Aiden O'Neill, Mohamed Touré, Connor Metcalfe, Nestory Irankunda
  NZL:['Crocombe','Payne','Cacace','Boxall','Surman','Bell','McCowatt','Stamenic','Wood','Singh','Just'],  // Nueva Zelanda
    // Max Crocombe, Tim Payne, Liberato Cacace, Michael Boxall, Finn Surman, Joe Bell, Callum McCowatt, Marko Stamenic, Chris Wood, Sarpreet Singh, Elijah Just

  // Sudamérica
  BRA:['Alisson','Danilo','Douglas','Gabriel','Marquinhos','Casemiro','Raphinha','Guimarães','Cunha','Paquetá','Vinícius'],  // Brasil
    // Alisson Becker, Danilo, Douglas Santos, Gabriel Magalhães, Marquinhos, Casemiro, Raphinha, Bruno Guimarães, Matheus Cunha, Lucas Paquetá, Vinícius Júnior
  ARG:['Martínez','Molina','Tagliafico','Lisandro','Romero','Fernández','De Paul','Mac Allister','Álvarez','Messi','Almada'],  // Argentina
    // Emiliano Martínez, Nahuel Molina, Nicolás Tagliafico, Lisandro Martínez, Cristian Romero, Enzo Fernández, Rodrigo De Paul, Alexis Mac Allister, Julián Álvarez, Lionel Messi, Thiago Almada
  URU:['Muslera','Varela','Sanabria','Cáceres','Olivera','Ugarte','Canobbio','Valverde','Núñez','Bentancur','Araújo'],  // Uruguay
    // Fernando Muslera, Guillermo Varela, Juan Manuel Sanabria, Sebastián Cáceres, Mathías Olivera, Manuel Ugarte, Agustín Canobbio, Federico Valverde, Darwin Núñez, Rodrigo Bentancur, Maximiliano Araújo
  COL:['Vargas','Muñoz','Mojica','Lucumí','Sánchez','Lerma','Arias','Puerta','Suárez','James','Díaz'],  // Colombia
    // Camilo Vargas, Daniel Muñoz, Johan Mojica, Jhon Lucumí, Davinson Sánchez, Jefferson Lerma, Jhon Arias, Gustavo Puerta, Luis Suárez, James Rodríguez, Luis Díaz
  ECU:['Galíndez','Preciado','Estupiñán','Pacho','Ordóñez','Hincapié','Vite','Caicedo','Valencia','Plata','Yeboah'],  // Ecuador
    // Hernán Galíndez, Ángelo Preciado, Pervis Estupiñán, Willian Pacho, Joel Ordóñez, Piero Hincapié, Pedro Vite, Moisés Caicedo, Enner Valencia, Gonzalo Plata, John Yeboah
  PAR:['Gill','Cáceres','Alonso','Alderete','Gómez','Cubas','Almirón','Galarza','Ávalos','D. Gómez','Enciso'],  // Paraguay
    // Orlando Gill, Juan José Cáceres, Júnior Alonso, Omar Alderete, Gustavo Gómez, Andrés Cubas, Miguel Almirón, Matías Galarza, Gabriel Ávalos, Diego Gómez, Julio Enciso
  BOL:['Lampe','Medina','Fernández','Haquín','Morales','Cuéllar','Paniagua','Villamíl','Monteiro','Vaca','Terceros'],  // Bolivia
    // Carlos Lampe, Diego Medina, Roberto Fernández, Luis Haquín, Efraín Morales, Héctor Cuéllar, Miguel Paniagua, Gabriel Villamíl, Enzo Monteiro, Ramiro Vaca, Miguel Terceros
  PER:['Gallese','Sonne','López','Garcés','Araujo','Cartagena','Carrillo','Yotún','Lapadula','Vilca','Grimaldo'],  // Perú
    // Pedro Gallese, Oliver Sonne, Marcos López, Renzo Garcés, Miguel Araujo, Wilder Cartagena, André Carrillo, Yoshimar Yotún, Gianluca Lapadula, Rodrigo Vilca, Joao Grimaldo

  // Europa A
  ITA:['Donnarumma','Di Lorenzo','Dimarco','Bastoni','Scalvini','Tonali','Politano','Barella','Kean','Raspadori','Chiesa'],  // Italia
    // Gianluigi Donnarumma, Giovanni Di Lorenzo, Federico Dimarco, Alessandro Bastoni, Giorgio Scalvini, Sandro Tonali, Matteo Politano, Nicolò Barella, Moise Kean, Giacomo Raspadori, Federico Chiesa
  ENG:['Pickford','Spence',"O'Reilly",'Guéhi','Konsa','Rice','Saka','Anderson','Kane','Bellingham','Gordon'],  // Inglaterra
    // Jordan Pickford, Djed Spence, Nico O'Reilly, Marc Guéhi, Ezri Konsa, Declan Rice, Bukayo Saka, Elliot Anderson, Harry Kane, Jude Bellingham, Anthony Gordon
  ESP:['Simón','Porro','Cucurella','Laporte','Cubarsí','Rodri','Yamal','Pedri','Oyarzabal','Olmo','Baena'],  // España
    // Unai Simón, Pedro Porro, Marc Cucurella, Aymeric Laporte, Pau Cubarsí, Rodri, Lamine Yamal, Pedri, Mikel Oyarzabal, Dani Olmo, Álex Baena
  NED:['Verbruggen','Dumfries','Van de Ven','Van Dijk','Van Hecke','De Jong','Malen','Gravenberch','Brobbey','Reijnders','Gakpo'],  // Países Bajos
    // Bart Verbruggen, Denzel Dumfries, Micky van de Ven, Virgil van Dijk, Jan Paul van Hecke, Frenkie de Jong, Donyell Malen, Ryan Gravenberch, Brian Brobbey, Tijjani Reijnders, Cody Gakpo
  SUI:['Kobel','Widmer','Rodríguez','Elvedi','Akanji','Xhaka','Ndoye','Freuler','Embolo','Rieder','Vargas'],  // Suiza
    // Gregor Kobel, Silvan Widmer, Ricardo Rodríguez, Nico Elvedi, Manuel Akanji, Granit Xhaka, Dan Ndoye, Remo Freuler, Breel Embolo, Fabian Rieder, Rubén Vargas
  NOR:['Nyland','Ryerson','Wolfe','Heggem','Ajer','Berge','Sørloth','Berg','Haaland','Ødegaard','Nusa'],  // Noruega
    // Ørjan Nyland, Julian Ryerson, David Møller Wolfe, Torbjørn Heggem, Kristoffer Ajer, Sander Berge, Alexander Sørloth, Patrick Berg, Erling Haaland, Martin Ødegaard, Antonio Nusa
  TUR:['Çakir','Çelik','Kadioglu','Bardakci','Demiral','Çalhanoglu','Yilmaz','Kökçü','Aktürkoglu','Güler','Yildiz'],  // Turquía
    // Ugurcan Çakir, Zeki Çelik, Ferdi Kadioglu, Abdülkerim Bardakci, Merih Demiral, Hakan Çalhanoglu, Baris Alper Yilmaz, Orkun Kökçü, Kerem Aktürkoglu, Arda Güler, Kenan Yildiz
  IRL:['Kelleher','Coleman','Manning',"O'Shea",'Collins','Molumby','Ogbene','Knight','Parrott','Azaz','Szmodics'],  // Irlanda
    // Caoimhín Kelleher, Séamus Coleman, Ryan Manning, Dara O'Shea, Nathan Collins, Jayson Molumby, Chiedozie Ogbene, Jason Knight, Troy Parrott, Finn Azaz, Sammie Szmodics

  // Europa B
  GER:['Neuer','Kimmich','Brown','Rüdiger','Tah','Pavlovic','Sané','Nmecha','Havertz','Musiala','Wirtz'],  // Alemania
    // Manuel Neuer, Joshua Kimmich, Nathaniel Brown, Antonio Rüdiger, Jonathan Tah, Aleksandar Pavlovic, Leroy Sané, Felix Nmecha, Kai Havertz, Jamal Musiala, Florian Wirtz
  FRA:['Maignan','Koundé','Digne','Upamecano','Saliba','Tchouaméni','Dembélé','Rabiot','Mbappé','Olise','Doué'],  // Francia
    // Mike Maignan, Jules Koundé, Lucas Digne, Dayot Upamecano, William Saliba, Aurélien Tchouaméni, Ousmane Dembélé, Adrien Rabiot, Kylian Mbappé, Michael Olise, Désiré Doué
  BUL:['Naumov','Turitsov','Velkovski','Antov','Petrov','Gruev','Petkov','Kraev','Iliev','Chochev','Minchev'],  // Bulgaria
    // Daniel Naumov, Valentin Turitsov, Dimitar Velkovski, Valentin Antov, Hristiyan Petrov, Ilia Gruev, Marin Petkov, Andrian Kraev, Iliyan Iliev, Ivaylo Chochev, Georgi Minchev
  SWE:['Nordfeldt','Bernhardsson','Gudmundsson','Hien','Lagerbielke','Lindelöf','Elanga','Ayari','Gyökeres','Bergvall','Isak'],  // Suecia
    // Kristoffer Nordfeldt, Alexander Bernhardsson, Gabriel Gudmundsson, Isak Hien, Gustaf Lagerbielke, Victor Lindelöf, Anthony Elanga, Yasin Ayari, Viktor Gyökeres, Lucas Bergvall, Alexander Isak
  RUS:['Safonov','Silyanov','Krugovoy','Diveev','Osipenko','Oblyakov','Miranchuk','Glebov','Tyukavin','Golovin','Sadulaev'],  // Rusia
    // Matvey Safonov, Aleksandr Silyanov, Danil Krugovoy, Igor Diveev, Maksim Osipenko, Ivan Oblyakov, Aleksey Miranchuk, Danil Glebov, Konstantin Tyukavin, Aleksandr Golovin, Lechi Sadulaev
  GRE:['Vlachodimos','Rota','Tsimikas','Koulierakis','Mavropanos','Kourbelis','Masouras','Zafeiris','Pavlidis','Bakasetas','Tzolis'],  // Grecia
    // Odysseas Vlachodimos, Lazaros Rota, Kostas Tsimikas, Konstantinos Koulierakis, Konstantinos Mavropanos, Dimitris Kourbelis, Giorgos Masouras, Christos Zafeiris, Vangelis Pavlidis, Anastasios Bakasetas, Christos Tzolis
  BEL:['Courtois','Castagne','De Cuyper','Ngoy','Mechele','Raskin','Trossard','Tielemans','Lukaku','De Bruyne','Doku'],  // Bélgica
    // Thibaut Courtois, Timothy Castagne, Maxim De Cuyper, Nathan Ngoy, Brandon Mechele, Nicolas Raskin, Leandro Trossard, Youri Tielemans, Romelu Lukaku, Kevin De Bruyne, Jérémy Doku
  ROU:['Radu','Ratiu','Bancu','Burca','Dragusin','Marin','Man','Stanciu','Dragus','Hagi','Mihaila'],  // Rumania
    // Ionut Radu, Andrei Ratiu, Nicusor Bancu, Andrei Burca, Radu Dragusin, Razvan Marin, Dennis Man, Nicolae Stanciu, Denis Dragus, Ianis Hagi, Valentin Mihaila

  // Asia
  KOR:['Seung-gyu','Seol','Tae-seok','Min-jae','Han-beom','Gi-hyuk','Kang-in','In-beom','Son','Jae-sung','Hee-chan'],  // Corea del Sur
    // Kim Seung-gyu, Seol Young-woo, Lee Tae-seok, Kim Min-jae, Lee Han-beom, Lee Gi-hyuk, Lee Kang-in, Hwang In-beom, Son Heung-min, Lee Jae-sung, Hwang Hee-chan
  JPN:['Suzuki','Sugawara','Nakamura','Ito','Tomiyasu','Taniguchi','Doan','Kamada','Ueda','Kubo','Maeda'],  // Japón
    // Zion Suzuki, Yukinari Sugawara, Keito Nakamura, Hiroki Ito, Takehiro Tomiyasu, Shogo Taniguchi, Ritsu Doan, Daichi Kamada, Ayase Ueda, Takefusa Kubo, Daizen Maeda
  KSA:['Al-Owais','Abdulhamid','Al-Harbi','Al-Tambakti','Al-Amri','Al-Khaibari','Mandash','Kanno','Al-Buraikan','Al-Juwayr','Al-Dawsari'],  // Arabia Saudita
    // Mohammed Al-Owais, Saud Abdulhamid, Moteb Al-Harbi, Hassan Al-Tambakti, Abdulelah Al-Amri, Abdullah Al-Khaibari, Sultan Mandash, Mohamed Kanno, Firas Al-Buraikan, Musab Al-Juwayr, Salem Al-Dawsari
  TPE:['Huang','Ruei','Tiao','Ting-yang','Baudelet','Chun-ching','Yao-hsing','Po-liang','Kouamé','Estévez','Hao-wei'],  // China Taipéi
    // Huang Chiu-lin, Wang Ruei, Christopher Tiao, Chen Ting-yang, Baudelet, Wu Chun-ching, Yu Yao-hsing, Chen Po-liang, Ange Kouamé, Emilio Estévez, Chen Hao-wei
  CHN:['Yan','Hu','Liu Yang','Jiang','Browning','Wang','Xie','Wu Xi','Zhang','Serginho','Lin'],  // China
    // Yan Junling, Hu Hetao, Liu Yang, Jiang Shenglong, Tyias Browning, Wang Shangyuan, Xie Wenneng, Wu Xi, Zhang Yuning, Serginho, Lin Liangming
  IRN:['Beiranvand','Rezaeian','Mohammadi','Nemati','Khalilzadeh','Kanaani','Ghorbani','Ezatolahi','Taremi','Ghoddos','Mohebi'],  // Irán
    // Alireza Beiranvand, Ramin Rezaeian, Milad Mohammadi, Ali Nemati, Shojae Khalilzadeh, Hossein Kanaanizadegan, Mohammad Ghorbani, Saeid Ezatolahi, Mehdi Taremi, Saman Ghoddos, Mohammad Mohebi
  HKG:['Tse','Yue','Shinichi','Vas Núñez','Gerbig','Tan','Everton','Wu','Orr','Juninho','Sun'],  // Hong Kong
    // Tse Ka Wing, Yue Tze Nam, Shinichi Chan, Vas Núñez, Oliver Gerbig, Tan Chun Lok, Everton Camargo, Wu Chun Ming, Matt Orr, Juninho, Sun Ming Him
  UAE:['Eisa','Zayed','Canedo','Al Hammadi','Autonne','Faiz','Harib','Hamad','Adil','Lima','Al-Ghassani'],  // Emiratos Árabes
    // Khalid Eisa, Sultan Zayed, Rúben Canedo, Khalifa Al Hammadi, Kouame Autonne, Isam Faiz, Abdalla Harib, Abdulla Hamad, Sultan Adil, Fábio Lima, Yahya Al-Ghassani

  // África
  CMR:['Epassy','Tchamadeu','Nouhou','Wooh','Boyomo','Baleba','Bassogog','Onana','Magri','Mbeumo','Nkoudou'],  // Camerún
    // Devis Epassy, Junior Tchamadeu, Nouhou Tolo, Christopher Wooh, Flavien Boyomo, Carlos Baleba, Christian Bassogog, Jean Onana, Frank Magri, Bryan Mbeumo, Georges-Kévin Nkoudou
  MAR:['Bounou','Hakimi','Mazraoui','Diop','Riad','Bouaddi','Brahim','El Aynaoui','Saibari','Ounahi','El Khannouss'],  // Marruecos
    // Yassine Bounou, Achraf Hakimi, Noussair Mazraoui, Issa Diop, Chadi Riad, Ayyoub Bouaddi, Brahim Díaz, Neil El Aynaoui, Ismael Saibari, Azzedine Ounahi, Bilal El Khannouss
  NGA:['Nwabali','Osayi-Samuel','Onyemaechi','Bassey','Ajayi','Ndidi','Chukwueze','Onyeka','Osimhen','Iwobi','Lookman'],  // Nigeria
    // Stanley Nwabali, Bright Osayi-Samuel, Bruno Onyemaechi, Calvin Bassey, Semi Ajayi, Wilfred Ndidi, Samuel Chukwueze, Frank Onyeka, Victor Osimhen, Alex Iwobi, Ademola Lookman
  EGY:['Shobeir','Hany','Fatouh','Ibrahim','Rabia','Attia','Salah','Lasheen','Marmoush','Ashour','Ziko'],  // Egipto
    // Mostafa Shobeir, Mohamed Hany, Ahmed Fatouh, Yasser Ibrahim, Ramy Rabia, Marwan Attia, Mohamed Salah, Mohanad Lasheen, Omar Marmoush, Emam Ashour, Mostafa Ziko
  RSA:['Williams','Mudau','Modiba','Mbokazi','Okon','Mokoena','Maseko','Mbatha','Makgopa','Mofokeng','Appollis'],  // Sudáfrica
    // Ronwen Williams, Khuliso Mudau, Aubrey Modiba, Mbekezeli Mbokazi, Ime Okon, Teboho Mokoena, Thapelo Maseko, Thalente Mbatha, Evidence Makgopa, Relebohile Mofokeng, Oswin Appollis
  CIV:['Fofana','Doué','Konan','Agbadou','Kossounou','Sangaré','Pépé','Kessié','Bonny','Oulai','Diomande'],  // Costa de Marfil
    // Yahia Fofana, Guéla Doué, Ghislain Konan, Emmanuel Agbadou, Odilon Kossounou, Ibrahim Sangaré, Nicolas Pépé, Franck Kessié, Ange-Yoan Bonny, Christ Inao Oulai, Yan Diomande
  GUI:['Koné','Diakité','Issiaga','Sow','Diakhaby','Diawara','Diaby','Moriba','Guirassy','Morlaye','Baldé'],  // Guinea
    // Ibrahim Koné, Ibrahim Diakité, Issiaga Sylla, Saïdou Sow, Mouctar Diakhaby, Amadou Diawara, Yadaly Diaby, Ilaix Moriba, Serhou Guirassy, Morlaye Sylla, Aliou Baldé
  ZAM:['Mulenga','Mphande','Chisala','Sunzu','Chongo','Chaiwa','Musonda','Kangwa','Daka','Sakala','Banda']  // Zambia
    // Mulenga, Mphande, Obino Chisala, Stoppila Sunzu, Chongo, Miguel Chaiwa, Lubambo Musonda, Kings Kangwa, Patson Daka, Fashion Sakala, Lameck Banda
};
