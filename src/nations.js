/* ---------- 1b. NATIONAL TEAMS (edit freely) ----------
   Forty-eight: eight for each of ZONES, in its order. Their men are in nombres.js, by the three letters of each one. The rest is as in teams.js, but shorter:
     kit     shirt, second colour, shorts, socks, pattern, number, and the shirt they change to
     can     atk, def, spd and tec
     style   what they are like when the machine has them: one of STYLES
     looks   what each of the eleven looks like, by his shirt: a place in LOOKS (view.js). The public takes after them
     land    what there is around their ground: a sheet of estadios/ whose club is '*' and this word. Costa Rica has its own
     flag    a line for FLAG, below. Only what is needed to know it, as on the screens of the nineties, and nothing that is written on some of them */
const ZONES=['Norte, Centro y Oceanía','Sudamérica','Europa A','Europa B','Asia','África'];
const NATIONS=[
  {id:'crc', name:'Costa Rica', city:'San José', ground:'Estadio Nacional', kit:'#d3202c #ffffff #17348c #ffffff solid #ffffff #f4f4f2', can:'3343', gifts:{11:'fast', 1:'fly'}, form:'4-3-3', style:'contra', looks:'63615265125',
   flag:'h 002b7f fff ce1126 ce1126 fff 002b7f'},
  {id:'mex', name:'México', city:'Ciudad de México', kit:'#0a7a45 #ffffff #ffffff #c8202f solid #ffffff #f4f4f2', can:'4434', gifts:{10:'bend', 11:'fast'}, form:'4-3-3', style:'presion', looks:'61612661163', land:'altiplano',
   flag:'v 006847 fff ce1126;o 15 9.4 2.5 8a6a3a;o 15 11.6 1.6 3c8a4a'},
  {id:'usa', name:'Estados Unidos', city:'Los Ángeles', kit:'#f4f4f2 #1f2a55 #1f2a55 #f4f4f2 solid #1f2a55 #1f2a55', can:'4343', gifts:{11:'fast', 4:'reach'}, form:'3-4-3', style:'jauria', looks:'41525553332', land:'ciudad',
   flag:'h b22234 fff b22234 fff b22234 fff b22234 fff b22234 fff b22234 fff b22234;r 0 0 12.6 10.8 3c3b6e;d 1.5 1.5 5 4 2.4 2.6 .55 fff'},
  {id:'can', name:'Canadá', city:'Vancouver', kit:'#d52b1e #ffffff #d52b1e #d52b1e solid #ffffff #f4f4f2', can:'3353', gifts:{7:'fast', 4:'reach'}, form:'4-4-2', style:'presion', looks:'24333233335', land:'fiordo',
   flag:'v d52b1e fff fff d52b1e;p d52b1e 15 3.6 16.4 6.2 17.8 5.6 17.3 8.9 19 7.4 19.5 8.5 21.2 8.3 20.4 10.5 21 11.2 17.5 13.6 17.8 14.7 15.4 14.3 15.4 16.7 14.6 16.7 14.6 14.3 12.2 14.7 12.5 13.6 9 11.2 9.6 10.5 8.8 8.3 10.5 8.5 11 7.4 12.7 8.9 12.2 5.6 13.6 6.2'},
  {id:'hon', name:'Honduras', city:'San Pedro Sula', kit:'#f4f4f2 #1e73c8 #f4f4f2 #f4f4f2 solid #1e73c8 #1e73c8', can:'3232', gifts:{11:'fast', 1:'fly'}, form:'4-4-2', style:'contra', looks:'53135553315', land:'tropico',
   flag:'h 0073cf fff 0073cf;s 15 10 1.5 0073cf;s 10.8 8.3 1.3 0073cf;s 10.8 11.8 1.3 0073cf;s 19.2 8.3 1.3 0073cf;s 19.2 11.8 1.3 0073cf'},
  {id:'slv', name:'El Salvador', city:'San Salvador', kit:'#1d4fb8 #ffffff #1d4fb8 #1d4fb8 solid #ffffff #f4f4f2', can:'2233', gifts:{10:'bend', 11:'fast'}, form:'4-4-2', style:'medio', looks:'61651661261', land:'tropico',
   flag:'h 0f47af fff 0f47af;o 15 10 2.6 d9b23c;o 15 10 1.6 3c8a4a'},
  {id:'aus', name:'Australia', city:'Sídney', kit:'#f5b81c #0b5a3c #0b5a3c #f5b81c solid #0b5a3c #0b5a3c', can:'3433', gifts:{11:'fast', 4:'reach'}, form:'5-4-1', style:'directo', looks:'46442424343', land:'costa',
   flag:'r 0 0 30 20 012169;u;s 7.5 15.2 2.4 fff;s 22.5 3.8 1.4 fff;s 26.4 8 1.4 fff;s 18.8 9 1.4 fff;s 22.5 16.6 1.5 fff;s 24.4 11 .8 fff'},
  {id:'nzl', name:'Nueva Zelanda', city:'Wellington', kit:'#f4f4f2 #16181c #f4f4f2 #f4f4f2 solid #16181c #16181c', can:'3232', gifts:{10:'bend', 5:'reach'}, form:'4-4-2', style:'bandas', looks:'24224442254', land:'fiordo',
   flag:'r 0 0 30 20 012169;u;s 22.5 4.2 1.9 fff;s 22.5 4.2 1.3 cc142b;s 26.2 8.6 1.7 fff;s 26.2 8.6 1.1 cc142b;s 19 9.4 1.8 fff;s 19 9.4 1.2 cc142b;s 22.5 15.8 2 fff;s 22.5 15.8 1.4 cc142b'},

  {id:'bra', name:'Brasil', city:'Río de Janeiro', kit:'#f7d417 #1f9a4d #1f3f9c #ffffff solid #1f7a45 #1f3f9c', can:'5455', gifts:{11:'fast', 10:'bend'}, form:'4-3-3', style:'toque', looks:'25531161113', land:'costa',
   flag:'r 0 0 30 20 009c3b;p ffdf00 15 1.8 27.8 10 15 18.2 2.2 10;o 15 10 4.6 002776;l fff 1 10.8 9.2 13.4 8.9 16.6 9.8 19.1 11.6'},
  {id:'arg', name:'Argentina', city:'Buenos Aires', kit:'#8cc4ec #ffffff #16181c #ffffff stripes #16181c #20265a', can:'5445', gifts:{10:'bend', 1:'fly'}, form:'4-3-3', style:'medio', looks:'22226664026', land:'ciudad',
   flag:'h 74acdf fff 74acdf;o 15 10 2.1 f6b40e'},
  {id:'uru', name:'Uruguay', city:'Montevideo', kit:'#5fb0e5 #16181c #16181c #16181c solid #ffffff #c8202f', can:'4444', gifts:{11:'fast', 4:'reach'}, form:'4-3-3', style:'presion', looks:'26256224126', land:'costa',
   flag:'h fff 0038a8 fff 0038a8 fff 0038a8 fff 0038a8 fff;r 0 0 11.1 11.1 fff;o 5.5 5.5 3.2 fcd116'},
  {id:'col', name:'Colombia', city:'Barranquilla', kit:'#f9d616 #14357c #14357c #c8202f solid #14357c #14357c', can:'4345', gifts:{10:'bend', 11:'fast'}, form:'4-2-3-1', style:'bandas', looks:'61533335561', land:'costa',
   flag:'h fcd116 fcd116 003893 ce1126'},
  {id:'ecu', name:'Ecuador', city:'Quito', kit:'#f6cf1b #c8202f #14357c #c8202f solid #14357c #1c3f94', can:'3543', gifts:{11:'fast', 4:'reach'}, form:'3-5-2', style:'contra', looks:'23533563353', land:'altiplano',
   flag:'h fd0 fd0 034ea2 ed1c24;o 15 9 2.8 8a6a3a;o 15 9.6 1.7 7cc4e8'},
  {id:'par', name:'Paraguay', city:'Asunción', kit:'#d52b1e #ffffff #1c3f94 #1c3f94 stripes #ffffff #1c3f94', can:'3433', gifts:{11:'fast', 5:'reach'}, form:'4-4-2', style:'cerrojo', looks:'62621626226', land:'llano',
   flag:'h d52b1e fff 0038a8;o 15 10 2.5 3c8a4a;o 15 10 1.8 fff;s 15 10 1.4 f1b51c'},
  {id:'bol', name:'Bolivia', city:'La Paz', kit:'#178a47 #ffffff #ffffff #178a47 solid #ffffff #f4f4f2', can:'2233', gifts:{10:'bend', 1:'fly'}, form:'4-4-2', style:'jauria', looks:'16616166166', land:'altiplano',
   flag:'h d52b1e f9e300 007934;o 15 10 2.2 8a6a3a;o 15 10 1.3 7cc4e8'},
  {id:'per', name:'Perú', city:'Lima', kit:'#f4f4f2 #d52b1e #f4f4f2 #f4f4f2 sash #d52b1e #d52b1e', can:'2333', gifts:{10:'bend', 1:'fly'}, form:'4-2-3-1', style:'toque', looks:'14615651156', land:'desierto',
   flag:'v d91023 fff d91023'},

  {id:'ita', name:'Italia', city:'Roma', kit:'#1f5fc4 #ffffff #ffffff #1f5fc4 solid #ffffff #f4f4f2', can:'4534', gifts:{1:'fly', 5:'reach'}, form:'4-3-3', style:'orden', looks:'22240212302', land:'seco',
   flag:'v 009246 fff ce2b37'},
  {id:'eng', name:'Inglaterra', city:'Londres', kit:'#f4f4f2 #16264f #16264f #f4f4f2 solid #16264f #c8202f', can:'5445', gifts:{7:'fast', 10:'bend'}, form:'4-2-3-1', style:'bandas', looks:'45633234254', land:'ciudad',
   flag:'r 0 0 30 20 fff;r 13 0 4 20 ce1124;r 0 8 30 4 ce1124'},
  {id:'esp', name:'España', city:'Madrid', kit:'#c8102e #f1bf00 #16264f #16264f solid #f1bf00 #f3ead2', can:'5545', gifts:{7:'fast', 10:'bend'}, form:'4-3-3', style:'toque', looks:'02222250226', land:'seco',
   flag:'h aa151b f1bf00 f1bf00 aa151b;r 7.6 7.6 3.6 4.4 aa151b;r 8.6 8.6 1.6 1.6 f1bf00'},
  {id:'ned', name:'Países Bajos', city:'Ámsterdam', kit:'#f36c21 #16181c #f36c21 #f36c21 solid #ffffff #1f4fa0', can:'4544', gifts:{10:'bend', 4:'reach'}, form:'4-3-3', style:'presion', looks:'45454453365', land:'llano',
   flag:'h ae1c28 fff 21468b'},
  {id:'sui', name:'Suiza', city:'Berna', kit:'#d8232a #ffffff #ffffff #d8232a solid #ffffff #f4f4f2', can:'3434', gifts:{1:'fly', 5:'reach'}, form:'4-2-3-1', style:'orden', looks:'42145254321', land:'nieve',
   flag:'r 0 0 30 20 d52b1e;r 13.1 4 3.8 12 fff;r 9 8.1 12 3.8 fff'},
  {id:'nor', name:'Noruega', city:'Oslo', kit:'#c4161c #16264f #ffffff #16264f solid #ffffff #f4f4f2', can:'5343', gifts:{11:'fast', 10:'bend'}, form:'4-3-3', style:'directo', looks:'42444424445', land:'fiordo',
   flag:'r 0 0 30 20 ba0c2f;r 8 0 5.6 20 fff;r 0 7.2 30 5.6 fff;r 9.4 0 2.8 20 00205b;r 0 8.6 30 2.8 00205b'},
  {id:'tur', name:'Turquía', city:'Estambul', kit:'#f4f4f2 #d8141c #f4f4f2 #f4f4f2 solid #d8141c #d8141c', can:'4344', gifts:{10:'bend', 11:'fast'}, form:'4-2-3-1', style:'jauria', looks:'21212111102', land:'costa',
   flag:'r 0 0 30 20 e30a17;o 10.4 10 5 fff;o 11.8 10 4 e30a17;s 17 10 2.5 fff'},
  {id:'irl', name:'Irlanda', city:'Dublín', kit:'#1f9a55 #ffffff #ffffff #1f9a55 solid #ffffff #f4f4f2', can:'3332', gifts:{7:'fast', 1:'fly'}, form:'4-2-3-1', style:'rayo', looks:'42242232462', land:'llano',
   flag:'v 169b62 fff ff883e'},

  {id:'ger', name:'Alemania', city:'Berlín', kit:'#f4f4f2 #16181c #16181c #f4f4f2 solid #16181c #24365e', can:'5444', gifts:{7:'fast', 10:'bend'}, form:'4-2-3-1', style:'presion', looks:'44533253454', land:'ciudad',
   flag:'h 000 d00 ffce00'},
  {id:'fra', name:'Francia', city:'París', kit:'#1f3a93 #ffffff #ffffff #d8232a solid #ffffff #f4f4f2', can:'5455', gifts:{7:'fast', 10:'bend'}, form:'4-3-3', style:'contra', looks:'35433332553', land:'ciudad',
   flag:'v 0055a4 fff ef4135'},
  {id:'bul', name:'Bulgaria', city:'Sofía', kit:'#f4f4f2 #178a47 #178a47 #c8202f solid #178a47 #c8202f', can:'2323', gifts:{1:'fly', 4:'reach'}, form:'4-4-2', style:'cerrojo', looks:'22624202120', land:'nieve',
   flag:'h fff 00966e d62612'},
  {id:'swe', name:'Suecia', city:'Estocolmo', kit:'#f9d616 #1c4fa3 #1c4fa3 #f9d616 solid #1c4fa3 #1c4fa3', can:'4343', gifts:{7:'fast', 4:'reach'}, form:'3-4-3', style:'directo', looks:'42434431443', land:'llano',
   flag:'r 0 0 30 20 006aa7;r 9 0 4 20 fecc00;r 0 8 30 4 fecc00'},
  {id:'rus', name:'Rusia', city:'Moscú', kit:'#c4161c #ffffff #ffffff #c4161c solid #ffffff #f4f4f2', can:'3334', gifts:{10:'bend', 1:'fly'}, form:'4-4-2', style:'bandas', looks:'42442224421', land:'ciudad',
   flag:'h fff 0039a6 d52b1e'},
  {id:'gre', name:'Grecia', city:'Atenas', kit:'#1c5cae #ffffff #1c5cae #1c5cae solid #ffffff #f4f4f2', can:'3433', gifts:{11:'fast', 5:'reach'}, form:'4-2-3-1', style:'cerrojo', looks:'22122012120', land:'seco',
   flag:'h 0d5eaf fff 0d5eaf fff 0d5eaf fff 0d5eaf fff 0d5eaf;r 0 0 11.1 11.1 0d5eaf;r 4.4 0 2.3 11.1 fff;r 0 4.4 11.1 2.3 fff'},
  {id:'bel', name:'Bélgica', city:'Bruselas', kit:'#c4161c #f2c21a #16181c #c4161c solid #f2c21a #9fd0ee', can:'4345', gifts:{11:'fast', 10:'bend'}, form:'4-2-3-1', style:'contra', looks:'24432225343', land:'llano',
   flag:'v 000 fae042 ed2939'},
  {id:'rou', name:'Rumania', city:'Bucarest', kit:'#f9d616 #1c4fa3 #f9d616 #f9d616 solid #1c4fa3 #1c4fa3', can:'3333', gifts:{10:'bend', 5:'reach'}, form:'4-2-3-1', style:'orden', looks:'24220222102', land:'ciudad',
   flag:'v 002b7f fcd116 ce1126'},

  {id:'kor', name:'Corea del Sur', city:'Seúl', kit:'#d8232a #16181c #16181c #d8232a solid #ffffff #f4f4f2', can:'4343', gifts:{11:'fast', 4:'reach'}, form:'3-4-3', style:'orden', looks:'06000600006', land:'ciudad',
   flag:'r 0 0 30 20 fff;o 15 10 5 cd2e3a;p 0047a0 10 10 10.4 12 11.5 13.6 13.1 14.6 15 15 16.9 14.6 18.5 13.6 19.6 12 20 10;o 12.5 10 2.5 cd2e3a;o 17.5 10 2.5 0047a0;k 000 6.1 7.1 8.9 3;k 000 23.9 12.9 21.1 17;k 000 6.1 12.9 8.9 17;k 000 23.9 7.1 21.1 3'},
  {id:'jpn', name:'Japón', city:'Tokio', kit:'#1d3f9c #ffffff #ffffff #1d3f9c solid #ffffff #f4f4f2', can:'4345', gifts:{10:'bend', 11:'fast'}, form:'3-4-3', style:'toque', looks:'50006060006', land:'ciudad',
   flag:'r 0 0 30 20 fff;o 15 10 6 bc002d'},
  {id:'ksa', name:'Arabia Saudita', city:'Riad', kit:'#178a47 #ffffff #ffffff #178a47 solid #ffffff #f4f4f2', can:'3333', gifts:{11:'fast', 1:'fly'}, form:'4-3-3', style:'medio', looks:'55135133551', land:'desierto',
   flag:'r 0 0 30 20 006c35;r 8 12.4 13.6 1 fff;r 19.4 11.4 1 3 fff'},
  {id:'tpe', name:'China Taipéi', city:'Taipéi', kit:'#1f5fc4 #ffffff #1f5fc4 #1f5fc4 solid #ffffff #f4f4f2', can:'2232', gifts:{10:'bend', 5:'reach'}, form:'4-4-2', style:'jauria', looks:'00602600360', land:'tropico',
   flag:'r 0 0 30 20 fff;o 15 5.9 3.3 000095;o 18.9 8.7 3.3 000095;o 17.4 13.3 3.3 000095;o 12.6 13.3 3.3 000095;o 11.1 8.7 3.3 000095;o 15 5.9 2.5 fff;o 18.9 8.7 2.5 fff;o 17.4 13.3 2.5 fff;o 12.6 13.3 2.5 fff;o 11.1 8.7 2.5 fff;o 15 10 4 fff;o 15 10 2.6 fe0000;o 15 10 1.9 000095;o 15 10 1 fff'},
  {id:'chn', name:'China', city:'Pekín', kit:'#d8232a #f2c21a #d8232a #d8232a solid #f2c21a #f4f4f2', can:'2332', gifts:{10:'bend', 1:'fly'}, form:'4-4-2', style:'cerrojo', looks:'00065006010', land:'ciudad',
   flag:'r 0 0 30 20 de2910;s 5.4 5.2 3.2 ffde00;s 10.6 2.2 1.2 ffde00;s 12.6 4.4 1.2 ffde00;s 12.6 7.3 1.2 ffde00;s 10.6 9.4 1.2 ffde00'},
  {id:'irn', name:'Irán', city:'Teherán', kit:'#f4f4f2 #d8232a #f4f4f2 #f4f4f2 solid #d8232a #d8232a', can:'3433', gifts:{11:'fast', 5:'reach'}, form:'5-4-1', style:'cerrojo', looks:'11212121162', land:'altiplano',
   flag:'h 239f40 fff da0000;o 15 10 2.3 da0000;o 15 10 1.4 fff;r 14.5 7.7 1 4.6 da0000'},
  {id:'hkg', name:'Hong Kong', city:'Hong Kong', kit:'#d8232a #ffffff #d8232a #d8232a solid #ffffff #f4f4f2', can:'2232', gifts:{11:'fast', 4:'reach'}, form:'4-4-2', style:'rayo', looks:'00024610250', land:'costa',
   flag:'r 0 0 30 20 de2910;o 15 6.3 2.3 fff;o 18.5 8.9 2.3 fff;o 17.2 13 2.3 fff;o 12.8 13 2.3 fff;o 11.5 8.9 2.3 fff;l de2910 .5 15 10 15 6;l de2910 .5 15 10 18.6 8.8;l de2910 .5 15 10 17.3 13.2;l de2910 .5 15 10 12.7 13.2;l de2910 .5 15 10 11.4 8.8'},
  {id:'uae', name:'Emiratos Árabes', city:'Abu Dabi', kit:'#f4f4f2 #178a47 #f4f4f2 #f4f4f2 solid #16181c #d8232a', can:'3233', gifts:{10:'bend', 7:'fast'}, form:'4-2-3-1', style:'medio', looks:'51213151115', land:'desierto',
   flag:'h 00732f fff 000;r 0 0 7.5 20 f00'},

  {id:'cmr', name:'Camerún', city:'Yaundé', kit:'#178a47 #f2c21a #d8232a #f2c21a solid #f2c21a #f4f4f2', can:'3343', gifts:{10:'bend', 5:'reach'}, form:'4-4-2', style:'directo', looks:'35333333553', land:'tropico',
   flag:'v 007a5e ce1126 fcd116;s 15 10 3 fcd116'},
  {id:'mar', name:'Marruecos', city:'Casablanca', kit:'#c4161c #178a47 #178a47 #c4161c solid #ffffff #f4f4f2', can:'4445', gifts:{11:'fast', 1:'fly'}, form:'4-3-3', style:'contra', looks:'21231112162', land:'costa',
   flag:'r 0 0 30 20 c1272d;l 006233 1 15 5.5 17.8 14.1 10.5 8.8 19.5 8.8 12.2 14.1 15 5.5 17.8 14.1'},
  {id:'nga', name:'Nigeria', city:'Lagos', kit:'#35b06a #ffffff #ffffff #35b06a solid #ffffff #f4f4f2', can:'5343', gifts:{11:'fast', 10:'bend'}, form:'4-3-3', style:'bandas', looks:'33533333353', land:'tropico',
   flag:'v 008751 fff 008751'},
  {id:'egy', name:'Egipto', city:'El Cairo', kit:'#c8102e #16181c #ffffff #16181c solid #ffffff #f4f4f2', can:'4333', gifts:{7:'fast', 1:'fly'}, form:'4-3-3', style:'contra', looks:'11511112125', land:'desierto',
   flag:'h ce1126 fff 000;p c09300 15 7.4 16.2 8.2 18 7.8 17.2 11.4 15.8 12.8 14.2 12.8 12.8 11.4 12 7.8 13.8 8.2'},
  {id:'rsa', name:'Sudáfrica', city:'Johannesburgo', kit:'#f9d616 #178a47 #178a47 #ffffff solid #178a47 #178a47', can:'3333', gifts:{10:'bend', 1:'fly'}, form:'4-2-3-1', style:'toque', looks:'53333335335', land:'sabana',
   flag:'h de3831 002395;l fff 6.7 -1 -.7 14 10 31 10;l fff 6.7 -1 20.7 14 10;p ffb612 0 2 11.4 10 0 18;p 000 0 4 8.6 10 0 16;l 007a4d 4 -1 -.7 14 10 31 10;l 007a4d 4 -1 20.7 14 10'},
  {id:'civ', name:'Costa de Marfil', city:'Abiyán', kit:'#f5821f #178a47 #ffffff #178a47 solid #ffffff #f4f4f2', can:'4443', gifts:{11:'fast', 5:'reach'}, form:'4-3-3', style:'presion', looks:'33333333553', land:'costa',
   flag:'v f77f00 fff 009e60'},
  {id:'gui', name:'Guinea', city:'Conakri', kit:'#c8202f #f2c21a #f2c21a #178a47 solid #f2c21a #f2c21a', can:'3332', gifts:{11:'fast', 4:'reach'}, form:'4-3-3', style:'orden', looks:'33335333335', land:'tropico',
   flag:'v ce1126 fcd116 009460'},
  {id:'zam', name:'Zambia', city:'Lusaka', kit:'#178a47 #f5821f #178a47 #178a47 solid #f5821f #f5821f', can:'3242', gifts:{11:'fast', 4:'reach'}, form:'4-4-2', style:'directo', looks:'33333533333', land:'sabana',
   flag:'r 0 0 30 20 198a00;r 19.5 8 3.6 12 de2010;r 23 8 3.6 12 000;r 26.5 8 3.6 12 ef7d00;p ef7d00 19.6 2.6 24.7 4.4 29.8 2.6 26.6 6 24.7 5.6 22.8 6'}
];
/* The ten ways to play, the same as those of the clubs, and what they are like in a line or two: each team that has one takes the next. {fast}: whoever has that gift, and {star}, the 9 */
const STYLES={
  presion:{plays:{press:1}, how:['aprietan arriba, de dos en dos. Si pasás esa primera línea, te queda campo.','salen a quitártela en tu propia cancha. Soltala rápido y buscá la espalda.']},
  contra:{plays:{press:-0.7, wide:0.2, long:0.1}, how:['esperan en su cancha y salen volando al contragolpe, con {fast} de primero.','te dejan venir y, apenas la roban, {fast} ya va corriendo. No mandés a todos arriba.']},
  toque:{plays:{long:-1}, how:['la tocan corto y sin apuro, hasta que aparece {bend}. Salí a quitársela.','no la sueltan: pase corto, pase corto, y de pronto {bend}. Apretalos.']},
  orden:{plays:{late:1}, how:['van ordenados, pero si pierden en el segundo tiempo se vienen todos. Ahí te queda campo.','cada uno en su puesto. Eso sí: si van perdiendo, al final atacan todos.']},
  bandas:{plays:{wide:1, cross:1}, how:['atacan por las puntas y centran todo lo que pueden. Cerrales la banda.','a la banda y centro para {star}, una y otra vez. No lo dejés solo en el área.']},
  cerrojo:{plays:{press:-0.8, long:0.3, late:-1}, how:['se meten todos atrás y te dejan la bola. Movela de lado a lado, o probá de lejos.','defienden con todos, y si van ganando no salen más. Meteles el primero temprano.']},
  medio:{plays:{wide:-1, long:-0.6, cross:-1}, how:['se juntan por el medio y la tocan al pie. Las bandas son tuyas.','todo pasa por el medio, en corto y al pie. Salí por los lados, que ahí no hay nadie.']},
  directo:{plays:{long:0.8}, how:['nada de toquecitos: pelotazo a los de arriba y a pelear el rebote.','bola larga para {star} y todos al rebote. Ganales la primera y se acaba la jugada.']},
  rayo:{plays:{press:-0.7, long:0.7}, how:['esperan atrás, y apenas la ganan buscan largo a {fast}, que es un rayo.','aguantan atrás y, al ganarla, pelotazo para {fast}. Que no te agarre saliendo.']},
  jauria:{plays:{press:1, wide:-1}, how:['corren todos detrás de la bola. Soltala rápido: del otro lado no queda nadie.','te caen tres encima donde esté la bola. Cambiala de lado y quedás solo.']}
};
{ const said={}, GLOVES=['#f2e14c','#35d0c0','#ff7a1a','#e04f9a','#7a3fd0','#39c0e8','#b7e04a'];
  NATIONS.forEach((t,i)=>{
    const [shirt,alt,shorts,socks,pattern,num,away]=t.kit.split(' '), [atk,def,spd,tec]=[...t.can].map(Number), s=STYLES[t.style], n=said[t.style]=(said[t.style]||0)+1, code=t.id.toUpperCase();
    Object.assign(t,{kit:{shirt,alt,shorts,socks,pattern,num,away}, atk,def,spd,tec, plays:s.plays, how:s.how[(n-1)%s.how.length], gk:{shirt:GLOVES[i%GLOVES.length], shorts:'#14213d'}});
    NOMBRES[t.id]={equipo:t.name, siglas:code, estadio:t.ground||t.city, jugadores:SELECCIONES[code]}; }); }          // from here on they are called like the clubs, and whoever plays can change their men in the same way
