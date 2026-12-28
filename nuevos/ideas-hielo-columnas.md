# 10 ideas: choques contra columnas (hielo y bloques) — 28-dic-2026

Cómo funciona hoy (leído del motor): el suelo de hielo (`=`) te hace resbalar hasta la primera casilla que no sea hielo; un **pilar** (`X`) te frena justo antes de él. El bloque de hielo (`I`) se empuja caminando contra él: resbala hasta chocar con un pilar, otro bloque, el borde o un hueco, y si llega al fuego (`F`) lo apaga y si cae al agua (`~`) hace de puente. Un pilar solo se distingue de un hueco cuando hay hielo o bloques: aquí los pilares **sí** tienen que ser imprescindibles.

1. **Frenos de columna** (hielo + pilares). Un mar de hielo con baldosas sueltas; para parar justo donde quieres hace falta una columna al lado. *Ajá:* las columnas son los frenos y hay que llegar a cada baldosa desde el lado correcto.
2. **Billar a tres bandas** (bloque + pilares + fuego). El bloque no llega al fuego en línea recta: hay que frenarlo contra una columna, rodear y empujarlo desde otro lado. *Ajá:* un bloque parado contra una columna es un bloque «aparcado» para volver a empujarlo.
3. **Cruce de dos bloques** (dos bloques + pilar + fuego). Un bloque sirve de tope para el otro, que sale disparado contra la columna y se queda justo donde hace falta. *Ajá:* el primer bloque es un freno, no un proyectil.
4. **Parada técnica** (bloque + pilares + agua). Si empujas el bloque al agua desde el sitio equivocado, cae donde no hace puente. Una columna lo para antes. *Ajá:* el puente se coloca en dos tiempos.
5. **Pared de hielo** (varios bloques + pilares). Una fila de bloques cierra el paso; hay que empujarlos en el orden que no los atasque. *Ajá:* el primero que muevas decide si los demás se pueden empujar.
6. **Cinta helada** (hielo + pilares, pasillo largo). Un pasillo de hielo en zigzag con columnas en las esquinas: cada resbalón te deja en la baldosa justa para el siguiente. *Ajá:* es un camino único hecho de frenazos.
7. **Esquina trampa** (bloques + pilares + fuego). Con las columnas hay esquinas donde el bloque queda atrapado para siempre. *Ajá:* lo importante es qué bloque NO empujar todavía.
8. **Zigzag con doble** (hielo + pilares + baldosa doble). Hay baldosas dobles dentro del mar de hielo: hay que resbalar por ellas dos veces desde lados distintos. *Ajá:* pasar dos veces por el mismo sitio con frenos distintos.
9. **Fuego tras la esquina** (bloque + pilares + fuego). El fuego está pegado a dos columnas: solo se llega desde un lado. *Ajá:* el bloque tiene que entrar desde el lado correcto aunque parezca imposible.
10. **Cofre de freno** (hielo + cofre y candado + pilares). La llave está en una baldosa del mar de hielo que solo se alcanza frenando contra una columna, y el candado guarda la salida. *Ajá:* ir a por la llave cuesta un frenazo concreto.

Pruebas: `tools/bigdesign.js` con `strict` (ninguna pieza decorativa, **ni siquiera los pilares**), solución única, azar < 1 %, nota de ajá ≥ 60. Los niveles con hielo y bloques tienen muchos estados: si la búsqueda se pasa del límite, se descarta o se hace más pequeño.
