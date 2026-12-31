# Datos del juego

Aquí está todo lo que se puede agregar o cambiar sin tocar cómo se juega: ligas, clubes, selecciones, estadios, formaciones, maneras de jugar, partidos por rescatar y vallas. El motor, que es `src/`, no nombra ningún equipo, jugador ni ciudad: juega con lo que encuentre aquí.

Los nombres van aparte, en `nombres/`, porque cada copia del juego tiene los suyos. Todo lo de `datos/` es igual en todas.

| Archivo | Qué tiene |
|---|---|
| `ligas/` | Un archivo por liga, con sus clubes |
| `selecciones/` | Un archivo por zona del Mundial, con sus países. Salen en el orden del nombre del archivo |
| `estadios/` | Un archivo por estadio: ver [estadios/LEEME.md](estadios/LEEME.md) |
| `formaciones.js`, `estilos.js` | Cómo se para un equipo y cómo juega |
| `rescates.js` | Los partidos por rescatar |
| `vallas.js` | Lo que dicen las vallas de la cancha |
| `../nombres/juego.js` | Cómo se llama el juego en esta copia |
| `../nombres/` los demás | Cómo se llaman los clubes, sus estadios y todos los jugadores |

Después de cualquier cambio:

1. `node datos/_revisa.js` dice si falta algo o si algo está mal, en qué archivo y de qué equipo.
2. `python3 src/build.py` arma el juego. También revisa, y si algo está mal, no lo arma.
3. `node pruebas/datos.js` prueba que se puede jugar con lo que haya. Necesita Playwright (`npm install playwright`).

## Qué tocar para cada cosa

| Para… | Hay que… |
|---|---|
| Cambiar un jugador | Escribir el nuevo en la lista `jugadores` de su equipo, en `nombres/`. Van del 1 al 11 por su puesto: portero, laterales (2 y 3), centrales (4 y 5), medio campo (6, 8 y 10), extremos (7 y 11) y delantero (9) |
| Cambiar los colores, la fuerza, la formación o la manera de jugar | Cambiar ese dato en la línea del equipo |
| Agregar un club | Agregar su línea en la liga y su nombre en `nombres/`. Con eso ya sale al escoger, en la copa, en el torneo y en los amistosos. Juega en el estadio genérico, con sus colores, mientras no tenga uno propio |
| Cambiar un club por otro | Lo mismo, y quitar la línea del que se va, su nombre y su estadio. Si estaba en un partido por rescatar, el revisor lo dice |
| Agregar una liga | Copiar un archivo de `ligas/`, con cuatro clubes o más, y agregar sus nombres en un archivo de `nombres/`. La copa y el torneo se acomodan solos a cuántos son, también si son impares |
| Agregar una selección | Agregar su línea al final de su zona y sus once en `nombres/selecciones.js`. Siempre van cuatro de cada zona al Mundial |
| Agregar un estadio | Copiar `estadios/_plantilla.js` |
| Agregar una formación, un estilo, un partido por rescatar o una valla | Agregarlo en su archivo, que dice arriba qué es cada cosa |

## Un equipo

| Dato | Qué es |
|---|---|
| `id` | Con lo que se le reconoce en todos los archivos y en lo guardado: tres letras, mayúsculas para un club y minúsculas para un país. No sale en la pantalla. **No se cambia nunca**: a quien tuviera algo empezado con ese equipo se le perdería |
| `ciudad` | De dónde es |
| `nivel` | Cuatro números del 1 al 5: ataque, defensa, velocidad y técnica |
| `marcas` | Los dos que, además del 9, hacen algo que los demás no, cada uno según su puesto: `veloz`, el 7 o el 11; `comba`, el 10; `barrida`, el 4 o el 5; `vuela`, el 1. Como `{7:'veloz', 10:'comba'}` |
| `formacion`, `estilo` | Uno de los de `formaciones.js` y uno de los de `estilos.js` |
| `aviso` | Si se quiere, cómo se le avisa al rival, en vez de lo que dice su estilo. `{11}` pone el nombre del que lleva esa camisa |
| `uniforme` | Camisa, segundo color, pantaloneta, medias, dibujo (`liso`, `rayas`, `franjas` o `banda`), número y, si la tiene, la camisa de visita |
| `portero` | Su camisa y su pantaloneta. Sin este dato le toca uno de siete colores, por turnos |
| `escudo` | Si no lleva el mismo dibujo que la camisa. Puede ser `mitades` |
| `antes` | Solo para los clubes que en la versión 10 o antes se guardaban con otro código |

Y además, de una selección:

| Dato | Qué es |
|---|---|
| `nombre` | El del país, hasta 16 letras |
| `estadio` | Dónde juega. Sin este dato sale el nombre de la ciudad |
| `tierra` | Qué hay alrededor de su cancha: una de las fichas `estadios/seleccion-*.js`. No hace falta si tiene estadio propio |
| `continente` | Solo si no es el de su zona. Dice en qué Mundiales se puede jugar en su cancha |
| `aspecto` | Once números, uno por jugador: cuál de las siete maneras de verse de `LOOKS`, en `src/view.js` |
| `bandera` | Con qué se dibuja, por partes separadas con `;`, cada una encima de la anterior, en 30 de ancho por 20 de alto. Los colores van sin `#` |

Las partes de una bandera: `h` y `v`, franjas acostadas o paradas, con sus colores; `r x y ancho alto color`, un rectángulo; `o x y radio color`, un círculo; `s x y radio color`, una estrella; `p color x y x y…`, una figura; `l color grueso x y x y…`, una línea; `d x y cuántos a lo ancho, cuántos a lo alto, separación a lo ancho, a lo alto, radio color`, puntos en filas; `k color x y x y`, tres barras; y `u`, la bandera del Reino Unido en la esquina.

## Lo que la gente tiene guardado

Se guarda con los `id`, en el teléfono de cada uno. Cuando sale una versión nueva:

- Las opciones, los nombres que cada quien cambió y los partidos rescatados se quedan siempre.
- Si una liga gana o pierde un club, el torneo que alguien tuviera empezado en ella no sigue. La copa sigue, si están todos sus equipos.
- Con las selecciones es igual: una clasificatoria empezada no sigue si cambian los países de una zona. Un Mundial ya sorteado sí.

Por eso conviene hacer esos cambios entre un torneo y otro.
