# Thingestruz! — notas del proyecto

Responde SIEMPRE en español. Quien juega y prueba lo hace desde el móvil.

## Qué es
Puzzle pixel-art en un único archivo: `index.html` en la raíz (antes "Torre de Baldosas"; antes vivía en `torre/` del repositorio michi-fit).
Regla: pisa todas las baldosas y entra en la trampilla. Hay 199 plantas (sótanos -1…-199)
agrupadas en zonas, cada una con una mecánica nueva (hielo, llaves, rayos, viento, portales,
ascensores, vagonetas, espejos…). Objetivo: lanzamiento público en enero de 2027.
El alojamiento público (GitHub Pages + backend de ranking en Cloudflare Worker) se deja para el final.

## Principios de diseño (innegociables)
- Calidad antes que cantidad. Una idea por nivel; cada pieza es imprescindible; solución única;
  nada decorativo ni "rituales".
- Todo nivel se comprueba JUGÁNDOLO (scripts de `tools/`), no solo leyéndolo.
- Preferir niveles diseñados a mano frente a generados.
- Informar con honestidad de las ideas que no funcionan.
- No recrear juegos existentes (nombre, personajes, arte, niveles).

## Reglas de trabajo
- No crear PRs salvo que se pida. Push solo a la rama de trabajo acordada.
- Nada de datos personales (nombre, email) en el juego público ni en commits.
- No poner identificadores de modelo en commits, código ni comentarios.
- Probar siempre antes de dar algo por hecho; si falla, decirlo con la salida real.

## Estructura de `index.html`
- `const LEVELS = [` … `];` — un JSON por línea, sangría de 2 espacios (a veces `"name":"x"` sin espacio).
- Motor entre `// LOGIC CORE` y `// LOGIC END` (los scripts lo cargan con `eval`).
- Partidas guardadas en localStorage `torre-baldosas-v2`, **por NOMBRE de nivel → los nombres deben ser únicos**.
- Skins guardadas por ÍNDICE: las nuevas se añaden SIEMPRE al final de cada array (`SKIN.top/mid/bot`).
- Tienda: piezas con `shop:N` se compran con gemas (`save.bought`, `save.spent`, `gemWallet()`).
- Gemas: `$` escondida en hueco; `h` sobre hielo, `R` sobre vía (flotantes: se cogen al pasar por encima).
  Son opcionales y dan la 3ª estrella. 31 gemas en 21 plantas (+20 «gemas de maestría» en los jefes: plantas 10, 15, 20…190, 199 no; ver `isBoss()`) (eran 37: al rehacer las plantas 10 y 15 se quitaron 6, hay que recuperarlas). La tienda cuesta 36 en total: hacen falta más (objetivo 60–70).
- Balsa (`b`, tipo `T.RAFT`): flota sobre agua. Se sube andando hacia ella desde la orilla; con ella debajo, andar hacia agua la
  mueve contigo, andar hacia tierra te baja y ella se queda. No cuenta como baldosa. Desde la balsa también se toca una palanca
  vecina y se empuja un bloque de hielo (empujar «desde el agua»). Dos balsas no se pueden subir una sobre otra.
  Orden de -178…-199 pensado para que cada zona acabe en su nivel más duro (-180 Archipiélago, -190 Faro y barca). Plantas -178…-187 balsa (-188…-190: ventiladores giratorios; -191…-193: zona «LA LINTERNA», espejo→rayo→ventilador con rayo→fuego, hechas a mano sobre plantilla + `genr.js`; -199: rayo a pedido (palanca+rayo+ventilador con rayo); -198: viento tapado (interruptor+compuerta+ventilador); -194…-197: dos soplos, aduana (balsa+portal), salto helado y cruce con atajo; mismo método; El Faro acaba con tres; desde la -181 es la zona nueva «EL MUELLE»: paleta, fondo y música propios).
- Pistas (💡): `const SOLS` = solución más corta sin gemas por nivel. Regenerar con
  `ANY=1 node tools/gensol2.js` y pegar el JSON si cambia algún nivel.
- Editor ("Taller", modo creador: tocar 5 veces el logo): categorías, deshacer/rehacer, informe de análisis,
  banco de niveles, botón ✨ Nuevo.
- PWA: `manifest.webmanifest`, `sw.js`, `icons/` (se regeneran con `tools/icons.js`).

## Herramientas (`tools/`, Node; algunas usan Playwright)
- `core.js` — carga el motor (`parseLevel`, `tryMove`). Lo usan casi todos.
- `fullplay.js` (`FROM=N`) — juega todos los niveles con su solución; debe acabar en `errors []`.
- `gensol2.js` — BFS: soluciones cortas (`ANY=1` = sin gemas, sin ANY = con todas las gemas).
- `gemgen.js A B` — busca huecos donde una gema obligue a un rodeo.
- `zapstart.js`, `edrt.js`, `hinttest.js`, `shoptest.js`, `ednew.js`, `edgem.js` — comprobaciones de rayos, editor, pistas, tienda.
- `stats.js archivo.json` — analiza niveles candidatos: nº de caminos mínimos (debe ser 1), solución, pasos, % de aciertos al azar
  y qué piezas NO son imprescindibles (quitarlas no cambia nada → decorativas).
- `genr.js plantilla.json N` — busca rellenos aleatorios de una plantilla (`?` = comodín) con solución mínima única y muchas
  decisiones; así salieron las plantas -178…-187. Luego se revisa a mano con `stats.js`. OJO: `analyze` cuenta mal si hay ciclos
  (la balsa los crea): fíate del nº de caminos mínimos, no de «sols».
- `playlv.js` (`N=195 node playlv.js`) — juega la solución de una planta con el teclado en el navegador. `evcheck.js` — qué eventos usa una solución. `genr.js` admite `need:[...]` (eventos que debe usar la solución) y `essential:true`.
- `audit.js A B` — mide la dificultad de las plantas (pasos, % de azar, trampas). `harden.js N` — busca una variante más difícil con las mismas piezas (MAXC, MINLEN y RESTRICT=1 ajustan la búsqueda). Se usó en -77, -84, -88 y -141.
- `leverscan.js` — lista niveles con la palanca a ≤3 casillas del inicio (demasiado fácil).
- `diff.js N` — proxies de dificultad (estados, % de aciertos al azar).
- Casi todos escriben salidas en el directorio actual; ejecútalos desde `tools/`.
- Hay scripts antiguos de un solo uso (`patch_*.py`, `z*.js`…) que quedan como referencia; pueden tener rutas obsoletas.

## Comprobación antes de subir cambios
1. `cd tools && FROM=1 node fullplay.js` → todo GANA, `errors []`.
2. `node zapstart.js`, `node edrt.js`, `node hinttest.js` si se tocó motor, rayos, editor o pistas.
3. Si se toca un nivel o el motor: comparar huellas con `fp.js` antes/después (solo deben cambiar los niveles tocados).

## Controles (táctil)
- Deslizar en CUALQUIER parte de la pantalla mueve al muñeco (sin empezar encima de él); si el gesto es diagonal, gana el eje más largo al soltar. Un toque corto en una baldosa pegada al muñeco también lo mueve (`tapMove`). Botón ❓ en la partida: vuelve a mostrar «Cómo se juega» con una demo animada (`startMoveDemo`). Prueba: `node tools/movetest.js`.

