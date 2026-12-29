# 10 ideas con palancas numeradas y botones de color (29-dic-2026)

Reglas del motor: palancas 1–4 (cada una cambia su bit); rayos y ventiladores con grupo `p q r s` (encendido con la palanca en reposo), `P Q R S` (encendido al tirarla), `x` (encendido si las palancas 1 y 2 están en la misma posición: interruptor conmutado) y `X` (si difieren). Botones y estaciones de vagoneta con color (azul, verde, amarillo): un botón maneja la estación de su color estés donde estés; dos botones del mismo color manejan la misma estación.

1. **Interruptor de escalera** (palancas 1 y 2 + ventilador `x`). Un solo ventilador que cierra el paso; una palanca lo apaga, la otra lo vuelve a encender. *Ajá:* una palanca por sí sola no basta: hay que tirar de las dos en el orden y desde el sitio justo.
2. **Tres palancas, tres rayos** (`p`, `q`, `r`). Cada palanca apaga su propio rayo. *Ajá:* decidir en qué orden tirarlas para ir abriendo el camino sin cortarte el paso.
3. **Luz y sombra** (rayos `x` y `X`). Dos rayos que se alternan: cuando uno está encendido, el otro no. *Ajá:* la misma tirada que abre una puerta cierra la otra.
4. **Espejo con palanca** (rayo `p` + espejo). El rayo apagado deja pasar, pero el espejo lo desvía cuando se enciende. *Ajá:* mover el espejo antes de encender el rayo.
5. **Viento con mando** (ventilador `P` + bloque de hielo + fuego). El ventilador empuja el bloque hacia el fuego solo cuando tiras la palanca. *Ajá:* poner el bloque en la línea del viento antes de encenderlo.
6. **Dos botones, una estación** (dos botones azules). Uno cerca de la vía y otro al otro lado del tablero manejan la misma vagoneta. *Ajá:* el botón de la otra punta evita volver atrás.
7. **Dos colores** (dos vías, botones azul y verde). Dos vagonetas, cada una con su botón de color. *Ajá:* no confundir qué botón maneja qué vagoneta.
8. **Vagoneta bajo el rayo** (vagoneta + rayo `p`). La vía pasa bajo un rayo; hay que apagarlo con la palanca antes de mandar la vagoneta. *Ajá:* primero la palanca, luego el botón.
9. **Llave y palanca** (cofre + candado + rayo `p`). El candado bloquea el camino a la palanca que apaga el rayo. *Ajá:* orden entre coger la llave y apagar el rayo.
10. **Dos pisos, una palanca** (escotilla + rayo `p` en el piso de abajo, palanca arriba). La palanca de arriba cambia el rayo del piso de abajo antes de bajar. *Ajá:* una acción arriba que solo tiene efecto abajo.

Método: `tools/levgen.js` (palancas, rayos, ventiladores y piezas sueltas) y `tools/cartgen2.js` (vagonetas con color), con solución única, sin piezas decorativas, azar < 1 %. Se prevé que no salgan todas.
