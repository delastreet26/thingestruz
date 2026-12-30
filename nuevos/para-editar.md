# Los 10 niveles más flojos, para editar (30-dic-2026)

Para abrirlos en el Taller: botón **📥 Abrir…** y escribe el número de planta (por ejemplo `223`). En 🔬 Analizar tienes los caminos mínimos y las piezas que no aportan. El mismo nivel, como una línea de JSON, está en `para-editar.txt`, por si prefieres pegarlo.

| Planta | Nivel | Pasos | Ajá | Trampas | Esfuerzo | Azar |
|---|---|---|---|---|---|---|
| -223 | Espejo con palanca | 19 | 62 | 7 | ×9.6 | 1.17% |
| -225 | Botón de color | 22 | 51 | 7 | ×2 | 0.17% |
| -227 | Dos pisos, una palanca | 25 | 69 | 6 | ×21.9 | 0.67% |
| -229 | Viento con mando | 25 | 90 | 11 | ×270.6 | 0% |
| -231 | Un rayo, un interruptor | 25 | 70 | 11 | ×10.5 | 0% |
| -232 | Llave y palanca | 28 | 73 | 12 | ×13.9 | 0% |
| -234 | Vagoneta bajo el rayo | 29 | 68 | 10 | ×8.2 | 0% |
| -236 | Dos rayos y un bloque | 22 | 53 | 10 | ×5.4 | 0% |
| -239 | Cerradura y viento | 27 | 61 | 9 | ×15.1 | 0% |
| -240 | La balsa y el rayo | 31 | 67 | 11 | ×7.4 | 0% |

## -223 · Espejo con palanca

```
#..##
.....
EK...
#S#..
#...Z
#..#M
```

- **Qué falla:** Palanca a 1 casilla del inicio (demasiado fácil) y el rayo y el espejo apenas cambian el recorrido (±1 paso).
- **Qué tocar:** Aleja la palanca del inicio (4 o más casillas) y coloca el espejo y el rayo de forma que sin ellos el camino sea al menos 3 pasos más largo. Un pilar o un hueco que obligue a girar el espejo en el momento justo.
- **Piezas débiles (según la auditoría):** Z@(4,4) débil (±1), M@(4,5) débil (±1)

## -225 · Botón de color

```
#....
U..S.
r..#.
r.E..
r.B..
u.#..
```

- **Qué falla:** Esfuerzo ×2: casi no hay decisiones; el botón y la vagoneta no crean ninguna trampa.
- **Qué tocar:** Pon el botón lejos de la estación (6 o más casillas) y mete una baldosa doble o un tramo estrecho en el camino de vuelta. Si hay dos estaciones de colores distintos, un botón por cada una.

## -227 · Dos pisos, una palanca

```
.....
.#KT.
.S#..
-----
.....
.....
..ZE.
```

- **Qué falla:** Dos pisos: el rayo apenas cambia nada (±1 paso) y la palanca está a 2 casillas del inicio.
- **Qué tocar:** Pon la palanca en el piso de abajo, lejos de la escotilla, y haz que el rayo cubra varias baldosas obligatorias del piso de arriba, para que haya que decidir cuándo bajar.
- **Piezas débiles (según la auditoría):** Z@(2,6) débil (±1)

## -229 · Viento con mando

```
.....
.FV..
.I...
.....
..K..
.S#.E
```

- **Qué falla:** El fuego no cambia nada (±0): el bloque de hielo y el ventilador hacen todo el trabajo.
- **Qué tocar:** Dos fuegos y un solo bloque (hay que elegir cuál apagar y cuál rodear), o el fuego detrás de una esquina del viento. Si quieres que el hielo importe más, que el bloque tenga que empujarse dos veces.
- **Piezas débiles (según la auditoría):** F@(1,1) débil (±0)

## -231 · Un rayo, un interruptor

```
..SK#
..Z..
..#..
.E#..
.....
.....
```

- **Qué falla:** Palanca a 1 casilla del inicio y el rayo cubre pocas baldosas (±1 paso).
- **Qué tocar:** Aleja la palanca y alarga el rayo para que cubra al menos 3 baldosas que haya que pisar. Si quieres «un interruptor» de verdad, que la palanca esté detrás del rayo.
- **Piezas débiles (según la auditoría):** Z@(2,1) débil (±1)

## -232 · Llave y palanca

```
....L
.....
.C.ZK
.....
.E...
...S.
```

- **Qué falla:** El candado es un paso obligado (±0) y el rayo casi no importa (±1).
- **Qué tocar:** Pon la llave al otro lado del rayo: primero hay que apagarlo, luego coger la llave y abrir. Así el candado y el rayo dependen el uno del otro.
- **Piezas débiles (según la auditoría):** L@(4,0) débil (±0), Z@(3,2) débil (±1)

## -234 · Vagoneta bajo el rayo

```
K....
Z.S#.
..U..
..r..
..r..
..u..
..E..
```

- **Qué falla:** El rayo apenas cambia el recorrido (±1 paso) y la vagoneta va por una vía sin trampa.
- **Qué tocar:** Haz que la vía pase por debajo del rayo: la vagoneta solo puede salir con el rayo apagado, y la palanca está al lado contrario de la vía.
- **Piezas débiles (según la auditoría):** Z@(0,1) débil (±1)

## -236 · Dos rayos y un bloque

```
...#Z
EI..#
K...~
K....
..#..
S...Z
```

- **Qué falla:** Esfuerzo ×5 y los dos rayos apenas cambian nada (±1).
- **Qué tocar:** Como en el 221: cada palanca debe controlar un rayo que cubra baldosas obligatorias. El bloque de hielo debería taponar agua solo si el rayo lo permite.
- **Piezas débiles (según la auditoría):** Z@(4,0) débil (±1), Z@(4,5) débil (±1)

## -239 · Cerradura y viento

```
C.L.#
.....
K.S..
E.K..
.V...
.....
```

- **Qué falla:** El candado no aporta nada (quitándolo, la solución es la misma) y la palanca está a 1 casilla del inicio.
- **Qué tocar:** Quita el candado o pon la llave detrás del viento. Aleja la palanca del inicio. Un ventilador con el rayo que obligue a usar las dos palancas en cierto orden.
- **Piezas débiles (según la auditoría):** L@(2,0) NO APORTA

## -240 · La balsa y el rayo

```
.....
.SZ~.
K...b
....~
..E~.
.....
.....
```

- **Qué falla:** El rayo apenas cambia nada (±1) y la balsa y el rayo casi no se estorban.
- **Qué tocar:** Alarga el recorrido de la balsa, pon la palanca al otro lado del agua, y que el rayo cruce el canal justo por donde navega la balsa.
- **Piezas débiles (según la auditoría):** Z@(2,1) débil (±1)