## Fondos ilustrados del mapa
- `bg/zN.webp` (150×304) = fondo de la zona N (0-based). Hechos con ChatGPT en hojas de 3 paneles (`brand/fondos/`), cortados y reducidos. Hoy hay arte en las zonas 0 Oficinas, 1 Cámaras frías, 2 Almacén, 3 Núcleo, 4 Conductos, 5 Observatorio, 6 Sótanos, 7 Cisterna, 8 Glaciar (cueva de hielo; la cabaña nevada está guardada en brand/fondos) y 11 Laberinto (ruinas). Los de las zonas 6-8 vienen de una hoja pintada (no píxel) que se redujo y se limitó a 28 colores; el resto usa solo degradado + partículas. `BG_LIGHTS` (en index.html) guarda las luces que parpadean sobre cada fondo; `bgArt()` dibuja con parallax según el scroll. Para añadir una zona: `bg/zN.webp` + entrada en `BG_LIGHTS` (lista vacía si no hay luces). La hoja 3 sin usar: pueblo medieval de noche (panel 1).

- Hay arte en TODAS las zonas excepto ninguna: `bg/z0…z19.webp` (ver `brand/fondos/` para las hojas originales; las hojas 3 y 4 son pintadas, no píxel). Zonas 16-18 (Generador, Faro, Muelle) salen de recortes verticales de escenas cuadradas; La Linterna es un panel duplicado y reflejado; El Laberinto va centrado sobre fondo oscuro.
- El menú superior (y todas las paneles/botones) toma el color de la zona: `applyZoneChrome(z)` re-tiñe las variables `--bg/--panel/--u1…` con el tono y la saturación de la zona (la zona 0 usa el tema). Se aplica en el mapa según la zona visible y en la partida según la planta. Desactivar: `CHROME_ON=false`.

## Idiomas
- El juego está escrito en español; cada idioma es un paquete `lang/xx.js` que traduce el texto español a su idioma (frases exactas en `d`, patrones con números en `r`). `trStr()` traduce texto suelto y `tx('frase {0}',valor)` se usa donde el texto se construye en código (imagen de historias, texto de compartir, gritos). Un observador traduce todo lo que llega al DOM (texto y aria-label/title/placeholder), salvo `#editScreen` (el taller solo está en español) y lo marcado `data-notr`.
- Idioma: `?lang=xx` > elección guardada (`thingestruz-lang`) > idioma del móvil > inglés. El botón 🌐 del mapa lo cambia (recarga la página). Para añadir un idioma: añadir su código a `S` en la cabecera de index.html y a `LANG_NAMES`, y crear `lang/src/xx_ui.py`, `xx_levels.py` (199 pares nombre/consejo en orden) y `xx_fn.js`; luego `python3 lang/src/build.py xx`. Los nombres de las plantas NO se traducen en el guardado (se guarda por nombre español).
- Comprobar que no queda español: `LANG_TEST=es node tools/crawl_i18n.js` y `LANG_TEST=xx node tools/crawl_i18n.js`, y comparar `/tmp/crawl_es.json` con `/tmp/crawl_xx.json` (textos iguales = sin traducir). Prueba de detección y cambio: `node tools/langtest.js`.
- Los países del ranking se nombran con `Intl.DisplayNames`.

## Temas de color
- `THEMES` en index.html: `marca` (azul noche + amarillo + cian, por defecto), `violeta` (el aspecto original) y `mar`. Cada tema retiñe los colores violeta de la interfaz (variables `--bg`, `--panel`, `--u1…--u9`…) y el fondo de la primera zona. Cambiar de tema: botón «🎨 Colores» del mapa (solo en modo creador), o la dirección `?tema=violeta` (se recuerda en el navegador). Para añadir un tema nuevo: una línea en `THEMES`. Probar: `node tools/temas.js`.

## Lanzamiento (preparado)
- El texto de «Compartir» lleva el enlace del juego (`gameUrl()`: la dirección donde esté alojado; si no, `PUBLIC_URL` en index.html).
- Botón «📸 Imagen para tu historia» en el modal de victoria: `storyCard()` dibuja un PNG 1080×1920 (planta, estrellas, pasos, tablero sin resolver, enlace) y lo comparte con la hoja nativa del móvil (si no, lo descarga). Prueba: `N=5 node tools/storytest.js`.
- Vista previa en redes (Open Graph + `og.png`, se regenera con `node tools/ogimage.js`). Las etiquetas og:image/og:url llevan la dirección absoluta `https://delastreet26.github.io/thingestruz/`: CAMBIARLA si el sitio acaba en otra dirección o dominio.
- Hosting: este repositorio (`thingestruz`) es el juego; GitHub Pages sirve `main` desde la raíz (`.nojekyll`). Dirección: https://delastreet26.github.io/thingestruz/ . Cada cambio se publica al subirlo a `main`.
- El historial anterior del juego está en la rama `claude/mobile-game-creation-types-csv7ym` del repositorio `michi-fit` (archivado; ya no se actualiza).
- Desbloqueo diario (calendario común): `LAUNCH_DAY` (18-ene-2027, editable en index.html), `FREE_START=15` plantas abiertas el primer día y +1 cada día (medianoche local). Antes del lanzamiento también hay 15 abiertas. El modo creador (5 toques al logo) abre todas. **Ahora `NO_DAY_LIMIT=true`: todo abierto (decisión del dueño: no activar el calendario hasta tener más seguidores).** Para activarlo, poner `false` y revisar `LAUNCH_DAY`. Prueba: `node tools/daytest.js` (simula fechas con el reloj de Playwright).

## Pendiente / ideas
- Celebración al desbloquear skin en el modal de victoria y ~8 skins de reto (zona con 3 estrellas, rachas de 14/30 días, etc.).
- Palanca pegada al inicio: arreglados -105 y -143 (con `tools/fixlever.js N`). Siguen así a propósito o sin arreglo posible: -142, -154, -166, -168 (mover inicio o palanca rompe la solución única); -159 y -161 ya la pulsan tarde.
- Gemas en zonas de viento y vagonetas, diseñadas a mano (p. ej. ramal opcional).
- Botón de vía que mande dos vagonetas a la vez (hoy solo manda la primera estación adyacente) y aviso en el editor.
- Poner la 🕹️ Palanca también en la pestaña Vías del editor.
- Jefes de zona: -90 (37 pasos) y -110 (30 pasos) ya reforzados con `tools/harden.js` (GROW=1 amplía el tablero). -70 ya es jefe (33 pasos, dos pisos, bloques mensajeros). Siguen flojos: -10 y los demás finales de zona de ~20 pasos. Falta un jefe para La Linterna (-200): los intentos con plantilla + genr.js (espejo+rayo+ventilador, 30+ pasos) no dieron nivel con solución única.
- Probar con gente real, decidir ritmo de desbloqueo (todo abierto vs. diario), y al final alojamiento público + ranking.

## Plan de pulido antes y después del lanzamiento (acordado 26-dic-2026)
Fecha provisional de lanzamiento 18-ene-2027; el desbloqueo diario queda APAGADO (`NO_DAY_LIMIT=true`) hasta tener más seguidores.
**Antes del lanzamiento**
- Revisar a mano las plantas 16–30 y las de `FLOJOS.md` (piezas que no cambian nada, varias soluciones mínimas, acierto al azar alto).
- Más gemas, sin que todas estén escondidas: (1) gema a la vista con rodeo (`tools/gemgen.js`), (2) gema de maestría en los jefes (mínimo de pasos), (3) gema por logro (3 estrellas de zona, racha de 7 días), (4) escondidas, solo en algunas plantas. Recuperar las 6 quitadas en las plantas 10 y 15. `gemgen.js` solo transforma huecos `#` existentes: en la 10 y la 15 no dio candidatas; habrá que añadir un hueco al tablero y buscar de nuevo.
- Servidor del ranking (Cloudflare Worker, gratis) y analítica sin datos personales, política de privacidad, botón de apoyo, aviso «hay versión nueva».
- Revisión del inglés por una persona nativa; probar con 10–20 personas en móviles reales.
**Después del lanzamiento**
- Plantas bonus (una por zona, «5b»…), que se ganan por logro (p. ej. 3 estrellas en la zona). Posible segunda gema de otro color como llave, nunca para comprar ropa. No mezclar monedas.
- Calendario diario cuando haya audiencia (`NO_DAY_LIMIT=false`, `LAUNCH_DAY`).
- Instagram/TikTok: `tools/reel.js` (clip de una planta) y `tools/trailer.js` (tráiler 41 s con música propia de `tools/trailer_music.py`). Los vídeos van a `reels/` (ignorado por git).

