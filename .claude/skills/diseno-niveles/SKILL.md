---
name: diseno-niveles
description: Cómo diseñar, rehacer, comprobar y publicar plantas (niveles) de Thingestruz! con calidad. Úsala siempre que haya que crear, modificar, reordenar o auditar niveles, colocar gemas, escribir consejos o traducir niveles. Responde en español.
---

# Diseño de niveles de Thingestruz!

Quien juega lo hace desde el móvil. Calidad antes que cantidad. Todo nivel se comprueba JUGÁNDOLO con las herramientas de `tools/`, nunca solo leyéndolo.

## Principios (no negociables)
1. **Una idea por nivel.** Cada pieza es imprescindible; nada decorativo ni «de relleno».
2. **Solución única** (`caminos mínimos 1`) y pocas probabilidades de acertar al azar (idealmente < 3 %; en introducciones, hasta ~7 %).
3. **2–3 mecánicas como máximo por nivel.** Mezclar más cansa y no se entiende.
4. **Solo se enseña una cosa nueva cada vez**, y su explicación (`MECH` en index.html) sale la primera vez que aparece.
5. Los niveles de la **primera tanda (1–15)** usan solo: baldosa doble, hielo, pilares y flechas. Dificultad creciente pero **no excesiva**; la 10 y la 15 son jefes (≈27 y ≈26 pasos).
6. Preferir niveles diseñados a mano o generados + revisados, nunca sueltos al azar.
7. Informar con honestidad de lo que no funciona.

## Leyenda del mapa (cada fila es una cadena)
`.` baldosa · `S` inicio · `E` salida · `#` hueco (vacío) · `2` baldosa doble · `X` pilar · `=` suelo de hielo · `I` bloque de hielo · `F` fuego · `~` agua · `b` balsa
`C` cofre (llave) · `L` candado · `o` interruptor · `G` compuerta · `K` palanca · `Z` emisor de rayo · `M`/`N` espejo · `V` ventilador · `P`/`Q` portales
`T` escotilla · `Y`/`y` ascensor/hueco · `r`/`J` vía/aguja · `U`/`u` vagoneta/estación · `B` botón de vía · `^ > v <` flechas
`@` imán · `a` baldosa azul (atrae) · `e` baldosa roja (repele) · `t` árbol (en espera)
`$` gema escondida en hueco · `h` gema sobre hielo · `R` gema sobre vía. Hay campos extra (`em`, `fan`, `jn`…) para rayos, ventiladores y agujas.
Cada nivel: `{"name","tip","map":[...],"par":N}` en `const LEVELS` (un JSON por línea). **Los nombres deben ser únicos** (las partidas se guardan por nombre). Las pistas viven en `const SOLS`.

## Trampas que ya nos costaron
- **Un pilar `X` solo se distingue de un hueco `#` cuando hay hielo, bloques, viento o rayos.** En un nivel sin ellos es decorativo (misma solución). Úsalo solo donde frene algo.
- Un rayo bajo una compuerta, un candado «decorativo», dique, portal+rayo+ventilador: ideas que no funcionaron.
- **`node essential2.js A B` es la prueba buena de piezas decorativas:** quita cada tipo de pieza y compara la solución más corta. `DECORATIVA` = la misma secuencia sigue valiendo sin la pieza (hay que arreglar el nivel); `cambia(n)`/`sin-solución` = la pieza importa.
- `stats.js` marca «NO imprescindible» cuando quitar la pieza no cambia la longitud; es una señal gruesa (puede ser un falso positivo en cerrojos en el único camino). Revisar a mano.
- Rehacer un nivel puede **quitar gemas** sin que se note. Cuenta gemas antes y después (`gemas totales`).
- Ciclos (la balsa los crea): `analyze` cuenta mal; fíate de `caminos mínimos`.
- Las plantillas muy ajustadas con `essential:true` no encuentran nada: relájalas y filtra con `stats.js`.
- El editor del móvil guarda en el dispositivo, no en el juego público. Los niveles llegan pegando su JSON.

## Qué es «decorativo» y qué no (criterio del dueño, 26-dic-2026)
- **Arreglar:** piezas con mecánica que prometen una función y no la cumplen (candado, compuerta, interruptor, cofre, espejo, ventilador, fuego, rayo). Hacen perder tiempo y parecen un fallo del puzle.
- **Dejar:** pilares y huecos que solo dan forma al tablero (escenario con personalidad) y los engaños puestos a propósito (un único señuelo en niveles difíciles, decidido y apuntado, nunca accidental).
- Si quitar el adorno no aporta nada y el nivel luce más con él, se queda.

