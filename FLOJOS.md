# Plantas flojas (auditoría del 25-dic-2026)

Medido con `tools/audit.js 1 199` y `tools/stats.js` sobre las 199 plantas jugando la solución.
Señales: pocas decisiones (pasos, trampas), % de acierto al azar alto, piezas que no cambian la solución al quitarlas, varias soluciones mínimas.
Aviso: «pieza no imprescindible» es una señal gruesa (puede ser un falso positivo si la pieza solo evita callejones sin salida). Revisar a mano.

## A. Las del primer tramo (lo que ve la gente al empezar)
- 3 Columnas: el pilar X no cambia nada (15 pasos con y sin él).
- 8 La encrucijada: el pilar X no cambia nada; 12 % de acierto al azar.
- 10 Jefe de oficinas: el pilar X no cambia nada (27 pasos con y sin él).
- 13 Doble sentido: el pilar X no cambia nada.
- 21 La llave olvidada: 26 % de acierto al azar, solo 14 pasos y el candado no cambia nada.
- 1 Primer paso y 2 Rodeo / 5 El destello: cortas a propósito (introducción).

## B. Plantas 16-30
Piezas que no cambian nada: 16 (fuego), 18 (fuego), 19 (fuego), 23 (compuerta), 24 (candado), 25 (compuerta y candado), 26 (pilar), 27 (candado), 29 (candado), 30 (fuego y compuerta).

## C. Otras con mucho acierto al azar
- 176 Viento en contra (13 %), 163 Contradirección (13 %, la compuerta no cambia nada), 131 Vagoneta (6 %), 147 Doble trayecto (4 %).
- 177 Parabrisas: la herramienta no pudo medirla; y varias soluciones mínimas (6).

## D. Con varias soluciones mínimas (principio: solución única; revisar)
34, 53, 58, 61, 64, 65, 69, 76, 78, 80, 89, 145, 153, 155, 156, 157, 159, 160 (24 soluciones), 162, 165, 167, 171, 177.

## E. Piezas que no cambian la longitud de la solución (zona 3 en adelante)
Rayos (Z): 31, 33, 36, 37, 43, 54, 59, 65, 80, 87, 98, 105, 136, 137, 142, 143, 145, 156, 169, 172, 174, 186.
Fuego/ventiladores (F, V): 44, 48, 49, 53, 58, 63, 91, 96, 97, 99, 103, 107, 108, 144, 164, 170, 173, 191, 192, 199.
Compuertas/candados (G, L): 38, 39, 66, 78, 80, 83, 85, 90, 122, 123, 126, 128, 135, 141, 193.
Pilares (X): 40, 83, 97, 98, 117, 118, 142, 143.

## Hecho (25-dic-2026)
- Copia previa en `backup/niveles_2026-12-25_antes_de_arreglar_3-8-10-13-21.json` (volver atrás: `git checkout b6adb65 -- index.html`).
- Descubierto: un pilar (X) solo se distingue de un hueco (#) cuando hay hielo, bloques, viento o rayos. En plantas sin eso era decorativo. Plantas 3, 8, 10 y 13: pilares cambiados por huecos (misma solución); la 3 pasa a llamarse «Huecos». El primer pilar real sale ahora en la planta 11 (con hielo).
- Planta 21 (La llave olvidada) rehecha: 19 pasos, 0,13 % de acierto al azar, solución única.

## Revisión de las plantas 16–30 (26-dic-2026)
- Con `tools/essential2.js` (quitar la pieza y comparar la solución) las únicas decorativas eran: 24 (candado), 25 (compuerta y candado), 26 (pilar), 27 (candado) y 30 (compuerta). Arregladas con `tools/repair.js` (26: el pilar pasó a hueco). El resto de «NO imprescindible» de `stats.js` eran falsos positivos.
- `gemgen.js` no encuentra gemas a la vista con rodeo en 16–30: habrá que diseñarlas a mano (tiras de hielo con gema flotante).
