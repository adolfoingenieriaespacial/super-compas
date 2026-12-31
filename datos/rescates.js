/* Los partidos por rescatar: partidos casi terminados cuando uno llega, de un minuto o poco más. Salen en este orden, y cada uno debería ser más difícil que el anterior.
     id           con lo que se recuerda cuáles ya se rescataron: si se cambia, a quien lo tenía se le borra
     equipo, rival    los clubes, por su id; en casa: si se juega en la de uno
     marcador     cómo está al empezar, los goles de uno primero. diferencia: por cuántos goles hay que terminar arriba; 0 si basta el empate
     minuto, segundos    en qué minuto empieza y cuántos segundos quedan
     nivel        qué tan buenos son: 0 Fácil, 0.75 Intermedio, 1 Normal, 2 Difícil, 3 Experto, o cualquier punto entre dos
     lluvia       si llueve
     empieza      con qué: 'penal' (para uno), 'penal en contra' o 'esquina'. Sin eso, desde la mitad: saca quien va perdiendo, o uno si van empatados */
rescate({ id: 'gol', nombre: 'Solo falta un gol', equipo: 'CAR', rival: 'PIT', casa: true, marcador: [0, 0], diferencia: 1, minuto: 75, segundos: 90, nivel: 0 });
rescate({ id: 'empate', nombre: 'Con el empate basta', equipo: 'GRE', rival: 'BEL', casa: true, marcador: [0, 1], diferencia: 0, minuto: 77, segundos: 80, nivel: 0.5 });
rescate({ id: 'penal', nombre: 'El penal del final', equipo: 'PUN', rival: 'SIS', casa: true, marcador: [0, 1], diferencia: 0, minuto: 88, segundos: 20, nivel: 0.75, empieza: 'penal' });
rescate({ id: 'aguantar', nombre: 'A aguantar', equipo: 'BEL', rival: 'ALA', casa: true, marcador: [1, 0], diferencia: 1, minuto: 78, segundos: 75, nivel: 0.9 });
rescate({ id: 'aguacero', nombre: 'Bajo el aguacero', equipo: 'SIS', rival: 'QUE', casa: false, marcador: [0, 1], diferencia: 0, minuto: 78, segundos: 80, nivel: 0.72, lluvia: true });
rescate({ id: 'dos', nombre: 'Dos abajo', equipo: 'ALA', rival: 'GRE', casa: true, marcador: [0, 2], diferencia: 0, minuto: 72, segundos: 90, nivel: 0.75 });
rescate({ id: 'visita', nombre: 'El punto no alcanza', equipo: 'QUE', rival: 'PUN', casa: false, marcador: [1, 1], diferencia: 1, minuto: 78, segundos: 80, nivel: 0.92 });
rescate({ id: 'esquina', nombre: 'El último córner', equipo: 'PIT', rival: 'GRE', casa: true, marcador: [1, 2], diferencia: 0, minuto: 86, segundos: 45, nivel: 0.95, empieza: 'esquina' });
rescate({ id: 'encontra', nombre: 'Penal en contra', equipo: 'HER', rival: 'CAR', casa: false, marcador: [2, 1], diferencia: 1, minuto: 87, segundos: 30, nivel: 1, empieza: 'penal en contra' });
rescate({ id: 'clasico', nombre: 'El clásico', equipo: 'TIB', rival: 'ALA', casa: true, marcador: [2, 2], diferencia: 1, minuto: 78, segundos: 75, nivel: 1.3 });
rescate({ id: 'final', nombre: 'La final', equipo: 'CAR', rival: 'HER', casa: false, marcador: [1, 2], diferencia: 0, minuto: 78, segundos: 75, nivel: 1.75 });
rescate({ id: 'milagro', nombre: 'El milagro', equipo: 'PUN', rival: 'TIB', casa: false, marcador: [0, 1], diferencia: 1, minuto: 74, segundos: 90, nivel: 1, lluvia: true });