## Gemas de maestría (hecho 26-dic-2026)
- Los jefes (`isBoss(i)`: plantas 10, 20, … 190 y la 15) dan 1 gema extra si se resuelven en el mínimo de pasos (`SOLS`) sin pistas. Se guarda como `mg` en `save.done[nombre]` y se incluye en el código de partida (4.º valor). `gemsTotal()` la suma.
- Buscar gemas escondidas (`$`) en plantas de suelo normal es muy difícil: `$` es una casilla opcional que se hunde al salir, así que solo vale como puente entre dos casillas que hay que pisar. `tools/gemfind.js N` y el modo `gemsExact` de `genr.js` (con `GOUT=archivo`) lo intentan; en las plantas 10 y 15 no salió nada en 10 min. Mejor: gemas sobre hielo (`h`) o por maestría/logros.

## Modo creador solo para el dueño (26-dic-2026)
- La web pública ignora los 5 toques al logo y `#creador`. En `index.html` solo está el SHA-256 del secreto (`OWNER_HASH`); el secreto no se guarda en el repositorio. El dueño abre una vez `https://delastreet26.github.io/thingestruz/?creador=<secreto>` en cada dispositivo (se guarda en localStorage `thingestruz-owner`); a partir de ahí funcionan los 5 toques como siempre.
- Archivos locales (`file:`) y `localhost` cuentan como dueño: así siguen funcionando las herramientas de `tools/`. Comprobar la web pública simulada: servir con `python3 -m http.server --bind 127.0.0.1` y `TOKEN=… node tools/ownertest.js`.
- Es protección de cliente: quien edite su localStorage o el código puede saltársela; basta para un juego gratuito. Si se quisiera más, haría falta servidor.

## Probador de variantes (27-dic-2026)
- Solo dueño: botón «🧪 Variantes» en el mapa (con el modo creador activo). Carga `variantes/planta-NNN.json` (hay que abrir el juego desde http, no desde file:), reproduce las candidatas b/c/m una tras otra y permite votar ❤️ (quedármela) o ✖ (descartar). Los votos van a localStorage `thingestruz-var`; «Copiar mis votos» da un texto con los ids (p. ej. `5m2` = planta 5, tipo m, 2.ª mejor). `👀` muestra la solución. Prueba: `node tools/vartest.js` con `python3 -m http.server 8765 --bind 127.0.0.1`.
- El campo `sol` de las variantes son dígitos (0=arriba,1=derecha,2=abajo,3=izquierda), no letras.
- Acceso dentro de la app instalada (donde no se puede escribir un enlace): 5 toques al logo abren «🔑 Código de acceso»; con el secreto correcto se guarda y recarga. Sin el secreto no hace nada.
- Revisión de variantes en curso: ver `variantes/PROGRESO.md` (estado) y `variantes/votos.json` (votos ya pasados al repositorio; el dueño los pega desde «Copiar mis votos»).

## Niveles nuevos desde cero (28-dic-2026)
- `tools/newlevel.js` (`TYPE=key|gate|keydouble|gatedouble|twokeys|ice node newlevel.js 280`): coloca piezas fijas al azar en tableros 4–6 y rellena; exige solución única, ninguna pieza decorativa, que el portal se use, azar < 1 % y nota de ajá ≥ 70. Salida en `/tmp/newlevel_<tipo>.json`.
- `nuevos/portales.json`: 8 niveles de portales con una mecánica extra (llave/candado, interruptor/compuerta, baldosa doble). Aún NO están en el juego; se ven en 🧪 Variantes → «Ver SOLO los niveles nuevos». Ids `N1`…`N8` (votos igual que las variantes). Cada uno trae nombre/consejo en español e inglés (`en`).

## Zona nueva «LAS PUERTAS» (28-dic-2026)
- La torre tiene ahora **207 plantas**: las plantas -200 a -207 son los 8 niveles nuevos de portales (`nuevos/portales.json`, orden N7, N4, N2, N6, N8, N3, N1, N5). Usan un bioma copiado de «EL LABERINTO» (`BIOMES[20]`, `BG_FX`, `BG_LIGHTS[20]`, `bg/z20.webp`, `ZONE_SONGS`). La planta -200 (índice 199) cae todavía en la zona de La Linterna y cuenta como jefe de planta múltiplo de 10 (da gema de maestría); la zona 20 empieza en la -201.
- Para añadir más plantas: añadir al final de `LEVELS`, regenerar `SOLS`, añadir nombre y consejo a `lang/src/en_ui.py`, `python3 lang/src/build.py en` y las pruebas de siempre.

## Niveles grandes de portales (28-dic-2026)
- Ideas en `nuevos/ideas-portales-grandes.md`; 7 de las 10 construidas en `nuevos/portales-grandes.json` (ids `G1`–`G7`, tableros 7×7 y 8×8; aún no están en la torre). Se ven en 🧪 Variantes → «Ver SOLO los niveles nuevos».
- Herramienta nueva `tools/bigwalk.js` (`CFG=reloj node bigwalk.js 300`, configuraciones en `bigwalk.json`): diseño **constructivo**. Primero inventa un recorrido que pisa todo (con saltos por portal, baldosas dobles, llave/candado, interruptor/compuerta o flechas) y luego dibuja el mapa a su alrededor; después exige solución única, ninguna pieza decorativa y azar < 1 %. Con mapas grandes es mucho más eficaz que rellenar al azar (`bigdesign.js`), que casi nunca encuentra nada.
- No salieron: «Cada baldosa dos veces» (con tantas dobles no hay solución única), «La tubería con fuego» y «Puente a distancia» (bloques de hielo: no hay método constructivo todavía). Para los bloques habría que simular el deslizamiento al construir el recorrido.

- (28-dic-2026) Los 7 niveles grandes G1–G7 **ya están en la torre**: plantas -208 a -214 (G3, G1, G2, G4, G6, G7, G5, de menos a más difícil). Las -208 a -210 caen en la zona 20 «LAS PUERTAS» y las -211 a -214 en la zona 21 «LOS SALONES» (`BIOMES[21]`, copia del bioma de «EL LABERINTO», `bg/z21.webp`). La torre tiene **214 plantas**; la -210 es planta múltiplo de 10 y da gema de maestría.
- iPhone instalado como app: los botones de abajo quedaban bajo la barra de inicio. `:root{--sab,--sat}` (safe-area) y `.wrap` con padding-top/bottom las respetan. Chromium no define `env()`: `node tools/safearea.js` fuerza las variables para simular el iPhone.
- La página no hace scroll nunca (`body{position:fixed;inset:0;height:100dvh}`, `overscroll-behavior:none`): los botones de abajo quedan fijos sobre la barra de inicio del iPhone. Comprobado en 375×667, 390×844 y 430×932.
- Planta -213 «Escalera de caracol» rehecha (28-dic): tenía 3 flechas de 6 sin función; ahora 4 flechas, todas imprescindibles (sin cada una hay 2–3 caminos). También se quitó una flecha sobrante de la -163. Herramienta: `tools/minarrows.js`.
- Sonido en iPhone (28-dic): `audioInit()` ya no depende de `pointerdown` (iOS solo desbloquea el audio con un toque que TERMINA: touchend/pointerup/click), reanuda el contexto si queda `interrupted`/`suspended` y declara `navigator.audioSession.type='playback'` para que el interruptor de silencio no mute los efectos (iOS 16.4+). No se puede probar aquí en un iPhone real.

