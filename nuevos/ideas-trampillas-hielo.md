# 10 ideas: trampillas (escotillas) y bloques de hielo (29-dic-2026)

Cómo funciona (leído del motor): al pisar una escotilla `T` caes a la **misma casilla del piso de abajo** (sin vuelta). Un bloque de hielo `I` que resbala hasta una escotilla también cae al piso de abajo, a la misma casilla; si abajo no hay suelo, se pierde. Un bloque apaga el fuego `F` al llegar a él, y en el agua `~` hace de puente. Los pisos se separan con una fila `-----`.

1. **Puente en dos tiempos** (escotillas + bloques + agua). El río está en el piso de abajo: hay que dejar caer bloques por dos escotillas distintas para tender el puente exacto, y solo después bajar tú. *Ajá:* las escotillas fijan en qué columna cae cada bloque.
2. **Apaga desde arriba** (escotilla + bloque + fuego). El fuego que cierra la salida está en el piso de abajo; hay que mandar el bloque por una escotilla que caiga justo en línea con él. *Ajá:* el bloque tiene que llegar a la escotilla correcta resbalando contra un pilar.
3. **Primero el bloque, luego tú** (escotilla + bloque + agua). Solo hay una escotilla y la usáis los dos: si bajas tú antes, no puedes mandar el bloque. *Ajá:* el orden importa porque la escotilla no tiene vuelta.
4. **Aparcar abajo** (escotilla + bloque + hielo). El bloque cae sobre el suelo de hielo del piso de abajo y sirve de tope donde tú necesitas frenar. *Ajá:* el bloque es un freno que dejas preparado.
5. **Dos fuegos, dos pisos** (dos bloques + escotilla + dos fuegos). Un fuego por piso y un bloque que hay que reservar: uno apaga el de aquí y el otro cae para apagar el de abajo. *Ajá:* reparto: qué bloque va a qué fuego.
6. **Ascensor y escotilla** (ascensor + escotilla + bloque + fuego). El ascensor te devuelve arriba después de caer, para ir a por el bloque que te falta. *Ajá:* la escotilla es de ida; el ascensor, de vuelta.
7. **Tobogán a la escotilla** (hielo + escotilla + bloque + fuego). Resbalas por el hielo y caes por la escotilla justo en el punto que quieres. *Ajá:* el hielo te coloca encima de la escotilla correcta.
8. **Cascada** (tres pisos, dos escotillas, bloque, agua). El bloque cae dos pisos hasta el agua del fondo, y tú detrás. *Ajá:* el bloque atraviesa el piso del medio sin pararse.
9. **Bloque y llave** (escotilla + bloque + llave y candado). La llave está abajo y el candado arriba (o al revés): el bloque tiene que abrir el camino de vuelta. *Ajá:* decides si bajar por la escotilla o por otro sitio.
10. **El pilar frena** (escotilla + bloque + pilares + fuego). Un pilar frena el bloque justo antes de la escotilla para que no caiga; hay que empujarlo de nuevo desde otro lado. *Ajá:* un bloque parado a un paso de la escotilla es un bloque «cargado».

Cómo se prueba: `tools/twofloor.js` con configuraciones `t1`…`t10`: coloca las piezas al azar en dos o tres pisos pequeños, y exige solución única, ninguna pieza decorativa, azar < 1 % y ajá ≥ 50. Con bloques y dos pisos casi ningún relleno al azar tiene solución única, así que se espera que no salgan todas.
