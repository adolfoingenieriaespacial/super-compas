/* LOS NOMBRES REALES de los jugadores de las selecciones: los once de cada una, del 1 al 11 por su puesto en este juego, y debajo sus nombres completos. Los países están en datos/selecciones/, porque se llaman igual en las dos copias.
   Las 29 que fueron al Mundial 2026 llevan a los que más jugaron ahí, según sus alineaciones (GitHub: mominullptr/FIFA-World-Cup-2026-Dataset). Costa Rica, a los que empezaron contra Ecuador y Argentina en noviembre de 2026 (La Nación, El Mundo CR, Everardo Herrera).
   Las otras 18, a los de su última convocatoria de 2026 (Wikipedia en inglés, la página de cada selección; Camerún, Nigeria y Zambia, la Copa África de fin de 2025). */
nombres({
  // Norte, Centro y Oceanía
  crc:['Sequeira','Myrie','Salazar','Vargas','Calvo','Borges','Mora','Soto','Ugalde','Méndez','Alcócer'],  // Costa Rica
    // Patrick Sequeira, Kenay Myrie, Aarón Salazar, Juan Pablo Vargas, Francisco Calvo, Celso Borges, Carlos Mora, Andrey Soto, Manfred Ugalde, Josimar Méndez, Josimar Alcócer
  mex:['Rangel','Sánchez','Gallardo','Montes','Vásquez','Lira','Alvarado','Romo','Jiménez','Mora','Quiñones'],  // México
    // Raúl Rangel, Jorge Sánchez, Jesús Gallardo, César Montes, Johan Vásquez, Érik Lira, Roberto Alvarado, Luis Romo, Raúl Jiménez, Gilberto Mora, Julián Quiñones
  usa:['Freese','Dest','Robinson','Ream','Freeman','Richards','Tillman','Adams','Balogun','McKennie','Pulisic'],  // Estados Unidos
    // Matt Freese, Sergiño Dest, Antonee Robinson, Tim Ream, Alex Freeman, Chris Richards, Malik Tillman, Tyler Adams, Folarin Balogun, Weston McKennie, Christian Pulisic
  can:['Crépeau','Johnston','Laryea','Cornelius','Bombito','Eustáquio','Buchanan','Saliba','David','Koné','Ahmed'],  // Canadá
    // Maxime Crépeau, Alistair Johnston, Richie Laryea, Derek Cornelius, Moïse Bombito, Stephen Eustáquio, Tajon Buchanan, Nathan Saliba, Jonathan David, Ismaël Koné, Ali Ahmed
  hon:['Menjívar','Sacaza','Rosales','Maldonado','Martínez','Flores','Rivas','Arriaga','Figueroa','Rodríguez','Palma'],  // Honduras
    // Edrick Menjívar, Cristopher Sacaza, Joseph Rosales, Denil Maldonado, Julián Martínez, Deiby Flores, Rigoberto Rivas, Kervin Arriaga, Keyrol Figueroa, Edwin Rodríguez, Luis Palma
  slv:['González','Sibrián','Valladares','Cruz','Clavel','Martínez','Pérez','Cerritos','Gil','Osorio','Henríquez'],  // El Salvador
    // Mario González, Julio Sibrián, Diego Valladares, Jorge Cruz, Adán Clavel, Christian Martínez, Joshua Pérez, Alexis Cerritos, Brayan Gil, Harold Osorio, Jairo Henríquez
  aus:['Beach','Italiano','Bos','Souttar','Circati','Burgess','Volpato',"O'Neill",'Touré','Metcalfe','Irankunda'],  // Australia
    // Patrick Beach, Jacob Italiano, Jordan Bos, Harry Souttar, Alessandro Circati, Cameron Burgess, Cristian Volpato, Aiden O'Neill, Mohamed Touré, Connor Metcalfe, Nestory Irankunda
  nzl:['Crocombe','Payne','Cacace','Boxall','Surman','Bell','McCowatt','Stamenic','Wood','Singh','Just'],  // Nueva Zelanda
    // Max Crocombe, Tim Payne, Liberato Cacace, Michael Boxall, Finn Surman, Joe Bell, Callum McCowatt, Marko Stamenic, Chris Wood, Sarpreet Singh, Elijah Just

  // Sudamérica
  bra:['Alisson','Danilo','Douglas','Gabriel','Marquinhos','Casemiro','Raphinha','Guimarães','Cunha','Paquetá','Vinícius'],  // Brasil
    // Alisson Becker, Danilo, Douglas Santos, Gabriel Magalhães, Marquinhos, Casemiro, Raphinha, Bruno Guimarães, Matheus Cunha, Lucas Paquetá, Vinícius Júnior
  arg:['Martínez','Molina','Tagliafico','Lisandro','Romero','Fernández','De Paul','Mac Allister','Álvarez','Messi','Almada'],  // Argentina
    // Emiliano Martínez, Nahuel Molina, Nicolás Tagliafico, Lisandro Martínez, Cristian Romero, Enzo Fernández, Rodrigo De Paul, Alexis Mac Allister, Julián Álvarez, Lionel Messi, Thiago Almada
  uru:['Muslera','Varela','Sanabria','Cáceres','Olivera','Ugarte','Canobbio','Valverde','Núñez','Bentancur','Araújo'],  // Uruguay
    // Fernando Muslera, Guillermo Varela, Juan Manuel Sanabria, Sebastián Cáceres, Mathías Olivera, Manuel Ugarte, Agustín Canobbio, Federico Valverde, Darwin Núñez, Rodrigo Bentancur, Maximiliano Araújo
  col:['Vargas','Muñoz','Mojica','Lucumí','Sánchez','Lerma','Arias','Puerta','Suárez','James','Díaz'],  // Colombia
    // Camilo Vargas, Daniel Muñoz, Johan Mojica, Jhon Lucumí, Davinson Sánchez, Jefferson Lerma, Jhon Arias, Gustavo Puerta, Luis Suárez, James Rodríguez, Luis Díaz
  ecu:['Galíndez','Preciado','Estupiñán','Pacho','Ordóñez','Hincapié','Vite','Caicedo','Valencia','Plata','Yeboah'],  // Ecuador
    // Hernán Galíndez, Ángelo Preciado, Pervis Estupiñán, Willian Pacho, Joel Ordóñez, Piero Hincapié, Pedro Vite, Moisés Caicedo, Enner Valencia, Gonzalo Plata, John Yeboah
  par:['Gill','Cáceres','Alonso','Alderete','Gómez','Cubas','Almirón','Galarza','Ávalos','D. Gómez','Enciso'],  // Paraguay
    // Orlando Gill, Juan José Cáceres, Júnior Alonso, Omar Alderete, Gustavo Gómez, Andrés Cubas, Miguel Almirón, Matías Galarza, Gabriel Ávalos, Diego Gómez, Julio Enciso
  bol:['Lampe','Medina','Fernández','Haquín','Morales','Cuéllar','Paniagua','Villamíl','Monteiro','Vaca','Terceros'],  // Bolivia
    // Carlos Lampe, Diego Medina, Roberto Fernández, Luis Haquín, Efraín Morales, Héctor Cuéllar, Miguel Paniagua, Gabriel Villamíl, Enzo Monteiro, Ramiro Vaca, Miguel Terceros
  per:['Gallese','Sonne','López','Garcés','Araujo','Cartagena','Carrillo','Yotún','Lapadula','Vilca','Grimaldo'],  // Perú
    // Pedro Gallese, Oliver Sonne, Marcos López, Renzo Garcés, Miguel Araujo, Wilder Cartagena, André Carrillo, Yoshimar Yotún, Gianluca Lapadula, Rodrigo Vilca, Joao Grimaldo

  // Europa A
  ita:['Donnarumma','Di Lorenzo','Dimarco','Bastoni','Scalvini','Tonali','Politano','Barella','Kean','Raspadori','Chiesa'],  // Italia
    // Gianluigi Donnarumma, Giovanni Di Lorenzo, Federico Dimarco, Alessandro Bastoni, Giorgio Scalvini, Sandro Tonali, Matteo Politano, Nicolò Barella, Moise Kean, Giacomo Raspadori, Federico Chiesa
  eng:['Pickford','Spence',"O'Reilly",'Guéhi','Konsa','Rice','Saka','Anderson','Kane','Bellingham','Gordon'],  // Inglaterra
    // Jordan Pickford, Djed Spence, Nico O'Reilly, Marc Guéhi, Ezri Konsa, Declan Rice, Bukayo Saka, Elliot Anderson, Harry Kane, Jude Bellingham, Anthony Gordon
  esp:['Simón','Porro','Cucurella','Laporte','Cubarsí','Rodri','Yamal','Pedri','Oyarzabal','Olmo','Baena'],  // España
    // Unai Simón, Pedro Porro, Marc Cucurella, Aymeric Laporte, Pau Cubarsí, Rodri, Lamine Yamal, Pedri, Mikel Oyarzabal, Dani Olmo, Álex Baena
  ned:['Verbruggen','Dumfries','Van de Ven','Van Dijk','Van Hecke','De Jong','Malen','Gravenberch','Brobbey','Reijnders','Gakpo'],  // Países Bajos
    // Bart Verbruggen, Denzel Dumfries, Micky van de Ven, Virgil van Dijk, Jan Paul van Hecke, Frenkie de Jong, Donyell Malen, Ryan Gravenberch, Brian Brobbey, Tijjani Reijnders, Cody Gakpo
  sui:['Kobel','Widmer','Rodríguez','Elvedi','Akanji','Xhaka','Ndoye','Freuler','Embolo','Rieder','Vargas'],  // Suiza
    // Gregor Kobel, Silvan Widmer, Ricardo Rodríguez, Nico Elvedi, Manuel Akanji, Granit Xhaka, Dan Ndoye, Remo Freuler, Breel Embolo, Fabian Rieder, Rubén Vargas
  nor:['Nyland','Ryerson','Wolfe','Heggem','Ajer','Berge','Sørloth','Berg','Haaland','Ødegaard','Nusa'],  // Noruega
    // Ørjan Nyland, Julian Ryerson, David Møller Wolfe, Torbjørn Heggem, Kristoffer Ajer, Sander Berge, Alexander Sørloth, Patrick Berg, Erling Haaland, Martin Ødegaard, Antonio Nusa
  tur:['Çakir','Çelik','Kadioglu','Bardakci','Demiral','Çalhanoglu','Yilmaz','Kökçü','Aktürkoglu','Güler','Yildiz'],  // Turquía
    // Ugurcan Çakir, Zeki Çelik, Ferdi Kadioglu, Abdülkerim Bardakci, Merih Demiral, Hakan Çalhanoglu, Baris Alper Yilmaz, Orkun Kökçü, Kerem Aktürkoglu, Arda Güler, Kenan Yildiz
  irl:['Kelleher','Coleman','Manning',"O'Shea",'Collins','Molumby','Ogbene','Knight','Parrott','Azaz','Szmodics'],  // Irlanda
    // Caoimhín Kelleher, Séamus Coleman, Ryan Manning, Dara O'Shea, Nathan Collins, Jayson Molumby, Chiedozie Ogbene, Jason Knight, Troy Parrott, Finn Azaz, Sammie Szmodics

  // Europa B
  ger:['Neuer','Kimmich','Brown','Rüdiger','Tah','Pavlovic','Sané','Nmecha','Havertz','Musiala','Wirtz'],  // Alemania
    // Manuel Neuer, Joshua Kimmich, Nathaniel Brown, Antonio Rüdiger, Jonathan Tah, Aleksandar Pavlovic, Leroy Sané, Felix Nmecha, Kai Havertz, Jamal Musiala, Florian Wirtz
  fra:['Maignan','Koundé','Digne','Upamecano','Saliba','Tchouaméni','Dembélé','Rabiot','Mbappé','Olise','Doué'],  // Francia
    // Mike Maignan, Jules Koundé, Lucas Digne, Dayot Upamecano, William Saliba, Aurélien Tchouaméni, Ousmane Dembélé, Adrien Rabiot, Kylian Mbappé, Michael Olise, Désiré Doué
  bul:['Naumov','Turitsov','Velkovski','Antov','Petrov','Gruev','Petkov','Kraev','Iliev','Chochev','Minchev'],  // Bulgaria
    // Daniel Naumov, Valentin Turitsov, Dimitar Velkovski, Valentin Antov, Hristiyan Petrov, Ilia Gruev, Marin Petkov, Andrian Kraev, Iliyan Iliev, Ivaylo Chochev, Georgi Minchev
  swe:['Nordfeldt','Bernhardsson','Gudmundsson','Hien','Lagerbielke','Lindelöf','Elanga','Ayari','Gyökeres','Bergvall','Isak'],  // Suecia
    // Kristoffer Nordfeldt, Alexander Bernhardsson, Gabriel Gudmundsson, Isak Hien, Gustaf Lagerbielke, Victor Lindelöf, Anthony Elanga, Yasin Ayari, Viktor Gyökeres, Lucas Bergvall, Alexander Isak
  rus:['Safonov','Silyanov','Krugovoy','Diveev','Osipenko','Oblyakov','Miranchuk','Glebov','Tyukavin','Golovin','Sadulaev'],  // Rusia
    // Matvey Safonov, Aleksandr Silyanov, Danil Krugovoy, Igor Diveev, Maksim Osipenko, Ivan Oblyakov, Aleksey Miranchuk, Danil Glebov, Konstantin Tyukavin, Aleksandr Golovin, Lechi Sadulaev
  gre:['Vlachodimos','Rota','Tsimikas','Koulierakis','Mavropanos','Kourbelis','Masouras','Zafeiris','Pavlidis','Bakasetas','Tzolis'],  // Grecia
    // Odysseas Vlachodimos, Lazaros Rota, Kostas Tsimikas, Konstantinos Koulierakis, Konstantinos Mavropanos, Dimitris Kourbelis, Giorgos Masouras, Christos Zafeiris, Vangelis Pavlidis, Anastasios Bakasetas, Christos Tzolis
  bel:['Courtois','Castagne','De Cuyper','Ngoy','Mechele','Raskin','Trossard','Tielemans','Lukaku','De Bruyne','Doku'],  // Bélgica
    // Thibaut Courtois, Timothy Castagne, Maxim De Cuyper, Nathan Ngoy, Brandon Mechele, Nicolas Raskin, Leandro Trossard, Youri Tielemans, Romelu Lukaku, Kevin De Bruyne, Jérémy Doku
  rou:['Radu','Ratiu','Bancu','Burca','Dragusin','Marin','Man','Stanciu','Dragus','Hagi','Mihaila'],  // Rumania
    // Ionut Radu, Andrei Ratiu, Nicusor Bancu, Andrei Burca, Radu Dragusin, Razvan Marin, Dennis Man, Nicolae Stanciu, Denis Dragus, Ianis Hagi, Valentin Mihaila

  // Asia
  kor:['Seung-gyu','Seol','Tae-seok','Min-jae','Han-beom','Gi-hyuk','Kang-in','In-beom','Son','Jae-sung','Hee-chan'],  // Corea del Sur
    // Kim Seung-gyu, Seol Young-woo, Lee Tae-seok, Kim Min-jae, Lee Han-beom, Lee Gi-hyuk, Lee Kang-in, Hwang In-beom, Son Heung-min, Lee Jae-sung, Hwang Hee-chan
  jpn:['Suzuki','Sugawara','Nakamura','Ito','Tomiyasu','Taniguchi','Doan','Kamada','Ueda','Kubo','Maeda'],  // Japón
    // Zion Suzuki, Yukinari Sugawara, Keito Nakamura, Hiroki Ito, Takehiro Tomiyasu, Shogo Taniguchi, Ritsu Doan, Daichi Kamada, Ayase Ueda, Takefusa Kubo, Daizen Maeda
  ksa:['Al-Owais','Abdulhamid','Al-Harbi','Al-Tambakti','Al-Amri','Al-Khaibari','Mandash','Kanno','Al-Buraikan','Al-Juwayr','Al-Dawsari'],  // Arabia Saudita
    // Mohammed Al-Owais, Saud Abdulhamid, Moteb Al-Harbi, Hassan Al-Tambakti, Abdulelah Al-Amri, Abdullah Al-Khaibari, Sultan Mandash, Mohamed Kanno, Firas Al-Buraikan, Musab Al-Juwayr, Salem Al-Dawsari
  tpe:['Huang','Ruei','Tiao','Ting-yang','Baudelet','Chun-ching','Yao-hsing','Po-liang','Kouamé','Estévez','Hao-wei'],  // China Taipéi
    // Huang Chiu-lin, Wang Ruei, Christopher Tiao, Chen Ting-yang, Baudelet, Wu Chun-ching, Yu Yao-hsing, Chen Po-liang, Ange Kouamé, Emilio Estévez, Chen Hao-wei
  chn:['Yan','Hu','Liu Yang','Jiang','Browning','Wang','Xie','Wu Xi','Zhang','Serginho','Lin'],  // China
    // Yan Junling, Hu Hetao, Liu Yang, Jiang Shenglong, Tyias Browning, Wang Shangyuan, Xie Wenneng, Wu Xi, Zhang Yuning, Serginho, Lin Liangming
  irn:['Beiranvand','Rezaeian','Mohammadi','Nemati','Khalilzadeh','Kanaani','Ghorbani','Ezatolahi','Taremi','Ghoddos','Mohebi'],  // Irán
    // Alireza Beiranvand, Ramin Rezaeian, Milad Mohammadi, Ali Nemati, Shojae Khalilzadeh, Hossein Kanaanizadegan, Mohammad Ghorbani, Saeid Ezatolahi, Mehdi Taremi, Saman Ghoddos, Mohammad Mohebi
  hkg:['Tse','Yue','Shinichi','Vas Núñez','Gerbig','Tan','Everton','Wu','Orr','Juninho','Sun'],  // Hong Kong
    // Tse Ka Wing, Yue Tze Nam, Shinichi Chan, Vas Núñez, Oliver Gerbig, Tan Chun Lok, Everton Camargo, Wu Chun Ming, Matt Orr, Juninho, Sun Ming Him
  uae:['Eisa','Zayed','Canedo','Al Hammadi','Autonne','Faiz','Harib','Hamad','Adil','Lima','Al-Ghassani'],  // Emiratos Árabes
    // Khalid Eisa, Sultan Zayed, Rúben Canedo, Khalifa Al Hammadi, Kouame Autonne, Isam Faiz, Abdalla Harib, Abdulla Hamad, Sultan Adil, Fábio Lima, Yahya Al-Ghassani

  // África
  cmr:['Epassy','Tchamadeu','Nouhou','Wooh','Boyomo','Baleba','Bassogog','Onana','Magri','Mbeumo','Nkoudou'],  // Camerún
    // Devis Epassy, Junior Tchamadeu, Nouhou Tolo, Christopher Wooh, Flavien Boyomo, Carlos Baleba, Christian Bassogog, Jean Onana, Frank Magri, Bryan Mbeumo, Georges-Kévin Nkoudou
  mar:['Bounou','Hakimi','Mazraoui','Diop','Riad','Bouaddi','Brahim','El Aynaoui','Saibari','Ounahi','El Khannouss'],  // Marruecos
    // Yassine Bounou, Achraf Hakimi, Noussair Mazraoui, Issa Diop, Chadi Riad, Ayyoub Bouaddi, Brahim Díaz, Neil El Aynaoui, Ismael Saibari, Azzedine Ounahi, Bilal El Khannouss
  nga:['Nwabali','Osayi-Samuel','Onyemaechi','Bassey','Ajayi','Ndidi','Chukwueze','Onyeka','Osimhen','Iwobi','Lookman'],  // Nigeria
    // Stanley Nwabali, Bright Osayi-Samuel, Bruno Onyemaechi, Calvin Bassey, Semi Ajayi, Wilfred Ndidi, Samuel Chukwueze, Frank Onyeka, Victor Osimhen, Alex Iwobi, Ademola Lookman
  egy:['Shobeir','Hany','Fatouh','Ibrahim','Rabia','Attia','Salah','Lasheen','Marmoush','Ashour','Ziko'],  // Egipto
    // Mostafa Shobeir, Mohamed Hany, Ahmed Fatouh, Yasser Ibrahim, Ramy Rabia, Marwan Attia, Mohamed Salah, Mohanad Lasheen, Omar Marmoush, Emam Ashour, Mostafa Ziko
  rsa:['Williams','Mudau','Modiba','Mbokazi','Okon','Mokoena','Maseko','Mbatha','Makgopa','Mofokeng','Appollis'],  // Sudáfrica
    // Ronwen Williams, Khuliso Mudau, Aubrey Modiba, Mbekezeli Mbokazi, Ime Okon, Teboho Mokoena, Thapelo Maseko, Thalente Mbatha, Evidence Makgopa, Relebohile Mofokeng, Oswin Appollis
  civ:['Fofana','Doué','Konan','Agbadou','Kossounou','Sangaré','Pépé','Kessié','Bonny','Oulai','Diomande'],  // Costa de Marfil
    // Yahia Fofana, Guéla Doué, Ghislain Konan, Emmanuel Agbadou, Odilon Kossounou, Ibrahim Sangaré, Nicolas Pépé, Franck Kessié, Ange-Yoan Bonny, Christ Inao Oulai, Yan Diomande
  gui:['Koné','Diakité','Issiaga','Sow','Diakhaby','Diawara','Diaby','Moriba','Guirassy','Morlaye','Baldé'],  // Guinea
    // Ibrahim Koné, Ibrahim Diakité, Issiaga Sylla, Saïdou Sow, Mouctar Diakhaby, Amadou Diawara, Yadaly Diaby, Ilaix Moriba, Serhou Guirassy, Morlaye Sylla, Aliou Baldé
  zam:['Mulenga','Mphande','Chisala','Sunzu','Chongo','Chaiwa','Musonda','Kangwa','Daka','Sakala','Banda'],  // Zambia
    // Mulenga, Mphande, Obino Chisala, Stoppila Sunzu, Chongo, Miguel Chaiwa, Lubambo Musonda, Kings Kangwa, Patson Daka, Fashion Sakala, Lameck Banda
});