## Tiempo por planta para el ranking (28-dic-2026)
- El juego mide en silencio el tiempo de reflexión de cada planta (`tPlay`, en ms): empieza en el primer movimiento, sigue al reiniciar la misma planta y se para en menús, ventanas y con la app en segundo plano. Nunca se muestra durante la partida. Al ganar se guarda `save.done[nombre].t` (mejor tiempo en segundos, solo sin pistas) y `.a` (intentos en la primera victoria). Van en el código de partida (5.º y 6.º valor) y el ranking lleva `tt` (suma de mejores tiempos) y `nt` (plantas con tiempo). El servidor aún no existe. Prueba: `node tools/timetest.js`.
- Cuando exista el servidor: ranking principal por planta+estrellas; el tiempo y los intentos sirven de desempate o para una tabla «más rápidos».

## Niveles de vagonetas nuevos (28-dic-2026)
- Ideas en `nuevos/ideas-vagonetas.md`; 7 de las 10 construidas en `nuevos/vagonetas.json` (ids `V1`–`V7`, aún no en la torre; se ven en 🧪 Variantes → «Ver SOLO los niveles nuevos», que ya solo muestra los que no están en la torre). Se hicieron con `tools/bigdesign.js` y esqueletos `v1`…`v10` de `tools/bigsk.json` (`need:"cart"`).
- No salieron: la aguja del destino (aguja + palanca), la llave en la otra orilla y la compuerta en ruta. Regla que se aprendió del motor: una estación necesita **dos** casillas vecinas pisables si quieres poder bajarte y volver a subir (las baldosas se hunden al salir); con una sola, el viaje es de ida.
- Probador de variantes: botón ✏️ en la barra abre la variante (o el nivel nuevo) directamente en el Taller para editarla (`VAR.on` se apaga para que probar en el Taller no abra la ventana de votos). Textos listos para pegar en el Taller: `nuevos/vagonetas-para-editar.txt`.

## Niveles de hielo y columnas (28-dic-2026)
- Ideas en `nuevos/ideas-hielo-columnas.md`; 6 de las 10 construidas en `nuevos/hielo-columnas.json` (ids `H1`–`H6`, aún no en la torre; se ven en 🧪 Variantes → «Ver SOLO los niveles nuevos»). Con `bigdesign.js` (esqueletos `i1`…`i10`, `strict:true`: ni siquiera un pilar decorativo) y `newlevel.js` (`TYPE=bil`).
- No salieron: cruce de dos bloques, parada técnica (agua), esquina trampa y fuego tras la esquina. Con bloques + fuego/agua casi ningún relleno al azar tiene solución única; haría falta un método constructivo que simule el deslizamiento de bloques.
- Editor (28-dic): al poner un ascensor `Y` (o un hueco `y`) se crea solo su pareja en la misma casilla del piso de abajo (o del de arriba si es el último); al borrarlo o cambiarlo se borra la pareja; si no hay segundo piso o la casilla pareja es inicio/meta, se avisa y no se pone. Solo se pueden poner dos portales de cada color (el tercero se rechaza con aviso). Prueba: `node tools/edlift.js`.
- Editor: la palanca `K` solo cambia los rayos/ventiladores en grupo A o B (y las agujas); con todo en «Siempre» (el valor por defecto al poner un rayo) no hace nada. Ahora el editor avisa al poner la palanca/rayo y `edCheck` da error si hay palanca sin nada que controlar. Para cambiar el grupo de un rayo ya puesto: elegir el rayo, elegir A/B y tocarlo. Prueba: `node tools/edlever.js`. `repair.js` acepta `LEVELFILE=archivo.json` e `IGNORE=LCG` (letras de piezas que se toleran como «decorativas» porque son un paso obligado).
- Niveles que edita el dueño y yo reviso: `nuevos/editados.json` (id `E1` = «Cabina de hielo» corregida: gemas `$` obligatorias pasadas a baldosa, el hielo decorativo recolocado; 33 pasos, solución única). Regla comprobada: una gema `$` en el único camino hace que no se pueda ganar sin cogerla, y eso rompe «las gemas son opcionales».

- (28-dic-2026) Entran en la torre tres niveles editados por el dueño y revisados: -215 «Cartero de portales», -216 «Cabina de hielo» y -217 «Relevo doble» (zona 21, que pasa a llamarse «EL ANEXO» / «THE ANNEX»). **Criterio del dueño:** se permiten gemas obligatorias en algunos casos (aquí se mantienen: la gema de la vía en -215, las dos `$` de -216 y la `h` de -217). Herramienta nueva `tools/review.js nivel.json`: informe completo de un nivel (solución única, pasos, ajá, gemas obligatorias/opcionales, y qué piezas sobran o son imprescindibles).
- «Relevo doble» se corrigió con una sola casilla: (fila 2, col 7) de `.` a `#`, que dejó la solución única (antes había dos).

## Agua, hielo y vista previa del deslizamiento (29-dic-2026)
- **Resbalar por el hielo hasta el agua te ahoga** (`drown`, muerte «¡Ahogado!», grito de agua). Los niveles hechos para que el agua frene el deslizamiento llevan `"brake":1` (plantas -89 y -90, que no se pudieron rehacer): ahí el agua frena como antes. Se rehicieron -71, -83, -92 y -82 (cambios de pocas casillas con `tools/repair.js`).
- **Vista previa**: junto al hielo se ve un punteado fino parpadeante hasta donde acabaría el deslizamiento: cian con esquinas = frenas ahí; rojo con aspa = caes, te quemas, te ahogas o te electrocutas. Se calcula con el propio motor (`slideInfo`). Prueba: `node tools/slideprev.js`.
- Niveles nuevos en `nuevos/ascensores.json` (A1–A9; método `tools/liftwalk.js`, constructivo, con ascensores, portales, llave, interruptor, dobles y flechas) e ideas de espejos en `nuevos/ideas-espejos.md`. -218 «Pared de hielo» es el nivel del dueño corregido (2 casillas).

- (29-dic-2026) `nuevos/espejos.json` (M1–M6, con `tools/mirrorwalk.js`, aún fuera de la torre) y `nuevos/ascensores.json` (A1–A9). **Cuidado con la prueba de piezas decorativas:** antes sustituía rayos, espejos, palancas, ventiladores y portales por suelo `.` (lo que añade una baldosa y hacía parecer «imprescindible» una pieza que no hacía nada); ahora los sustituye por hueco `#` (`NEUT` en `insight.js`, `essential2.js`, `review.js`, `repair.js`). Con la prueba corregida, casi todos los niveles de espejos generados al azar resultan tener piezas decorativas. Los espejos solo salen bien con generación constructiva (primero el recorrido, luego emisor y espejos en los huecos).
- Ideas de espejos que NO salieron: apunta al ventilador, espejo y palanca, hielo contra rayo, espejo sobre hielo, tres espejos con ventilador, espejo con compuerta.

- **Regla del dueño (29-dic-2026): si pasa varias versiones del mismo nivel, se conservan TODAS** (cada una es una planta distinta, con nombre propio: «Pared de hielo» -218 y «Pared de hielo II» -220). Nunca sustituir una por otra sin que lo pida. Los niveles que vota con ✖ en el probador se quitan; los que no ha votado se dejan. Los ❤️ de `nuevos/*.json` entran en la torre cuando él pegue sus votos («☰ → 📋 Copiar mis votos»).
- (29-dic-2026) `nuevos/trampillas.json` (T1–T7, `tools/twofloor.js`, aún fuera de la torre) e ideas en `nuevos/ideas-trampillas-hielo.md`. No salieron: cascada de 3 pisos, bloque y llave, el pilar que frena. El dueño autoriza reubicar niveles en la torre como yo considere (las partidas se guardan por nombre, reordenar es seguro; regenerar SOLS y hacer `fullplay.js`).

