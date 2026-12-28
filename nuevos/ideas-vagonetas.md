# 10 ideas de niveles con vagonetas (28-dic-2026)

Cómo funcionan hoy (leído del motor): caminas contra la vagoneta **desde una baldosa vecina** y te lleva por la vía hasta la estación del otro extremo; allí se queda contigo y puedes bajar a las baldosas de al lado. Para volver tienes que poder subirte otra vez, es decir, haber dejado sin pisar (y sin hundir) una baldosa pegada a la vagoneta. Las vías y estaciones no cuentan como baldosas. El botón rojo, pegado a una estación, manda la vagoneta de esa estación vacía, o llama a la que pueda llegar. La aguja (`J`) cambia de ramal con la palanca. Si la vía se acaba, sales disparado al vacío.
Letras: `U` vagoneta · `u` estación · `r` vía · `J` aguja · `B` botón · `K` palanca · `P` portal · `=` hielo · `C`/`L` llave y candado · `o`/`G` interruptor y compuerta · `2` doble · `^>v<` flechas.

1. **Billete de ida** (solo vagoneta). Dos islas separadas por un abismo; la vagoneta cruza y las baldosas de la isla de salida se hunden detrás de ti. *Ajá:* hay que limpiar toda la isla de salida **antes** de subir, salvo la baldosa pegada a la vagoneta, que es la última.
2. **Taxi de vuelta** (vagoneta + botón). Cruzas, pisas lo de allí y llamas a la vagoneta con el botón para volver sin depender de baldosas. *Ajá:* el botón cambia quién puede llamar a quién y evita quedarte aislado.
3. **Dos trenes** (dos vagonetas en vías paralelas, sentidos contrarios). Una lleva de A a B y la otra de B a A; no puedes usar la misma dos veces seguidas. *Ajá:* para volver tienes que cruzar por la otra vía.
4. **La aguja del destino** (aguja + palanca, tres islas). Según la posición de la palanca, la vagoneta te lleva a la isla de arriba o a la de abajo; la salida está en una y la palanca en otra. *Ajá:* hay que mover la aguja antes de subirte, y moverla desde un sitio al que ya no volverás.
5. **Cabina de hielo** (vagoneta + hielo). Al bajarte en la estación hay suelo de hielo y sales resbalando. *Ajá:* la estación decide desde dónde resbalas.
6. **Cartero de portales** (vagoneta + portales). La isla de llegada tiene un portal que te devuelve a la de salida, en otra baldosa. *Ajá:* el portal es el billete de vuelta de la vagoneta.
7. **Llave en la otra orilla** (vagoneta + llave y candado). La llave está al otro lado del abismo y el candado guarda la salida de la isla de salida. *Ajá:* un viaje de ida y vuelta entero, sin hundir la baldosa de embarque.
8. **Compuerta en ruta** (vagoneta + interruptor y compuerta). El interruptor está al otro lado y la compuerta cierra la salida de aquí. *Ajá:* el viaje solo sirve si vuelves pisando lo justo.
9. **Relevo doble** (tres islas, dos vagonetas encadenadas). Dos viajes seguidos con una isla intermedia donde hay que dejar cosas hechas. *Ajá:* la isla del medio se pisa en dos tiempos, a la ida y a la vuelta.
10. **El revisor** (vagoneta + flechas). Tras la estación hay baldosas con flecha que fuerzan por dónde sales. *Ajá:* la flecha decide qué baldosas puedes pisar antes de volver a la vagoneta.

Cómo se prueba: `tools/bigdesign.js` fija el esqueleto (vías, estaciones, muros) y rellena las islas al azar; exige solución única, longitud 18–44, que la solución use la vagoneta, ninguna pieza decorativa, azar < 1 % y ajá ≥ 60.