const ALL=[...TEAMS,...NATIONS], teamBy=id=>ALL.find(t=>t.id===id), zoneOf=t=>Math.floor(NATIONS.indexOf(t)/8);          // zoneOf: -1, a club
call();

/* What a flag is drawn with, in a space of 30 by 20. The colours go without their #
     h, v   stripes, lying down or standing up      r  x y wide high colour: a rectangle      o  x y radius colour: a disc      s  the same: a star
     p      colour x y x y…: a shape                l  colour thick x y x y…: a line          d  x y how many across and down, how far apart, radius colour: rows of dots
     k      three bars, from one place to another   u  the union jack in the corner */
const FLAG={
  h:(...c)=>c.map((k,i)=>FLAG.r(0,20*i/c.length,30,20-20*i/c.length,k)).join(''), v:(...c)=>c.map((k,i)=>FLAG.r(30*i/c.length,0,30-30*i/c.length,20,k)).join(''),          // each goes over the one before, so that no line is seen between them
  r:(x,y,w,h,c)=>`<path fill="#${c}" d="M${+(+x).toFixed(2)} ${+(+y).toFixed(2)}h${+(+w).toFixed(2)}v${+(+h).toFixed(2)}h${-(+w).toFixed(2)}z"/>`, o:(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#${c}"/>`,
  s:(x,y,r,c)=>FLAG.p(c,...Array.from({length:10},(_,i)=>{ const a=i*Math.PI/5, q=i%2?r*0.4:+r; return `${(+x+q*Math.sin(a)).toFixed(1)} ${(y-q*Math.cos(a)).toFixed(1)}`; })),
  p:(c,...l)=>`<path fill="#${c}" d="M${l.join(' ')}z"/>`, l:(c,w,...l)=>`<path fill="none" stroke="#${c}" stroke-width="${w}" d="M${l.join(' ')}"/>`,
  d:(x,y,n,m,a,b,r,c)=>Array.from({length:n*m},(_,i)=>FLAG.o((+x+i%n*a).toFixed(1),(+y+Math.floor(i/n)*b).toFixed(1),r,c)).join(''), k:(c,...l)=>`<path fill="none" stroke="#${c}" stroke-width="4.4" stroke-dasharray="1 .95" d="M${l.join(' ')}"/>`,
  u:()=>flagOf({flag:'r 0 0 15 10 012169;l fff 2 1 .7 14 9.3;l fff 2 1 9.3 14 .7;l c8102e .8 .5 .3 14.5 9.7;l c8102e .8 .5 9.7 14.5 .3;r 5.9 0 3.2 10 fff;r 0 3.4 15 3.2 fff;r 6.6 0 1.8 10 c8102e;r 0 4.1 15 1.8 c8102e'})
};
const flagOf=t=>t.flag.split(';').map(s=>{ const [k,...a]=s.split(' '); return FLAG[k](...a); }).join('');