## Talar árboles (29-dic-2026) — mecánica nueva, zona 22 «EL BOSQUE»
- Árbol en pie = casilla `t` (`T.LOG`, bloquea como un pilar y detiene rayos). Caminar contra él lo TALA hacia el lado contrario al tuyo (no te mueves): la 1.ª casilla de detrás debe ser agua (pasa a `T.LOGF`, puente flotante que no cuenta como baldosa) y la 2.ª, agua (también flota) o suelo (la punta se apoya en la orilla). Si no, no cae (`treeBlocked`). El tocón queda como baldosa por pisar. Cada árbol se usa una vez y en una sola dirección: la decisión es desde qué lado talarlo y en qué orden.
- Se probó antes un tronco rodante de 2 casillas (empujar de lado, como un tubo): era un bloque de hielo que no resbala, sin idea nueva; se descartó. El dueño pidió probar la tala.
- Zona 22 (plantas -221…): paleta de bosque (hierba verde, agua azul); fondo y música aún copias de la zona 11.
- Generador: `tools/logwalk.js` (W, H, NL = árboles, NW = casillas de agua, PV = prob. de hueco; exige que la solución tale todos los árboles y cruce un puente). -221 «Primer árbol» es la prueba (20 pasos, solución única).

## Forma de los niveles (decisión del dueño, 29-dic-2026): SIN límite fijo, el motor se adapta
- `layout()` ajusta el tablero al área de juego (en un iPhone ~358×586 px): la escala la manda lo que más aprieta, ancho o alto, así que pocas columnas = casillas grandes y más filas = más pequeñas pero rellenando la pantalla. Escala en pasos de 1/4 de píxel de dispositivo (antes se redondeaba a entero y se perdía espacio) y margen de 4 px.
- Tamaños medidos de casilla (css px, iPhone 390×844): 5×5 ≈ 62, 4×7 ≈ 72, 8×9 ≈ 40, 8×16 ≈ 34, 10×10 ≈ 32. (Una estimación previa con 417 px de alto era demasiado pesimista: el área real es 586 px.)
- Aun así, los niveles nuevos conviene hacerlos verticales (más filas que columnas, 5-8 columnas): llenan mejor la pantalla. Dos pisos apilados también salen bien. No poner un límite duro de filas; vigilar que la casilla no baje de ~30 px (legibilidad de espejos, ventiladores, vagonetas).
- Hay 96 niveles más anchos que altos y 9 de 9×5 (casilla ≈ 36); se pueden rotar más adelante (cuidado con ventiladores, rayos y flechas: rehacer con revisión y `fullplay.js`).
- **Editor (29-dic-2026):** fila de botones ↑ ↓ ← → con + y − para añadir o quitar una fila o columna por cualquier lado (`edEdge`). Con varios pisos la fila se añade/quita en TODOS los pisos, así ascensores y escotillas (misma casilla relativa) siguen emparejados; quitar una fila o columna con piezas pide pulsar − otra vez. Límites ampliados a 14 columnas y 40 filas. Prueba: `node tools/ededge.js`.

## Palancas numeradas y botones de vagoneta con color (29-dic-2026)
- `s.ph` es ahora una máscara de bits: bit 0 = palanca clásica (grupos A=0 / B=1); bits 1..4 = palancas numeradas 1..4. Campo `lever:["1","2",…]` (una entrada por cada `K` en orden de lectura; "0"/ausente = clásica). Una palanca numerada invierte solo su bit.
- Grupos nuevos de rayos y ventiladores (`grpOn`): `p q r s` = encendido mientras la palanca 1..4 está en reposo; `P Q R S` = encendido cuando está tirada; `x` = encendido mientras las palancas 1 y 2 están en la MISMA posición (interruptor conmutado: tirar una lo apaga, tirar la otra lo vuelve a encender); `X` = encendido mientras difieren. Colores de palancas en `LEVCOL`; la palanca dibuja tantos puntitos en la base como su número.
- Botones de vagoneta con color: campos `btn:["1",…]` (un valor por cada `B`) y `stn:["1","0",…]` (uno por cada estación `U`/`u`, en orden de lectura; "0" = sin color). Un botón de color 1..3 maneja la estación del mismo color estés donde estés (ya no hace falta pegarlo a la vía); el botón sin color sigue pegado a su estación. Dos botones del mismo color manejan la misma estación; dos estaciones del mismo color no están permitidas (aviso del editor). Colores en `CARTCOL`.
- Editor: opciones por herramienta (`ED.opt`, valores prefijados con `c` para no confundirse con los grupos antiguos). Pruebas: `node tools/edcolor.js`, `node tools/ededge.js`. `core.js` exporta ahora también `winds, beams, grpOn, remaining`.
- `nuevos/palancas.json` (P1 «Interruptor doble», generador `tools/twolever.js`), aún fuera de la torre. Ideas pendientes: niveles con 2-3 palancas y ventiladores/rayos mixtos; vagonetas con botones de color lejos de su estación.
- (29-dic-2026) Niveles sencillos para aprender las mecánicas nuevas, aún fuera de la torre: `nuevos/palancas.json` (P1 Interruptor doble, P2 Una luz dos interruptores, P3 Cada palanca su rayo; `tools/twolever.js` con GRP, NZ, MINL, MAXL, AHA) y `nuevos/vagonetas-color.json` (VC1 Botón de color, VC2 Botón lejano; `tools/cartcolor.js`). Los 5 ganan con su solución en el probador.

## Zonas 22 «LOS MANDOS» y 23 «LA CENTRAL» (29-dic-2026) y bosque en espera
- 15 plantas con palancas numeradas y botones de vagoneta de color (-221…-235), ordenadas por dificultad e idea (generadores `tools/levgen.js`+`levgen.json`, `tools/cartgen2.js`+`cartgen2.json`, `tools/mirrorlever.js`, `tools/twolever.js`, `tools/cartcolor.js`; ideas en `nuevos/ideas-palancas-colores.md`). Zona 22 = -221…-230 (la 10.ª, -230 «Luz y sombra», cuenta como jefe), zona 23 = -231…-235 (parcial; termina en -235 «Dos colores», 35 pasos). Son BIOMES[22] y [23], clones de BIOMES[11].
- Las plantas se agrupan de 10 en 10: no se pueden mezclar zonas en una misma banda. Una zona nueva se añade SIEMPRE al final (clonar BIOMES, BG_FX, BG_LIGHTS, ZONE_SONGS y copiar `bg/zN.webp`).
- **Bosque en espera (decisión del dueño):** los 3 niveles de talar árboles (`nuevos/bosque.json`, ids F1–F3, visibles en el probador) están FUERA de la torre. El código (casilla `t`, T.LOG/T.LOGF, tala) sigue en el motor, y BIOMES[24] «EL BOSQUE» (verde/azul, `bg/z24.webp`) ya está preparado; una zona de bosque exige 10 plantas completas (o rellenar la zona 23 hasta 240 con las plantas que falten). Ideas en `nuevos/ideas-bosque.md`.
- La torre tiene 235 plantas. Ideas que no salieron: espejo+palanca con generador aleatorio (solo salió con el constructivo `mirrorlever.js`).
- (30-dic-2026) `nuevos/mezclas.json` (X1–X5: portal+palanca, palancas sobre hielo, cerradura+viento, balsa+rayo, dos rayos+bloque; `tools/levgen.js` configs m1…m6), aún fuera de la torre. Diseño de la antorcha (idea del dueño: antorcha `f`, brasero `H`, quemar árboles) en `nuevos/ideas-bosque.md`; sin implementar.
- **Editor (30-dic-2026):** botones «Tablero: ⟳ Girar / ↔ Voltear / ↕ Voltear» (`edTransform`): giran las direcciones de rayos, ventiladores, flechas y agujas y cambian ╱↔╲. Verificado con `tools/edxform.js` sobre todos los niveles de un piso (825 comprobaciones, la solución más corta no cambia). Con varios pisos solo se puede voltear ↔; con ventiladores o agujas solo se puede girar (un espejo cambia el sentido de giro de los ventiladores giratorios y el orden de las ramas de una aguja T). El informe (🔬 Analizar) cuenta ahora los caminos mínimos (`edShortest`; 1 = limpio) y ya no cuenta como «necesaria» una palanca, rayo o espejo sustituido por suelo (se sustituyen por hueco). La 🕹️ palanca también está en la pestaña Vías. Prueba: `node tools/edreport.js`.

