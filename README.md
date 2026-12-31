# SÚPER COMPAS ’26

Fútbol de recreativa con los diez clubes de la primera división de Costa Rica y 48 selecciones: escogés equipo, jugás con los dos pulgares y vas por la copa, o por el Mundial.

**Jugar: https://adolfoingenieriaespacial.github.io/super-compas/**

Es gratis y se juega en el navegador, en el teléfono o en la computadora. Tiene copa, torneo, Mundial y partidos amistosos, con cinco niveles de dificultad, y doce partidos por rescatar: duran un minuto, o poco más, y empiezan casi perdidos. El avance se guarda en el aparato de cada quien; no hay cuentas ni servidor.

Cada equipo juega a su manera: uno sale a apretar arriba, otro espera y contragolpea, otro centra todo lo que puede. Una línea antes del partido dice qué esperar. El suyo lo para cada quien en una de seis formaciones, antes del partido o en la pausa.

En el Mundial, primero hay que clasificar: ocho selecciones por zona, todas contra todas, y las cuatro primeras van. Después son 24 en seis grupos, pasan las dos primeras y los cuatro mejores terceros, y de ahí en adelante quien pierde se va. Hasta la copa hay catorce partidos, o siete si se empieza en el Mundial.

Juego de aficionados, sin relación con los clubes, las selecciones, los jugadores, la UNAFUT ni sus patrocinadores. Los jugadores, los uniformes y los escudos están dibujados para el juego: no son los oficiales ni retratan a nadie. Los nombres sí son reales: el once de cada club en la recta final del Apertura 2026, según las crónicas de los partidos, y el de cada selección en 2026, según las alineaciones del Mundial y las convocatorias de fin de año. De dónde salió cada uno está en `nombres/`. La cualidad de cada uno va por su puesto, no por la persona, y la manera de jugar de cada club es una idea para el juego, no un retrato del de verdad. Los nombres de los clubes, los estadios y los jugadores se pueden cambiar en Opciones, y solo cambian en el aparato de cada quien.

## Las dos copias

