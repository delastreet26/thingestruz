# 10 ideas de niveles con espejos y rayos (29-dic-2026)

Cómo funciona (leído del motor): un emisor `Z` lanza un rayo recto hasta que choca con un pilar, palanca, otro emisor, compuerta, candado, cofre, ventilador, ascensor, vagoneta, botón o un bloque de hielo. Un espejo `M` (╱) o `N` (╲) desvía el rayo 90°. **El jugador gira el espejo caminando contra él.** El rayo mata si lo cruzas. Un ventilador eléctrico (grupo B) solo sopla mientras el rayo le da de lleno. La palanca enciende/apaga los rayos del grupo A o B. Un bloque de hielo corta el rayo.

1. **Apunta al ventilador** (espejo + rayo + ventilador eléctrico). Hay que girar el espejo hasta que el rayo dé al ventilador, que te lleva volando a donde no llegas andando. *Ajá:* el espejo es el interruptor del ventilador.
2. **Desvío** (espejo + rayo). Un rayo cierra el pasillo; girando el espejo se va a otro lado y puedes pasar, pero el espejo solo se gira desde una casilla concreta. *Ajá:* para abrir el paso hay que ir a un sitio que luego no podrás volver a pisar.
3. **Dos espejos en cadena** (dos espejos + rayo). Mover el primero cambia lo que hace el segundo. *Ajá:* el orden en que giras los espejos importa.
4. **Espejo y palanca** (espejo + rayo + palanca). La palanca enciende el rayo A o el B y cada uno rebota distinto. *Ajá:* un solo rayo cambia de camino según la palanca.
5. **Detrás del espejo** (espejo + rayo). Un espejo bien puesto deja una casilla sin rayo justo detrás: ahí estás a salvo. *Ajá:* el espejo es un escudo, no solo un desvío.
6. **Hielo contra rayo** (bloque de hielo + espejo + rayo). Empujas un bloque al rayo para cortarlo mientras giras el espejo. *Ajá:* el bloque «apaga» el rayo hasta que lo muevas.
7. **Espejo sobre hielo** (espejo + hielo + rayo). El hielo te deja frenar justo al lado del espejo que quieres girar. *Ajá:* resbalas para llegar donde andando no puedes.
8. **Tres espejos** (tres espejos + rayo + ventilador eléctrico). Una cadena larga que hay que alinear para que el rayo llegue lejos. *Ajá:* la línea recta que cuesta tres giros.
9. **Cruce de rayos** (dos rayos + espejos). Dos emisores se cruzan; con los espejos hay que separarlos. *Ajá:* un espejo que arregla un lado estropea el otro.
10. **Espejo y compuerta** (espejo + rayo + interruptor y compuerta). El rayo cierra el camino al interruptor; hay que girar el espejo, pisar el interruptor y volver a abrir paso. *Ajá:* el rayo bloquea justo lo que necesitas pisar.

Cómo se prueba: `tools/bigdesign.js` con esqueletos `m1`…`m10` de `tools/bigsk.json`: solución única, ninguna pieza decorativa (incluido cada espejo), azar < 1 %, longitud 14–44. Los niveles con espejos son de los más difíciles de acertar: ya se intentó antes con plantillas y casi nunca sale una solución única.