## Imanes (30-dic-2026) — prototipo, idea del dueño
- Piezas: `@` bloque imán (fijo, como un pilar, detiene rayos y bloques), `a` baldosa azul (atrae) y `e` baldosa roja (repele); las dos de polaridad cuentan como baldosas (REQ) y al pisarlas se convierten en suelo normal. Estado en `s.ph`: bit 5 (32) = atraído, bit 6 (64) = repelido; neutral al empezar.
- Regla: el campo de un imán son cuatro líneas rectas (como rayos: pasan sobre huecos y agua, paran en lo sólido: `magField`). Tras cada paso, si estás en el campo con polaridad (`magnetMove`, dentro de `settle`): azul = vuelas hasta la casilla pegada al imán; roja = hasta el final de la línea. **Al chocar (imán o pared) vuelves a ser neutral** (siempre, incluso si ya estabas pegado: evento `magclack`). Rayo en el camino = electrocutado; aterrizar en hueco, agua, fuego o baldosa ya pisada = muerte (como el viento); salida cerrada = te paras antes. El imán actúa antes que el viento en cada ronda, pero después el viento puede volver a llevarte.
- Dibujo: `drawMagnet` (herradura roja y azul), `drawPolTile` (+ azul, − rojo), aura azul o roja en el personaje, puntitos del campo (grises sin polaridad, de color con ella). Editor: pestaña «Imanes» (🧲 🔵 🔴) y avisos en `edCheck`. Intro `MECH` «Imanes». `insight.js` neutraliza `@`→`#`, `a`/`e`→`.`.
- Prototipos en `nuevos/imanes.json` (IM1 Atraído, IM2 Repelido, IM3 Dos polaridades; generador `tools/levgen.js` con piezas `@ae`), aún fuera de la torre. Pendiente: vista previa del destino (como la del hielo), tubos/otras mezclas, imán + viento/fuego en niveles, más niveles.
- (30-dic-2026) Escalera de imanes: `nuevos/imanes.json` (IM1…IM10, tableros de 4×5 a 5×6, de 12 a 24 pasos: Atraído, Repelido, Azul y roja, Dos azules, Imán y doble, El pilar, El escudo de hielo, Dos imanes, Imán e hielo, Cuatro polaridades; sustituye a los tres prototipos) e ideas en `nuevos/ideas-imanes.md`. Con agua o fuego no salió (se comportan como un hueco: decorativos). Aún fuera de la torre.

## Torre de 260 plantas: zonas 23-25 (30-dic-2026)
- **Zona 23 «LA CENTRAL»** (-231…-240) completa: las 5 de antes + las mezclas con palancas X5, X2, X1, X3, X4 (`nuevos/mezclas.json`). OJO: «La balsa y el rayo» empezaba dentro de un rayo (`zapstart.js`): se cambió por otro candidato; `levgen.js` y `tplgen.js` ya descartan niveles que empiezan zapeados.
- **Zona 24 «LOS IMANES»** (-241…-250): la escalera IM1–IM10 (Atraído, Repelido, Azul y roja, Dos azules, Imán y doble, El pilar, El escudo de hielo, Dos imanes, Imán e hielo, Cuatro polaridades; el jefe -250 es el más largo). **Zona 25 «EL CAMPO»** (-251…-260): El anillo, Cruce de campos, Portal y campo, El otro piso, Imán y viento, El peaje del rayo, Interruptor al vuelo, Imán y cerradura, Laberinto magnético, Tirachinas (`nuevos/imanes2.json`, ideas en `nuevos/ideas-imanes-2.md`). Paleta «azul acero» (`MAGNET_BIOME`). No salieron: la cruz (7×7, ningún relleno con solución única), imán + espejo, agua/fuego con imanes (decorativos).
- Reglas añadidas al imán: gana el imán MÁS CERCANO si varios campos te cubren; si aterrizas sobre una escotilla caes al piso de abajo. Plantillas con comodines: `tools/tplgen.js` + `tplgen.json` (`wild`, `need`).
- El bosque (en espera) pasa a BIOMES[26] (`bg/z26.webp`); la torre tiene 260 plantas, zonas completas de 10 en 10 hasta la 25.
- (30-dic-2026) **Nada debe empezar dentro de un rayo.** `node tools/zapvariants.js [--fix]` revisa las variantes (`variantes/*.json`) y los candidatos de `nuevos/` y marca como malas (`bad`, ocultas en el probador) las que empiezan zapeadas: 13 variantes (33c5, 33m7, 87c1/c3-c7, 98c3, 105c3, 136c3, 142c1, 145c1) y los candidatos de espejos M1 y M3. `variants.js`, `levgen.js` y `tplgen.js` ya descartan estos niveles.

## Auditoría de piezas y nivel de calidad (30-dic-2026) — lección importante
- **Los niveles generados al azar traían piezas de relleno** (rayos que chocan con una palanca, palancas que no cambian nada, botones sin efecto, baldosas de polaridad sobrantes) y eran demasiado fáciles: el dueño los fue encontrando uno a uno (-221…-237). La prueba por TIPO de pieza (`insight.js`, `essential2.js`) no lo detectaba. **Regla: todo nivel nuevo, hecho a mano o generado, debe pasar la auditoría por INSTANCIA** (`node tools/instaudit.js A B`: quita cada rayo, palanca, ventilador, espejo, botón, imán y baldosa de polaridad una a una; si la solución más corta no cambia y sigue siendo única, la pieza «no aporta»; con `--weak` también marca baldosas con efecto ≤ ±1 paso). `leveraudit.js` hace lo mismo para grupos de palancas; `auditlib.js` y `instaudit.js` están enchufados a `levgen.js`, `tplgen.js`, `cartgen2.js` y `mirrorlever.js`.
- **Preferir niveles diseñados a mano** (principio del dueño, reiterado): el generador aleatorio no consigue solución única en tableros de 5×7 o más con piezas obligatorias; la mutación (`tools/evolve.js`, parte de un nivel y lo muta hasta que cada pieza aporte) solo arregló 221, 228, 236 y 252. `tools/chk.js '<json>'` da el informe rápido de un nivel escrito a mano (única, pasos, ajá, trampas, esfuerzo, piezas que no aportan). `tools/cleanlevels.js N…` quita las piezas inútiles manteniendo la solución única.
- Estado tras la limpieza: se quitaron las piezas que no aportaban y se renombraron los niveles cuya idea cambió (-222 «Una luz, un interruptor», -224 «Viento con interruptor», -226 «Palanca y rayo», -231 «Un rayo, un interruptor», -233 «La vagoneta», -235 «Dos vagonetas», -237 «Palanca sobre hielo»). **Siguen siendo demasiado fáciles o flojos y hay que rehacerlos a mano:** -222, -223, -224, -225, -227, -229 (el hielo aporta poco), -231, -232, -234, -236, -239, -240 y los primeros de imanes (-241…-244, -246, -254). El nivel -216 «Cabina de hielo» (del dueño) tiene espejos/rayo que no aportan.
- Ideas de diseño a mano pendientes: tres rayos (grupos p, q, x) con dos palancas (cada palanca esencial); dos palancas esenciales con un solo rayo `x` no es natural (la segunda palanca solo vuelve a encender el rayo y nada obliga a ello).
- (30-dic-2026, tarde) **-222 «Palancas cruzadas»** rehecho (parte de la estructura buena del -221 y cambia los grupos de los rayos a `x` y `q`: un rayo obedece a las dos palancas y el otro solo a una; 20 pasos, ajá 77, todas las piezas aportan). **El editor ya audita cada pieza** (🔬 Analizar → «No aportan nada…», `edInstAudit`) y ya no usa la comprobación débil por tipo para rayos, palancas, ventiladores, espejos, botones, imanes y baldosas de polaridad. Herramientas nuevas: `tools/augment.js base.json M,N [minl]` (prueba una pieza en cada casilla libre de un nivel base), `evolve.js` con gradiente para niveles sin solución. Pendiente de diseñar a mano (el dueño se ofrece a terminarlos en el taller): -223, -225 y el resto de la lista de flojos.