Esta es la interna: lleva los nombres reales y es para uso personal. La que se comparte en público se llama [Mejenga](https://github.com/adolfoingenieriaespacial/mejenga), y es el mismo juego con los nombres inventados.

El código se cambia primero en Mejenga. Después se copian aquí `src/`, `datos/`, `figuras/` y `pruebas/`, y se arma con `python3 src/build.py`. Lo propio de esta copia es la carpeta `nombres/`, los cuatro `icono-*.png` (amarillos), `manifest.webmanifest` y este archivo.

Con las dos carpetas una al lado de la otra, `node pruebas/nombres.js ../super-compas`, desde la de Mejenga, revisa que el código sea el mismo y que ningún nombre real haya quedado en la pública.

## Versiones

El número se ve en la portada del juego. Cada versión queda guardada completa; el número lleva a sus archivos.

| Versión | Fecha | Qué trae |
|---|---|---|
| [16](https://github.com/adolfoingenieriaespacial/super-compas/tree/453735f2b315e61d6f29a77656aec343717bf281) | 31 de diciembre de 2026 | La barrida se ve como una barrida: el jugador se tira con la velocidad que traía, el césped lo frena, va recto y se levanta. Antes salía disparado en un solo dibujo. Por dentro, los equipos, las ligas, las selecciones y los estadios van aparte del motor: se agregan o se cambian sin tocar cómo se juega |
| [15](https://github.com/adolfoingenieriaespacial/super-compas/tree/5067582b0fe58a518d6283ef59308612bdec4fc1) | 31 de diciembre de 2026 | 48 selecciones con su once de 2026, Costa Rica de primera. Hay clasificatoria por zonas y un Mundial de 24, y también se pueden usar en los amistosos. Costa Rica juega en el Estadio Nacional, y las demás, en paisajes distintos. Los nombres de sus jugadores también se cambian en Opciones |
| [14](https://github.com/adolfoingenieriaespacial/super-compas/tree/4498b184a0d546be3c38f0c2c2516c018a6a3175) | 30 de diciembre de 2026 | Cada club juega a su manera, con su formación, y una línea antes del partido dice qué esperar. La formación propia se escoge entre seis, antes del partido o en la pausa. Los nombres de los jugadores se cambian en Opciones, y solo cambian en el aparato de cada quien |
| [13](https://github.com/adolfoingenieriaespacial/super-compas/tree/e58056946550be0e47950139189c55b2da6c6fe3) | 30 de diciembre de 2026 | Los jugadores tienen nombre: aquí, el once de cada club en el Apertura 2026. Tres en cada club llevan una marca y hacen algo que los demás no: el goleador, el veloz, el de la comba, el de la barrida larga o el portero que vuela. Hay doce partidos por rescatar, de un minuto o poco más, que empiezan casi perdidos |
| [12](https://github.com/adolfoingenieriaespacial/super-compas/tree/3a70330762f42efff4deb55fff67edaa42c35381) | 30 de diciembre de 2026 | Con la bola, el tercer botón se quita al rival: autopase, quiebre y sombrero. Al que viene a quitarla se le ve venir. La bola se puede doblar, mandar más fuerte o por encima del portero, y hay pase al espacio y pared. Si casi todo se manda largo, los rivales aprenden y lo esperan |
| [11.2](https://github.com/adolfoingenieriaespacial/super-compas/tree/2ba1235e5043e186494fedd866392b11a6b7ae6c) | 28 de diciembre de 2026 | Un jugador que patea la bola en la portada y en el ícono. Los nombres de los equipos y de los estadios se pueden cambiar en Opciones, y solo cambian en el aparato de cada quien |
| [10](https://github.com/adolfoingenieriaespacial/super-compas/tree/646a595c2fb413503fc7befc6de7573b832083bf) | 28 de diciembre de 2026 | En la computadora se tira con A, se pasa con S y se cambia de jugador con la barra espaciadora, lejos de las flechas, y cada quien puede escoger sus teclas. La gradería de enfrente tiene profundidad, con cada fila más atrás y más alta. El público está sentado y solo se pone de pie con un gol de su equipo |
| [9](https://github.com/adolfoingenieriaespacial/super-compas/tree/dd6eb76275f1d017ec904e4108f0a714999d5536) | 28 de diciembre de 2026 | El partido se ve como en televisión: desde lo alto de la gradería, a media cancha, con una cámara que gira hacia donde va la bola. Quien la lleva se ve del mismo tamaño que en la 8. Cada gol se ve completo, y el mensaje sale después, abajo |
| [8](https://github.com/adolfoingenieriaespacial/super-compas/tree/73ee7bc8240add969521d16f2a73a3b662cf8480) | 26 de diciembre de 2026 | El doble de resolución: caras, manos y números que se leen, césped con textura, líneas curvas sin esquinas, bola más redonda, público más definido, casas con puertas y ventanas, y lluvia que salpica. Se juega igual que la 7 |
| [7](https://github.com/adolfoingenieriaespacial/super-compas/tree/f0a956dce52e3da38488fa8d2a6bf6620172b09e) | 26 de diciembre de 2026 | En el teléfono la cámara está más cerca; las graderías tienen el tamaño que les toca junto a los jugadores, como en televisión; el portero se mueve como portero y la bola queda en sus manos; en los penales se apunta con la rueda, la fuerza depende de cuánto se sostiene el botón y los porteros caminan sobre la línea antes de lanzarse |
| [6](https://github.com/adolfoingenieriaespacial/super-compas/tree/af9891aa631f718c3a6022f07374bb89d7339e01) | 25 de diciembre de 2026 | Se cambia de jugador con un botón; hay cabezazos, voleas, palomitas y chilenas; el público se oye y se levanta en los goles; la falta en el área es penal, y al final los goles se cuentan en palabras y se comparten |
| [5](https://github.com/adolfoingenieriaespacial/super-compas/tree/9cb8913c5b0584bfaf0d93bb6e1424467c5c7c98) | 25 de diciembre de 2026 | Se puede jugar de primera, un número en el borde señala al compañero que no se ve, hay un nivel «Intermedio» y los partidos son de unos tres goles |
| [4.1](https://github.com/adolfoingenieriaespacial/super-compas/tree/0710e3580d25af4dedfe5ec2a228a8aade5cfb48) | 25 de diciembre de 2026 | Se puede instalar en el teléfono, con su ícono, y al abrirlo arranca siempre con la versión más nueva |
| [4](https://github.com/adolfoingenieriaespacial/super-compas/tree/df6e4333f1588f26d4cb64773b035d1aaa9d4704) | 25 de diciembre de 2026 | Un empate en la copa, en las semifinales o en la final se define con tiempo extra y penales; en los amistosos se escoge |
| [3](https://github.com/adolfoingenieriaespacial/super-compas/tree/f7a3451430c50dd191d8e28d3f4c7902d8696b08) | 24 de diciembre de 2026 | Cada club juega en su propio estadio, que se ve en una toma antes del partido, y hay partidos en casa y de visita |
| [2](https://github.com/adolfoingenieriaespacial/super-compas/tree/85b417b0cefb4e8ccd83746d8d16df46e30a389a) | 23 de diciembre de 2026 | Los pies ya no se deslizan, el juego va un 22 % más pausado y Pérez Zeledón, San Carlos y Sporting llevan sus colores |
| [1](https://github.com/adolfoingenieriaespacial/super-compas/tree/ec87be1579e21763e6f282127c21116dfb5e3189) | 23 de diciembre de 2026 | Once contra once en cancha grande, figuras realistas y cuatro niveles de dificultad |

## Para quien quiera tocar el código

`index.html` es el juego completo y lo que se publica. No se edita a mano: lo arma `python3 src/build.py` con los archivos de `datos/`, de `nombres/` y de `src/`. Lo que se sube a la rama `main` queda en línea en cerca de un minuto.

- `datos/`: con qué se juega: las ligas y sus clubes, las selecciones, los estadios, las formaciones, las maneras de jugar, los partidos por rescatar y las vallas. Agregar o cambiar cualquiera de esas cosas es tocar solo estos archivos: ver [datos/LEEME.md](datos/LEEME.md). `node datos/_revisa.js` dice si algo quedó mal, en qué archivo y de qué equipo.
- `nombres/`: cómo se llaman en esta copia el juego, los clubes, los estadios y los jugadores, también los de las selecciones. Están todos ahí y en ningún otro lado: con otra carpeta `nombres/`, el mismo juego lleva otros nombres.
- `src/`: cómo se juega y cómo se ve. No nombra ningún equipo, jugador ni ciudad: `sheets.js` recibe las fichas de esas dos carpetas y `teams.js` las convierte en los equipos que usa todo lo demás. El número de versión es la línea `const VERSION` de `core.js`.
- `src/world.js`: la clasificatoria, el sorteo y el Mundial.
- `manifest.webmanifest` y los cuatro `icono-*.png`: lo que pide un teléfono para instalar el juego, con su nombre y su ícono. Instalado o no, al abrirlo y al volver a él pregunta cuál versión está en línea y arranca con esa (`newest`, en `ui.js`); si hay un partido a medias, espera.
- `figuras/`: el futbolista en tres dimensiones del que salen los 840 cuadros, contando los del público, con la posición del pie de apoyo en cada paso y la de la bola en cada dibujo del portero que la toca. Un cuadro tiene cuatro celdas por unidad de la vista, una por cada punto de la pantalla del juego. Dentro de esa carpeta, `gcc -O3 -march=native -ffast-math -fopenmp figura.c -o figura -lm` lo compila y `python3 pack.py` escribe `src/sprites.js` en una media hora con dos núcleos; con `CACHE=archivo` guarda lo que lleva y sigue donde iba.
- `src/drawings.js`: cómo se comprimen y se abren esos cuadros. Cada uno va por aparte y se abre cuando hace falta; `figuras/empaca.js` usa el mismo archivo para escribirlos, así que los dos lados nunca se separan.
- `pruebas/`: el juego se prueba solo, con Playwright (`npm install playwright`).

| Prueba | Qué revisa |
|---|---|
| `node pruebas/e2e.js` | Todo el juego a punta de toques, en ocho tamaños de pantalla |
| `node pruebas/rules.js` | Sesenta partidos en busca de reglas rotas |
| `node pruebas/soak.js` | Partidos sin parar, por si algo se traba |
| `node pruebas/bots.js` | La dificultad y cómo caen los goles, con jugadores simulados: contra todos, contra un rival, con una formación o en un Mundial completo |
| `node pruebas/estilos.js` | Las seis formaciones y la manera de jugar de cada equipo: que los once estén donde deben, que cada rival haga lo que su línea anuncia, y que la formación escogida se respete y se recuerde |
| `node pruebas/empates.js` | Los empates: qué partidos se definen, el tiempo extra y los penales |
| `node pruebas/jugabilidad.js` | Las jugadas de primera, el número en el borde, los cinco niveles y que lo guardado con versiones anteriores siga abriendo |
| `node pruebas/jugadas.js` | El botón «Cambiar», los cuatro remates en el aire, el momento de peligro, la estrella, el penal a media jugada, los goles contados, que el público solo se ponga de pie con un gol de los suyos y que el gol se vea sin nada encima |
| `node pruebas/recursos.js` | Lo que se puede hacer con la bola además de dar un toque: la fuerza, la comba y el globo; el pase al espacio y la pared; los tres amagues, y que al rival que viene a quitarla se le vea venir. También que quien solo da toques encuentre el juego de siempre |
| `node pruebas/barridas.js` | Las barridas: que nadie gane velocidad acostado, ni doble, ni vaya más lejos de lo que puede una persona; que haya un dibujo para cada momento, desde el último paso hasta estar otra vez de pie, y que todavía valga la pena barrerse |
| `node pruebas/jugadores.js` | Los nombres de los ciento diez jugadores y las cualidades de los que llevan marca: que se vean en la cancha, con quien juega y con la máquina, y cuánto vale cada una |
| `node pruebas/rescates.js` | Los partidos por rescatar: que cada uno empiece como dice, dure lo que dice y termine bien solo cuando debe; que el pito espere la última bola, y que lo rescatado se guarde |
| `node pruebas/mundial.js` | Las selecciones: que las 48 estén bien llenas; la clasificatoria, el sorteo y el Mundial, cientos de veces con números y una a punta de toques, de la portada a la copa; dónde se juega y ante quién, y lo que se guarda |
| `node pruebas/nombres.js` | Que cada quien pueda cambiar los nombres, también los de los jugadores, que nada de lo que escriba dañe el juego y que lo guardado con versiones anteriores siga abriendo. Con la carpeta de otra copia, `node pruebas/nombres.js ../otra`, que sea el mismo juego y que ninguno de sus nombres esté en esta |
| `node pruebas/teclas.js` | Las teclas de la computadora: A, S y espacio, y que cada quien pueda escoger las suyas, también a media jugada, sin mouse y con lo que ya tenía guardado; en el teléfono no cambia nada |
| `node pruebas/portero.js` | El portero: que los guantes y la bola se encuentren en cada parada, que la tenga en las manos hasta soltarla, una jugada para cada tiro y que nunca se quede como estatua |
| `node pruebas/penales.js` | Los penales: la rueda, el botón, las teclas, el mouse y el dedo sobre el marco, al patear y al atajar; los pasos de los dos porteros sobre la línea y el lado que dejan abierto; que lo que se ve sea lo que pasa, y qué tan difíciles son en cada nivel |
| `node pruebas/camara.js` | La cámara: una perspectiva real en la que quien lleva la bola siempre mide lo mismo, más cerca en el teléfono e igual en la tableta y la computadora; su jugador siempre a la vista, la rueda, la toma inicial y los penales |
| `node pruebas/instalar.js` | Que se pueda instalar en un teléfono y que siempre abra la versión que está en línea |
| `node pruebas/piernas.js` | Que el pie de apoyo se quede donde pisó |
| `node pruebas/kits.js` | Que en todos los cruces, de clubes y de selecciones, y en las dos canchas, se distingan los dos equipos, sus porteros y sus números, también en el mapa |
| `node pruebas/datos.js` | Que los datos estén completos y que `src/` no nombre a nadie; que un error se diga claro, en qué archivo y de qué equipo; y que un club, una liga, una selección, un estadio, una formación, una manera de jugar y un partido por rescatar nuevos se jueguen sin tocar el motor |
| `node pruebas/estadios.js` | Que cada equipo tenga su estadio, que todo gire junto con la cancha y la gradería tenga profundidad y el tamaño de quien se sienta en ella, y que cada partido se juegue donde el local |

El jugador de la portada y de los íconos es el mismo modelo de los del partido, con uniforme neutro. Lo dibuja `python3 figuras/logo.py`, que escribe `src/jugador.png` y los cuatro `icono-*.png` en azul; los amarillos de esta copia salen con `python3 figuras/logo.py '#ffc72c' '#f6b912'`.

Letra: Barlow Condensed, licencia SIL OFL 1.1 (ver `LICENCIA-letra-Barlow-Condensed.txt`).
