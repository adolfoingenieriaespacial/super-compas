/* Las maneras de jugar de los equipos que lleva la máquina. Cada equipo escoge una con el dato estilo.
     lo que hacen más o menos que los demás, de -1 a 1. Lo que no se dice es 0:
       presion   -1 esperan cerca de su marco y, cuando la ganan, salen volando; 1 salen a quitarla lejos de ahí, de dos en dos
       ancho     -1 todos juntos; 1 pegados a las bandas
       largo     -1 pase corto y sin apuro; 1 directo a los de arriba
       centros   -1 casi nunca; 1 siempre que pueden
       final     1 si van perdiendo en el segundo tiempo, se vienen todos; -1 si van ganando, se encierran
     cómo se le avisa a quien va a jugar contra ellos. Si hay varias frases, los equipos de una misma liga se las van turnando.
       {veloz}, {comba}, {barrida}, {vuela}: el jugador que tiene esa marca. {goleador}: el 9. {7}: el de esa camisa */
estilo('presion', {presion:1}, [
  'aprietan arriba, de dos en dos. Si pasás esa primera línea, te queda campo.',
  'salen a quitártela en tu propia cancha. Soltala rápido y buscá la espalda.']);
estilo('contra', {presion:-0.7, ancho:0.2, largo:0.1}, [
  'esperan en su cancha y salen volando al contragolpe, con {veloz} de primero.',
  'te dejan venir y, apenas la roban, {veloz} ya va corriendo. No mandés a todos arriba.']);
estilo('toque', {largo:-1}, [
  'la tocan corto y sin apuro, hasta que aparece {comba}. Salí a quitársela.',
  'no la sueltan: pase corto, pase corto, y de pronto {comba}. Apretalos.']);
estilo('orden', {final:1}, [
  'van ordenados, pero si pierden en el segundo tiempo se vienen todos. Ahí te queda campo.',
  'cada uno en su puesto. Eso sí: si van perdiendo, al final atacan todos.']);
estilo('bandas', {ancho:1, centros:1}, [
  'atacan por las puntas y centran todo lo que pueden. Cerrales la banda.',
  'a la banda y centro para {goleador}, una y otra vez. No lo dejés solo en el área.']);
estilo('cerrojo', {presion:-0.8, largo:0.3, final:-1}, [
  'se meten todos atrás y te dejan la bola. Movela de lado a lado, o probá de lejos.',
  'defienden con todos, y si van ganando no salen más. Meteles el primero temprano.']);
estilo('medio', {ancho:-1, largo:-0.6, centros:-1}, [
  'se juntan por el medio y la tocan al pie. Las bandas son tuyas.',
  'todo pasa por el medio, en corto y al pie. Salí por los lados, que ahí no hay nadie.']);
estilo('directo', {largo:0.8}, [
  'nada de toquecitos: pelotazo a los de arriba y a pelear el rebote.',
  'bola larga para {goleador} y todos al rebote. Ganales la primera y se acaba la jugada.']);
estilo('rayo', {presion:-0.7, largo:0.7}, [
  'esperan atrás, y apenas la ganan buscan largo a {veloz}, que es un rayo.',
  'aguantan atrás y, al ganarla, pelotazo para {veloz}. Que no te agarre saliendo.']);
estilo('jauria', {presion:1, ancho:-1}, [
  'corren todos detrás de la bola. Soltala rápido: del otro lado no queda nadie.',
  'te caen tres encima donde esté la bola. Cambiala de lado y quedás solo.']);
