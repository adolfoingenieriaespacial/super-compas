# Estadios

Cada archivo de esta carpeta es un estadio. Solo tiene datos: quien lo dibuja es `src/stadium.js`, que no sabe nada de ningún club. Los diez clubes tienen el suyo. Si se agrega un club sin estadio, juega en `generico.js`, con sus propios colores.

Costa Rica tiene `nacional.js`. Las otras 47 selecciones se reparten las diez fichas `seleccion-*.js`, según la tierra de cada una: el dato `tierra` de su línea en `datos/selecciones/`. El juego les pone sus colores y el nombre de su ciudad, y a cada una le acomoda distinto las casas y las montañas.

## Agregar o cambiar un estadio

1. Copie `_plantilla.js` con otro nombre, por ejemplo `liberia.js`, y llene los datos. Para cambiar uno que ya existe, edite su archivo.
2. Mírelo: `node datos/estadios/_ver.js PUN`. Revisa las fichas, arma el juego y deja la imagen `e_PUN.png` en la carpeta del juego. Una tierra se escribe entre comillas: `node datos/estadios/_ver.js '*costa'`.
3. Pruébelo: `node pruebas/estadios.js`.

Aquí no van nombres de equipos ni de estadios: están todos en la carpeta `nombres/`, y los letreros los toman de ahí. Fuera de eso, no hay que tocar ningún otro archivo. `python3 src/build.py` mete al juego todo lo que haya aquí, menos lo que empieza con `_`.

Los pasos 2 y 3 necesitan Playwright (`npm install playwright`).

## Datos

Solo `club` y `gradas` son obligatorios.

| Dato | Qué es |
|---|---|
| `club` | El `id` del club en `datos/ligas/`, como `'PUN'`. Uno por archivo. También puede ser el de una selección, como `'crc'`, o una tierra para varias, como `'*costa'` |
| `ciudad` | Sale en la toma inicial, debajo del nombre del estadio |
| `cesped` | `'natural'` o `'sintetico'`. Sin este dato, se sortea en cada partido |
| `lleno` | Qué tan lleno está, de 0.1 a 1 |
| `franja` | Metros de césped entre los anuncios y la gradería, de 0 a 8. Con 3 o más se ve menos público durante el partido |
| `pista` | El color de la pista de atletismo, como `'#b4563c'`. Va entre los anuncios y la gradería y dobla detrás de los marcos; necesita `franja` de 4 o más |
| `colores` | `muro`, `techo`, `grada` y `letras`, como `'#1c4fa3'`. Sin este dato, son los del club. `grada` puede ser una lista, y los bloques se van turnando los colores |
| `torres` | Dónde van los postes de luz: `[3, 81]` |
| `pantalla` | Dónde va la pantalla gigante, que muestra el marcador del partido |
| `gradas` | Las graderías de la banda del frente. Puede haber varias |
| `cabeceras` | Lo que hay detrás del marco izquierdo y del derecho: `[{ filas: 6 }, { filas: 6, visita: true }]`. Con `{}` se ven un muro y el paisaje: casas, árboles o cultivos |
| `paisaje` | Lo que se ve al fondo |

Los lugares van en metros a lo largo de la cancha: 0 es la esquina izquierda y 84 la derecha. Se puede pasar un poco, de -4 a 88.

### Cada gradería

| Dato | Qué es |
|---|---|
| `desde`, `hasta` | Dónde empieza y dónde termina, en metros |
| `pisos` | De abajo hacia arriba, las filas de cada piso: `[3, 4]` son dos pisos. `'palcos'` pone un nivel de palcos: `[5, 'palcos', 5]` |
| `palcos` | Si los palcos no ocupan todo el largo, dónde van: `[28, 56]` |
| `techo` | `true` si lleva techo, o `'solar'` si además tiene paneles solares |
| `visita` | Dónde se sienta la afición visitante: `[64, 75]`. En el Mundial, en cancha de otro país, las dos aficiones se reparten los bloques y esto no cuenta |
| `entradas` | Cuántas bocas la parten |
| `escaleras` | Cada cuántos metros hay una escalera. Si no se dice, 7 |
| `letreros` | Los textos de la franja de arriba, que se van turnando. `{CLUB}` pone el nombre del equipo y `{ESTADIO}`, el del estadio |
| `muro` | El texto del muro de abajo, casi siempre `'{CLUB}'` |
| `butacas` | Un nombre escrito con las butacas del primer piso, casi siempre `'{CLUB}'`. Necesita cinco filas o más, y se ve mejor si no lo parte una escalera |

### El paisaje

| Dato | Qué es |
|---|---|
| `cerros` | Las montañas, de la más lejana a la más cercana |
| `mar` | Agua delante de las montañas: `{ alto: 30, barcos: 5 }`. `alto` es hasta dónde sube el horizonte, de 6 a 45 |
| `neblina` | `true` para bancos de neblina |
| `suelo` | El color del terreno alrededor. Sin este dato, es verde; para arena, `'#d3b983'` |
| `cultivo` | Lo que se siembra alrededor: `'cafe'`, `'pina'` o `'cana'` |
| `casas` | De 0, ninguna, a 1, muchas |
| `edificios` | Igual, para edificios de tres a seis pisos |
| `iglesia` | Dónde va la iglesia del pueblo, en metros |
| `arboles` | Una lista con `'copa'`, `'cipres'` y `'palma'` |
| `semilla` | Otro número acomoda distinto las casas y los árboles |

Cada línea de `cerros` lleva `alto` (el punto más bajo y el más alto, de 0 a 80) y `tonos` (dos o más colores, de la cima a la falda). Puede llevar también:

- `ondas`: cuántas lomas tiene, de 1 a 20.
- `rugoso`: qué tan quebrada es, de 0 a 12.
- `bruma`: cuánto la aclara la distancia, de 0 a 0.85.
- `semilla`: otro número da otra forma.
- `cumbres`: picos puestos a mano, `[lugar, alto, ancho a la izquierda, ancho a la derecha]`. El lugar y los anchos van de 0 a 100, a lo largo del fondo.
- `siembros`: `true` para parcelas en la falda.
- `antenas`: en qué lugar de la cima van, de 0 a 100.

## El tamaño de las cosas

Todo se dibuja a la escala de los jugadores, y un poco más pequeño entre más atrás está, como en televisión: el público, las filas, los palcos, el techo, las casas y los árboles. Por eso durante el partido se ven el muro y las primeras filas, y el estadio completo solo en la toma inicial, que se aleja lo que haga falta para que quepa. Las medidas están al principio de `src/stadium.js`; las fichas no las repiten.

## Lo que ya viene resuelto

- La cámara no cambia de lugar: está a media cancha, a 44 metros de la banda y 20 de alto, y solo gira y acerca, como en televisión. Por eso la gradería, los muros, los anuncios, las casas, los árboles y las montañas giran junto con la cancha, y todo se pinta una sola vez.
- La profundidad de las graderías. La ficha dice qué hay y dónde; el dibujante pone cada fila más atrás y más alta que la anterior, inclina las escaleras hacia el centro, saca el techo por delante y sienta al público mirando a la cancha, tal como se ve desde la cámara.
- La lluvia, los colores de cada club, la ropa del público y el marcador de la pantalla.
- Si falta un dato o está mal escrito, `_ver.js` y la prueba dicen cuál es.

Si un estadio necesita algo que no está aquí, como un río o un puente, se agrega en `src/stadium.js` como un dato nuevo, para que lo pueda usar cualquiera, y se anota en esta guía y en la lista de datos de `pruebas/estadios.js`.