## Flujo de trabajo
1. **Copia de seguridad** antes de tocar nada: `backup/*.json` + commit (o `git tag`). Anota cómo volver atrás.
2. **Idea → plantilla.** Escribe un JSON de plantilla con `?` como comodín: `{"name","map":["S??E?","?==??",...],"alpha":"..XX2#","minShort":22,"maxShort":40,"maxSols":1,"essential":false}` y ejecuta `cd tools && node genr.js plantilla.json 12000 6` (N intentos, semilla). Lanza varias plantillas en paralelo con `timeout` y `setsid nohup`; solo imprime al terminar.
2b. Si ya tienes un nivel con piezas decorativas, `node repair.js N 300` prueba mutaciones del mapa (intercambia casillas, abre/cierra huecos) y devuelve variantes con solución única, misma longitud, sin piezas decorativas y con las mismas gemas.
3. **Filtrar.** Pasa los candidatos por `node stats.js candidatos.json`: caminos mínimos = 1, solución, pasos, % de azar, piezas no imprescindibles (idealmente «—»).
4. **Mirarlo y jugarlo.** `N=15 node playlv.js` juega la solución con el teclado en el navegador (`win? [ true, … ]`).
5. **Insertar** en `index.html` (nombre único, consejo corto que no destripe la solución, `par`).
6. **Regenerar las pistas:** `ANY=1 node gensol2.js` y pegar el JSON en `const SOLS`. Comprobar con `node hinttest.js` (`bad: []`).
7. **Gemas** (opcional, dan la 3ª estrella): `node gemgen.js A B` busca huecos `#` donde una gema obligue a un rodeo (solo transforma `#` existentes; si no hay, añade un hueco y vuelve a buscar). Mantener el recuento total (objetivo 60–70).
8. **Traducción:** añade el nombre y el consejo nuevo a `lang/src/en_ui.py` (o `en_levels.py`) y ejecuta `python3 lang/src/build.py en`; comprueba con `LANG_TEST=en node tools/crawl_i18n.js`.
9. **Regresión:** `FROM=1 node fullplay.js` (todo GANA, `errors []`; tarda ~17 min: lánzalo en segundo plano), `node zapstart.js`, `node hinttest.js`, `node edrt.js`.
10. **Subir** a `main` de `delastreet26/thingestruz` (nada de PRs salvo que se pida), sin datos personales ni modelo en los commits.

## Auditoría
- `node audit.js 1 199` mide pasos, trampas y % de azar; `node stats.js todos.json` detecta piezas decorativas y varias soluciones. La lista viva está en `FLOJOS.md`.
- `harden.js N` (MINLEN, MAXC, GROW, RESTRICT) busca una variante más difícil con las mismas piezas.
- `leverscan.js` y `fixlever.js N` para palancas pegadas al inicio.

## Dificultad de referencia
Primera tanda: 11–27 pasos. Zonas medias: 20–30. Jefes de zona: 30–40. Un buen nivel tiene ≥ 6 «trampas» (decisiones donde equivocarse mata el intento) y < 3 % de azar. No subir la dificultad a lo bruto: un nivel largo con una sola idea es mejor que uno corto con tres.

## Señales de ajá y variantes (26-dic-2026)
- `node insight.js A B`: pasos, bifurcaciones, trampas, retrocesos, «esfuerzo intuitivo» (cuánto tantea un jugador que sigue su intuición), azar, piezas decorativas y una nota «ajá» 0–90. Es un indicio, no un veredicto.
- `node variants.js N [seg]` guarda en `variantes/planta-NNN.json` candidatas **b** (más difícil, mismas piezas), **c** (otra entrada/salida) y **m** (una pieza nueva: doble, hielo o pilar). Aún no están conectadas al juego. `sh run_variants.sh` las genera para las 199.
- Agente revisor: `.claude/agents/revisor-niveles.md`.
- `node minarrows.js A [B] [--fix]`: flechas redundantes (quita cada flecha y mira si la solución única es la misma). Una flecha que no cierra ningún camino falso se quita; `bigwalk.js` con `prune:true,minArrows:N` ya genera niveles con flechas imprescindibles. Aviso del dueño (28-dic): «muchas flechas no sirven pues solo hay un camino».
- `node review.js nivel.json`: revisión completa de un nivel editado a mano (solución única, gemas, piezas que sobran). Las gemas obligatorias se permiten en algunos casos (decisión del dueño, 28-dic-2026): avisar de ellas, pero no quitarlas por sistema.

## Forma del tablero (regla del dueño)
Sin límite duro: el motor ajusta el tablero a la pantalla del móvil (ancho y alto). Preferir niveles verticales (más filas que columnas, 5-8 columnas) porque llenan mejor la pantalla; dos pisos apilados también. Vigilar que la casilla no baje de ~30 px (≈ 10×10 u 8×16). Un nivel apaisado se ve más pequeño: señalarlo como defecto menor.
