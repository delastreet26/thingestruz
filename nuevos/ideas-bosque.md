# 10 ideas para el bosque (29-dic-2026)

Reglas actuales: un árbol `t` se tala al caminar contra él; cae hacia el lado contrario y solo si detrás hay agua (1.ª casilla) y agua u orilla (2.ª). Su tronco flota y se pisa; el tocón queda como baldosa por pisar. Cada árbol se usa una vez.

1. **Orden de tala.** Dos árboles; el segundo solo se alcanza cruzando el puente del primero. *Ajá:* el orden decide si llegas a todas las orillas.
2. **Río ancho.** Un río de 4 casillas: dos árboles, uno desde cada orilla, cuyos troncos se juntan en el medio. *Ajá:* hace falta cruzar el primer puente para talar el segundo desde el otro lado.
3. **El árbol del otro lado.** El árbol está en una isla; hay que talarlo hacia la orilla y no hacia el interior. *Ajá:* elegir desde qué lado de la isla.
4. **Puente y bloque de hielo.** El bloque tiene que cruzar un tronco flotante para llegar al fuego. *Ajá:* talar primero, empujar después.
5. **Puente y llave.** El candado vigila el único sitio desde el que se puede talar el árbol. *Ajá:* conseguir la llave antes de poder tender el puente.
6. **Bajo el rayo.** Un rayo cruza el río; el puente que haces queda bajo el rayo. *Ajá:* apagar o desviar el rayo antes de cruzar.
7. **Árbol y escotilla.** Un árbol en el piso de arriba, agua en el de abajo: caes por una escotilla justo donde hay otro árbol. *Ajá:* el sitio de caída decide desde qué lado talas.
8. **Dos orillas, un solo árbol (elección irreversible).** Un árbol con agua por dos lados que lleva a dos zonas distintas; solo una permite recoger todas las baldosas. (Nivel «Un lado u otro» con más piezas.)
9. **Tocón obligatorio.** El tocón es una baldosa que hay que pisar: queda atrás del tronco, así que hay que pisarlo antes de cruzar. *Ajá:* el recorrido cambia al talar.
10. **Bosque con viento.** Un ventilador empuja al jugador por encima del tronco flotante. *Ajá:* usar el viento para cruzar sin talar el último árbol.

Mecánica futura posible: que un árbol también pueda caer sobre suelo y desaparecer del camino (abrir paso), o árboles que arden con el fuego.

---
## Diseño propuesto: la antorcha (idea del dueño, 30-dic-2026)

**Regla.** Tres piezas nuevas:
- **Antorcha** `f` (casilla con una antorcha apagada en el suelo): al pisarla la coges. Solo puedes llevar una, y sigue contando como baldosa.
- **Brasero** `H` (fuego que NO mata): es un obstáculo, como un pilar. Caminas contra él con la antorcha apagada y se enciende. Sin antorcha no pasa nada.
- **Árbol con antorcha encendida:** caminas contra el árbol y arde: desaparece y su casilla queda como baldosa por pisar. Es el segundo uso del árbol (el primero es talarlo hacia el agua). La antorcha se gasta.

**Por qué mola.** El árbol deja de ser solo un puente: puede ser un obstáculo que hay que quemar para abrir un pasillo, o un puente que hay que conservar. La decisión nueva es *qué hacer con cada árbol*: talarlo (puente), quemarlo (paso) o dejarlo (si no hace falta). La antorcha es un recurso limitado: un brasero puede encenderla otra vez si hay uno cerca.

**Detalles a decidir.**
- La antorcha encendida podría apagarse en el agua (ya no se puede cruzar un puente sin quemar el árbol).
- ¿Quema también hielo, cofres o rayos? De momento no: se queda solo con árboles.
- Como solo lo llevas tú, el estado cabe en la máscara de palancas (`ph`, bits 5 y 6): no rompe las pruebas ni las partidas guardadas.
- Dibujo: antorcha y brasero de 12×12; una llama pequeña sobre el personaje cuando la lleva encendida.

**Niveles posibles.** Árbol que tapa la salida y brasero al otro lado; dos árboles, una sola antorcha (cuál quemar y cuál talar); brasero detrás de un puente; antorcha + candado; antorcha + hielo para apagar o conservar.

**Recomendación.** Es una buena mecánica y sencilla de enseñar. La implementaría después de la próxima tanda de niveles: el motor ya tiene la base (obstáculos, estado compartido, eventos), y lo más trabajoso es el dibujo y el editor, no la regla.
