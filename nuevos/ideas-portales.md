# 10 ideas de niveles con portales (28-dic-2026)

Solo ideas, aún sin construir. Regla de siempre: una idea por nivel, solución única, cada pieza imprescindible, 2–3 mecánicas como máximo, comprobado jugándolo.
Recordatorio de cómo funciona hoy un portal: al pisarlo sales por su gemelo (mismo color) y avanzas **un paso más en la misma dirección**; no se rompe; bloques, rayos y viento también lo atraviesan; siempre hay exactamente 2 de cada color (`P`, `Q`).
«Motor» = lo que hay que cambiar en el juego antes de poder diseñar el nivel.

## A. Con lo que ya tenemos

### 1. Dos puertas en una
- **Premisa:** un mismo portal sirve de dos puertas distintas según por qué lado entres, porque sales avanzando en la misma dirección.
- **El ajá:** «el portal no me lleva a un sitio, me lleva a donde mira mi paso».
- **Piezas:** portales + pilares (para decidir desde qué lado se puede entrar). Solo 1 pareja.
- **Cómo:** `newlevel.js` con `PP` y alfabeto `...X#`; exigir que la solución use el mismo portal desde dos direcciones (hay que añadir esa comprobación).
- **Dónde:** introducción de la zona de portales (plantas ~101–105).

### 2. El mundo da la vuelta
- **Premisa:** portales en bordes opuestos hacen que el tablero «dé la vuelta» como en Pac-Man (salir por la derecha y entrar por la izquierda).
- **El ajá:** «el borde no es una pared».
- **Piezas:** 2–3 parejas de portales en los bordes + baldosas dobles para obligar a pasar dos veces.
- **Cómo:** plantilla con los portales fijos en los bordes y relleno aleatorio.
- **Riesgo:** parecer repetitivo si todos los portales están en bordes; mezclar con huecos.
- **Dónde:** mitad de la zona de portales.

### 3. La tubería
- **Premisa:** empujas un bloque de hielo que debe atravesar **dos** portales seguidos, porque la salida del primero queda alineada con la entrada del segundo, hasta chocar con el fuego.
- **El ajá:** «tengo que alinear los portales para que el bloque salga recto».
- **Piezas:** portales (2 parejas) + bloque de hielo + fuego (3 mecánicas).
- **Cómo:** plantilla con `I` y `F` fijos; `need:['portal']` y comprobar que el bloque cruza ≥ 2 portales.
- **Parecido que ya existe:** «Hielo por el portal» (103) usa solo uno; este encadena dos.
- **Dónde:** final de zona (jefe de portales).

### 4. La última pisada
- **Premisa:** la trampilla está en una sala a la que solo se llega por un portal, y la trampilla solo se abre cuando has pisado **todas** las baldosas, incluidas las de esa sala. Hay que entrar y salir en el orden justo.
- **El ajá:** «la sala de la salida no es el final: hay que terminar allí y volver a cruzar antes».
- **Piezas:** portales + baldosa doble (o hielo).
- **Cómo:** plantilla con `E` dentro de una zona cerrada por huecos; exigir que la solución cruce el portal ≥ 2 veces.
- **Dónde:** zona de portales, plantas ~108–112.

### 5. Corriente por el portal
- **Premisa:** un rayo atraviesa el portal y enciende un ventilador eléctrico en la otra sala, que sopla y te lleva a un sitio al que no llegas andando.
- **El ajá:** «el rayo viaja por el portal igual que yo, y alimenta lo de allí».
- **Piezas:** emisor + portal + ventilador eléctrico (3 mecánicas).
- **Cómo:** hace falta configurar `em` y `fan` a mano; usar `genr.js` con plantilla casi cerrada y `need:['portal']`.
- **Riesgo:** ya hay «Rayo por el portal» (87); distinguirlo bien (aquí el rayo no es un obstáculo, es una llave).
- **Dónde:** zona del generador (plantas ~161–170).

### 6. Periscopio
- **Premisa:** un rayo entra en un portal, sale en otra sala, rebota en un espejo que tú giras y llega a una compuerta que se abre.
- **El ajá:** «giro el espejo de aquí para cambiar lo que pasa allí».
- **Piezas:** emisor + espejo + portal (3 mecánicas).
- **Cómo:** igual que la 5, con espejos `M`/`N`; comprobar con `essential2.js` que ninguna pieza es adorno.
- **Dónde:** La Linterna (zona del final, plantas ~191–199).

## B. Necesitan cambios en el motor

### 7. La centralita
- **Premisa:** una palanca cambia a qué portal lleva cada uno (los gemelos se intercambian entre parejas).
- **El ajá:** «antes de entrar tengo que decidir adónde quiero ir, y la palanca está lejos».
- **Motor:** que `K` pueda reconfigurar las parejas `P`/`Q` (hoy solo cambia rayos).
- **Piezas:** portales + palanca; sin más.
- **Dónde:** jefe de zona, con indicador visual de qué par está activo.

### 8. Portal frágil
- **Premisa:** un portal que se rompe después de usarlo una vez (como las baldosas).
- **El ajá:** «cada viaje cuenta; tengo que elegir cuándo gastarlo».
- **Motor:** nuevo tipo (p. ej. letra `p`/`q`), pintura de agrietado y rotura al cruzar, y que `remaining()` lo trate como casilla opcional.
- **Piezas:** portal frágil + baldosas normales (puro camino hamiltoniano con teletransporte).
- **Riesgo:** casi seguro que da niveles buenísimos, pero es la mecánica más cara de revisar en las 199 plantas existentes.

### 9. Portal triple
- **Premisa:** tres portales del mismo color forman un ciclo: entras por A y sales por B; entras por B y sales por C; entras por C y sales por A.
- **El ajá:** «la salida depende de por cuál entras, y siempre es el siguiente».
- **Motor:** hoy `twin` exige exactamente 2 por color; habría que permitir 3 con ciclo.
- **Dónde:** mitad de la zona de portales como giro de la mecánica.

### 10. Portal de un solo sentido
- **Premisa:** un portal que solo se puede entrar por un lado (marcado con una flecha) y solo sirve para salir por el otro.
- **El ajá:** «no puedo volver por donde vine; tengo que encontrar otro camino de vuelta».
- **Motor:** portal con orientación (similar a la flecha `^ > v <`) y comprobación en `canEnter`.
- **Piezas:** portal con sentido + flechas o hielo.
- **Dónde:** zona de portales avanzada.

## Cómo probar cualquiera de ellas
1. Escribir la plantilla en `tools/newlevel.js` (o `genr.js`) con las piezas fijas.
2. Filtrar con `essential2.js` (nada decorativo) y `insight.js` (nota de ajá, esfuerzo intuitivo).
3. Jugarlo con `playlv.js`, comprobar solución única, y verlo en 🧪 Variantes → «Ver SOLO los niveles nuevos».
4. Las de la parte B: primero un prototipo del motor con 2–3 niveles de prueba y las pruebas de siempre (`fullplay.js`, `zapstart.js`, `hinttest.js`).
