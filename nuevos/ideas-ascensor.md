# 10 ideas de niveles con ascensores (29-dic-2026)

Cómo funciona (leído del motor): el nivel tiene 2 o 3 pisos separados por una fila `-----`. Una cabina `Y` en un piso y un hueco `y` en la **misma casilla del piso de al lado** forman un ascensor. Caminas contra la cabina desde una casilla vecina y te lleva al otro piso: la cabina se queda allí contigo y el hueco queda en el piso de origen. Para volver tienes que subirte otra vez desde una casilla vecina que **no se haya hundido**. La escotilla `T` te deja caer a la misma casilla del piso de abajo (ya sin vuelta). Los bloques también caen. Las baldosas de todos los pisos hay que pisarlas.

1. **Subir para bajar** (ascensor + escotilla). Sube por el ascensor para poder caer por la escotilla en otro punto del piso de abajo. *Ajá:* el ascensor es la forma de «cambiar» el sitio por donde caes.
2. **Dos ascensores cruzados** (dos ascensores). Un ascensor tiene la cabina arriba y el otro abajo: para cruzar hay que usar uno, y luego el otro, en el orden justo. *Ajá:* la cabina que no está en tu piso cierra el hueco.
3. **Cabina de hielo** (ascensor + hielo). Al salir del ascensor hay suelo de hielo y sales resbalando. *Ajá:* de dónde sales decide dónde frenas.
4. **Llave en otro piso** (ascensor + llave y candado). La llave está en un piso y el candado en el otro. *Ajá:* un viaje de ida y vuelta sin hundir la baldosa de embarque.
5. **Portal entre pisos** (ascensor + portales). Un portal te devuelve de un piso a otro sin ascensor. *Ajá:* el portal es el billete de vuelta del ascensor.
6. **Rascacielos** (tres pisos, dos ascensores). Subes y bajas por tres pisos; el piso del medio se pisa en dos tiempos. *Ajá:* el piso de en medio es de paso y hay que dejarlo para el final.
7. **Cabina escudo** (ascensor + rayo). Un rayo recorre un piso y la cabina lo tapa mientras esté ahí; al usar el ascensor la cabina se va y el rayo pasa. *Ajá:* usar el ascensor enciende el rayo detrás de ti.
8. **Flechas de planta** (ascensor + flechas). Las flechas fuerzan por dónde sales de la cabina. *Ajá:* la flecha decide qué baldosas pisas antes de volver.
9. **Doble planta** (ascensor + baldosas dobles). Dobles en los dos pisos: hay que subir y bajar dos veces. *Ajá:* cada baldosa doble es una excusa para volver a usar el ascensor.
10. **Interruptor arriba, compuerta abajo** (ascensor + interruptor y compuerta). El interruptor está en un piso y la compuerta cierra la salida del otro. *Ajá:* el viaje solo vale si lo haces después de pisar lo justo.

Cómo se prueba: `tools/bigdesign.js` con esqueletos `a1`…`a10` de `tools/bigsk.json`: solución única, longitud 14–46, ninguna pieza decorativa (los candados y compuertas que son un paso obligado se toleran), azar < 1 %.
