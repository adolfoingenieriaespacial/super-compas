# Estadios

Cada archivo de esta carpeta es un estadio. Solo tiene datos: quien lo dibuja es `src/stadium.js`, que no sabe nada de ningún club. El club que no tiene archivo juega en `generico.js`, con sus propios colores.

## Agregar o cambiar un estadio

1. Copie `_plantilla.js` con otro nombre, por ejemplo `puntarenas.js`, y llene los datos.
2. Mírelo: `node estadios/_ver.js PUN`. Revisa la ficha, arma el juego y deja la imagen `e_PUN.png` en la carpeta del juego.
3. Pruébelo: `node pruebas/estadios.js`.

No hay que tocar ningún otro archivo. `python3 src/build.py` mete al juego todo lo que haya aquí, menos lo que empieza con `_`.

Los pasos 2 y 3 necesitan Playwright (`npm install playwright`).

## Datos

Solo `club` y `gradas` son obligatorios.

| Dato | Qué es |
|---|---|
| `club` | El código del club en `src/teams.js`, como `'PUN'`. Uno por archivo |
| `nombre`, `ciudad` | Salen en la toma inicial. Sin `nombre`, el partido empieza de una vez |
| `cesped` | `'natural'` o `'sintetico'`. Sin este dato, se sortea en cada partido |
| `lleno` | Qué tan lleno está, de 0.1 a 1 |
| `franja` | Metros de césped entre los anuncios y la gradería, de 0 a 2 |
| `colores` | `muro`, `techo`, `grada` y `letras`, como `'#1c4fa3'`. Sin este dato, son los del club |
| `torres` | Dónde van los postes de luz: `[3, 81]` |
| `gradas` | Las graderías de la banda del frente. Puede haber varias |
| `cabeceras` | Lo que hay detrás del marco izquierdo y del derecho: `[{ filas: 6 }, { filas: 6, visita: true }]`. Con `{}` se ven un muro y árboles |
| `paisaje` | Lo que se ve al fondo |

Los lugares van en metros a lo largo de la cancha: 0 es la esquina izquierda y 84 la derecha. Se puede pasar un poco, de -4 a 88.

### Cada gradería

| Dato | Qué es |
|---|---|
| `desde`, `hasta` | Dónde empieza y dónde termina, en metros |
| `pisos` | Las filas de cada piso, de abajo hacia arriba: `[3, 4]` son dos pisos |
| `techo` | `true` si lleva techo |
| `palcos` | Dónde van los palcos: `[28, 56]` |
| `visita` | Dónde se sienta la afición visitante: `[64, 75]` |
| `entradas` | Cuántas bocas la parten |
| `escaleras` | Cada cuántos metros hay una escalera. Si no se dice, 7 |
| `letreros` | Los textos de la franja de arriba, que se van turnando. `{CLUB}` pone el nombre del club |
| `muro` | El texto del muro de abajo |

### El paisaje

| Dato | Qué es |
|---|---|
| `cerros` | Las montañas, de la más lejana a la más cercana |
| `neblina` | `true` para bancos de neblina |
| `casas` | De 0, ninguna, a 1, muchas |
| `arboles` | Una lista con `'copa'`, `'cipres'` y `'palma'` |

Cada línea de `cerros` lleva `alto` (el punto más bajo y el más alto, de 0 a 80) y `tonos` (dos o más colores, de la cima a la falda). Puede llevar también:

- `ondas`: cuántas lomas tiene, de 1 a 20.
- `rugoso`: qué tan quebrada es, de 0 a 12.
- `bruma`: cuánto la aclara la distancia, de 0 a 0.85.
- `semilla`: otro número da otra forma.
- `cumbres`: picos puestos a mano, `[lugar, alto, ancho a la izquierda, ancho a la derecha]`. El lugar y los anchos van de 0 a 100, a lo largo del fondo.
- `siembros`: `true` para parcelas en la falda.
- `antenas`: en qué lugar de la cima van, de 0 a 100.

## Lo que ya viene resuelto

- La gradería, los muros, los anuncios, las casas y los árboles se mueven igual que la cancha. Solo las montañas y el cielo quedan casi quietos.
- La lluvia, los colores de cada club y la ropa del público.
- Si falta un dato o está mal escrito, `_ver.js` y la prueba dicen cuál es.

Si un estadio necesita algo que no está aquí, como el mar, edificios o una pista de atletismo, se agrega en `src/stadium.js` como un dato nuevo, para que lo pueda usar cualquiera, y se anota en esta guía y en la lista de datos de `pruebas/estadios.js`.