## Zona 26 «LAS JOYAS» (-261…-270), 31-dic-2026
- Diez plantas nuevas hechas con los generadores CONSTRUCTIVOS (primero se inventa el recorrido, luego se dibuja el mapa: `liftwalk.js`, `bigwalk.js`), que son los que mejor funcionan, y con la auditoría por pieza enchufada (`auditInst` con solo «NO APORTA»): Llave y ascensor, Interruptor y ascensor, Ascensor y portal, El único ascensor, Un ascensor por sentido (tableros de 5×9, 2 pisos); Reloj de arena, Dos pares de portales, Llave del otro lado, Caracol de portales, El atajo (7×7 y 8×8, portales). Todas con ajá ≥ 87, solución única y 25-33 pasos; el jefe -270 es «El atajo» (33 pasos, esfuerzo ×318). Paleta ámbar (`BIOMES[26]`), registro en `nuevos/joyas.json`. El bosque en espera pasa a BIOMES[27] (`bg/z27.webp`). La torre tiene 270 plantas.
- `node tools/poolaudit.js` audita los candidatos de `nuevos/*.json` que no están en la torre (limpios y fuertes: ascensores A2, A5, A6, A7, A8, trampillas T6, vagonetas V1, V3, hielo H3; con piezas que no aportan: casi todos los de hielo (`=`), espejos M2/M4/M6, T4, T7). Los candidatos aún sin votar del dueño NO se han metido en la torre.
- Lección: la búsqueda constructiva da niveles buenos; el relleno aleatorio y la mutación, no. Para niveles nuevos usar `liftwalk.js`/`bigwalk.js`/`bigdesign.js` con configuraciones nuevas.

## Zona 27 «LA REVANCHA» (-271…-276): variantes mejoradas (31-dic-2026)
- Seis variantes de niveles ya creados, cada una con una pieza o pareja nueva y comprobada: -271 Palanca sobre hielo con doble (+ baldosa doble), -272 Dos imanes y compuerta (+ interruptor y compuerta), -273 Imán, hielo y portales (+ dos portales), -274 Portal, campo y llave (+ llave y candado), -275 El peaje con doble (+ doble), -276 Imán, cerradura y doble (+ doble). Se conservan los originales (regla del dueño: las variantes se añaden, no sustituyen). Herramienta: `tools/varaugment.js` (`FLOOR=N`; prueba una pieza, o una pareja interruptor+compuerta / llave+candado / dos portales, en cada casilla libre y exige solución única, más pasos que el original, ajá ≥ el del original y auditoría por pieza limpia). De 31 niveles base solo 6 admitieron una variante: añadir una pieza casi siempre rompe la unicidad o la deja sobrante. Registro en `nuevos/variantes-mejoradas.json`. Paleta rosa (`BIOMES[27]`), el bosque en espera pasa a BIOMES[28]. Los niveles con suelo de hielo usan siempre las baldosas cálidas (`WARM_TILES`), sea cual sea la zona. La torre tiene 276 plantas.

## Clásicos con imán: zonas 27 (completa) y 28 «LOS CLÁSICOS» (31-dic-2026)
- Nueve niveles de las 199 primeras plantas con un imán y baldosas de polaridad (o doble / pilar) añadidos: -277 Cruce helado, -278 Vuelta obligada, -279 Cámara frigorífica, -280 Otra vez al andén (completan la zona 27 «LA REVANCHA», que queda con 10) y -281 Inundación, -282 Andén helado, -283 Cruce con atajo, -284 Archipiélago, -285 Dos barcas (zona 28, parcial; paleta verde azulado, `BIOMES[28]`). Todos «<clásico> con imán». Se conservan los originales. Registro: `nuevos/clasicos-con-iman.json`; herramienta `tools/varaugment2.js` (`FLOOR=N`: coloca al azar paquetes `@a`, `@e`, `@ae`, `@2`, `@aX`… y exige solución única, más pasos, ajá ≥ base + 8 y auditoría por pieza limpia). De 102 bases clásicas probadas (2 pasadas de 2 min) solo 14 admitieron variantes y se eligieron las 9 mejores; las flojas (esfuerzo ×4-9: plantas 8, 66, 179, 182, 186) quedan sin usar. El bosque en espera pasa a BIOMES[29] (`bg/z29.webp`). La torre tiene 285 plantas.

## Probador de niveles y agente (31-dic-2026)
- `node tools/probar.js A B` da el informe de calidad por planta (pasos, ajá, trampas, esfuerzo, azar, piezas que no aportan o débiles, palanca cerca del inicio, inicio zapeado, tamaño de casilla) y avisa si la segunda mitad de una zona es más fácil que la primera. Agente `.claude/agents/probador-niveles.md`: lo usa para probar las plantas nuevas y devolver qué mejorar (no edita nada). Primer informe sobre -221…-285: 44 de 65 sin avisos; con avisos los -221…-234 (palanca pegada al inicio, esfuerzo bajo), -236, -239, -240, -243, -244, -246, -254 y -271. La zona 27 se reordenó por esfuerzo creciente.

## Zona 28 completa y zona 29 «LOS CLÁSICOS II» (31-dic-2026, tercera pasada)
- Diez clásicos más con una pieza nueva (`varaugment2.js` con paquetes ampliados: interruptor+compuerta(+doble), llave+candado, dos portales(+doble), imán): -286 Dos pisadas con interruptor, -287 Vía muerta con portales, -288 Brisa con interruptor, -289 Hielo por el portal con llave, -290 Dos vías con interruptor (completan la zona 28) y -291 La llave olvidada, -292 Archivo muerto, -293 Barca de ida tren de vuelta con imán, -294 Deshielo con imán, -295 Viaje redondo con interruptor (zona 29 «LOS CLÁSICOS II», paleta violeta, `BIOMES[29]`, parcial). Registro `nuevos/clasicos-con-mas.json`. Bosque en espera → BIOMES[30] (`bg/z30.webp`). La torre tiene 295 plantas; auditoría limpia y fullplay -285…-295 con `errors []`.
- Pendiente (lista del probador): rehacer o endurecer -223, -225, -227, -229, -231, -232, -234, -236, -239, -240, -243, -244, -246, -254 y revisar la palanca pegada al inicio de -221, -222, -226, -230, -271. Ver `nuevos/para-editar.md`.

## Variantes en el mapa (31-dic-2026)
- `const VARIANTS` (index.html): 34 variantes b/c/m de las plantas -1…-17 (las votadas con corazón; una por tipo). Del botón de cada planta superada sale una línea fina hacia la derecha con un cuadrado por variante; el zigzag sigue centrado y el mapa tiene un pequeño scroll horizontal (`--vw`) para verlas.
- Requisitos (`varRule`): b = gemas (se gastan), c = ★★★ en la original, m = mejor racha de N días. Estado en `save.vbuy`/`save.vdone` (clave `nombre|letra`), incluido en el código de guardado (`vd`).
- Se juegan con el modo prueba (`startVariant` → `TEST` con `_vp`), pistas con la solución de la variante. Prueba: `node tools/varmap.js` (servidor en el puerto 8765). Maquetas anteriores: `tools/maqueta_variantes*.js` (solo dibujos).
- `daytest.js` espera 199 plantas: está desfasado, no es fallo del mapa.
- 1-ene-2027: `VARIANTS` ampliado a 154 variantes en 85 plantas (las de -1…-17 votadas + las de -221…-295 generadas con `run_variants3.sh` y elegidas con `pickvars.js`: solución única, todas las piezas aportan, la solución gana). Comprobación: `node tools/varcheck.js`. Coste de `b` limitado a 8 gemas; `m` pide 3/5/7 días según la planta. Idea del dueño pendiente: cuerda/ascensor y variantes como «puertas» (`tools/maqueta_variantes4.js`, solo dibujo).

## Detrás del telón (1-ene-2027)
- `backend/`: Worker de Cloudflare + D1 (`worker.js`, `schema.sql`, `wrangler.toml`, `admin.html`, guía en `README.md`, prueba `node backend/test_worker.js`). Rutas: `/top`, `/score`, `/events`, `/error`, `/feedback`, `/admin/summary`. **Sin desplegar**: hace falta cuenta de Cloudflare del dueño; después poner la dirección en `NET.API_URL` (index.html).
- Cliente: `STATS` (eventos anónimos: level_start/win/quit, variant_*, hint, undo, restart, install, session; el id de sesión solo vive en memoria; no envía nada mientras `NET.API_URL` esté vacío o el jugador lo desactive en «ℹ️ Info»), informe de errores (máx. 3 por visita), comentarios, `GAME_VERSION`, aviso «Hay una versión nueva» cuando cambia el service worker. Prueba: `node tools/backendtest.js` (servidor en 8765).
- `privacidad.html` (es/en), `404.html`, `robots.txt`. La privacidad menciona Cloudflare y el borrado a 120/60 días: si cambia el backend, actualizarla. Pendiente del dueño: revisión legal y un contacto propio si lo quiere.
- 1-ene-2027 (tarde): **variantes por mecánica**. `VARIANTS` admite `k` = nombre de mecánica (`MECHV`: doble, hielo, bloque, puente, balsa, llave, interruptor, palanca, viento, portal, flechas, imán, pilar) con campos opcionales `em`/`fan`. En el mapa la puerta lleva el icono de la mecánica; aparece cuando el jugador ha superado la planta original Y la planta que introduce esa mecánica (`mechIntro`); pide ★★★ en la original. Generador: `tools/mechvar.js N mecánica [seg]` (amplía el mapa, coloca las piezas; exige solución única, todas las piezas aportan, ≥1,5× pasos, ajá y esfuerzo ≥ original, azar ≤35 %), lanzador `run_mechvar.sh`, inserción `mergemech.js` (hasta 6 por planta), revisión visual `varsheet.js`. Plantas -1…-20: 77 variantes con mecánica (sin resultado: -10, -13, -15, -19, -20). Candidatas «Primer paso» pequeñas: `nuevos/primer-paso-mecanicas.json`. Aviso: son rellenos al azar que pasan la auditoría, no niveles diseñados a mano; conviene que el dueño las pruebe y descarte las flojas.
- 1-ene-2027 (noche): tanda -21…-45 con `run_mechvar.sh 21 45 40`: solo 20 variantes pasan el filtro (plantas grandes, el relleno al azar apenas acierta; `MAX=3 node mergemech.js`). Para plantas grandes hará falta un generador constructivo o diseño a mano. Logros (`achList`, 🏅): un sello por mecánica (3 variantes superadas) + metas generales; prueba `tools/achtest.js`.
- 2-ene-2027: tercera tanda (plantas pequeñas -46…-219 con `run_mechvar_list.sh`, más `tools/bossvar.js` para jefes: escalada por mutación con las piezas de la mecánica). 56 variantes nuevas (sin pilar: `SKIP=pilar MAX=3 node mergemech.js`); jefe -10 con hielo (27→31 pasos). Quedan sin variantes con mecánica las plantas grandes (necesitan generador constructivo o diseño a mano).
- 2-ene-2027: **estadísticas con permiso (opt-in)**: `STATS.on()` exige `save.stats===true`. Al primer arranque (solo si `NET.API_URL` está puesto) `askConsent()` pregunta; si acepta se guarda `save.aid` (código aleatorio anónimo) y se envía como `a`; si desactiva en «ℹ️ Info» se borra. El Worker guarda `aid` en `events` y el panel muestra activos por día, instalados y retención D1/D7. `CF_BEACON` (index.html) vacío: pegar el token de Cloudflare Web Analytics para activarlo (solo carga con permiso). Si la base D1 ya existía: `ALTER TABLE events ADD COLUMN aid TEXT NOT NULL DEFAULT ''`.
- 2-ene-2027: **auditoría de mecánica** (`tools/mechaudit.js`, `prunemech.js`): la auditoría pieza a pieza NO detectaba mecánicas de parejas/baldosas (portales, llave+cerradura, interruptor+compuerta, bloque…): el dueño encontró «Primer paso» con portal que se pasaba sin portal. Ahora se neutralizan TODAS las piezas de la mecánica y se compara la solución (`mechUsed`); para imanes además se exige un vuelo de ≥2 casillas (`flightsOK`; antes se podía quedar pegado al imán sin efecto visible). Se quitaron 26 variantes que no la usaban (quedan 127 con mecánica). `mergemech.js` ya lo aplica. Botón ✏️ (solo modo creador) en la barra del juego: abre el Taller con la planta/variante (nombre «Planta · mecánica»); el dueño copia el texto (📋) y se lo pega a Claude, que lo actualiza en `VARIANTS`. Prueba: `tools/editvar.js`.
- 2-ene-2027: flujo de pulido con el dueño: yo genero la base (auditada) y él la perfecciona. Modo creador: al abrir la ficha de una variante o al superarla salen las marcas «👍 Bien / ✏️ Retocar / ✖ Quitar» (`save.vrev`, clave «Planta|variante»); ℹ️ Info → «📋 Copiar revisión de variantes» da la lista para pegarla en el chat. Para retoques: botón ✏️ → Taller → 📋 Copiar texto → pegarlo en el chat → actualizar `VARIANTS`. Prueba: `tools/revtest.js`.
- 2-ene-2027: **gemas nuevas**: `w` = flotante sobre AGUA (se coge cruzando encima en balsa; `fg`), `H` = OCULTA en suelo de hielo (solo cuenta si te PARAS en esa casilla; `L.fgs`, se dibuja a media opacidad). Están en el Taller (categoría Gemas), cuentan en `gemsTotal` y en el informe. Prueba: `tools/gemtest.js`. Pendiente: gema sobre baldosa normal (necesita estado extra) y bajo bloque de hielo.
