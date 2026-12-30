import json
data = json.load(open('/tmp/paraeditar.json'))
tips = {
    223: ("Palanca a 1 casilla del inicio (demasiado fácil) y el rayo y el espejo apenas cambian el recorrido (±1 paso).",
          "Aleja la palanca del inicio (4 o más casillas) y coloca el espejo y el rayo de forma que sin ellos el camino sea al menos 3 pasos más largo. Un pilar o un hueco que obligue a girar el espejo en el momento justo."),
    225: ("Esfuerzo ×2: casi no hay decisiones; el botón y la vagoneta no crean ninguna trampa.",
          "Pon el botón lejos de la estación (6 o más casillas) y mete una baldosa doble o un tramo estrecho en el camino de vuelta. Si hay dos estaciones de colores distintos, un botón por cada una."),
    227: ("Dos pisos: el rayo apenas cambia nada (±1 paso) y la palanca está a 2 casillas del inicio.",
          "Pon la palanca en el piso de abajo, lejos de la escotilla, y haz que el rayo cubra varias baldosas obligatorias del piso de arriba, para que haya que decidir cuándo bajar."),
    229: ("El fuego no cambia nada (±0): el bloque de hielo y el ventilador hacen todo el trabajo.",
          "Dos fuegos y un solo bloque (hay que elegir cuál apagar y cuál rodear), o el fuego detrás de una esquina del viento. Si quieres que el hielo importe más, que el bloque tenga que empujarse dos veces."),
    231: ("Palanca a 1 casilla del inicio y el rayo cubre pocas baldosas (±1 paso).",
          "Aleja la palanca y alarga el rayo para que cubra al menos 3 baldosas que haya que pisar. Si quieres «un interruptor» de verdad, que la palanca esté detrás del rayo."),
    232: ("El candado es un paso obligado (±0) y el rayo casi no importa (±1).",
          "Pon la llave al otro lado del rayo: primero hay que apagarlo, luego coger la llave y abrir. Así el candado y el rayo dependen el uno del otro."),
    234: ("El rayo apenas cambia el recorrido (±1 paso) y la vagoneta va por una vía sin trampa.",
          "Haz que la vía pase por debajo del rayo: la vagoneta solo puede salir con el rayo apagado, y la palanca está al lado contrario de la vía."),
    236: ("Esfuerzo ×5 y los dos rayos apenas cambian nada (±1).",
          "Como en el 221: cada palanca debe controlar un rayo que cubra baldosas obligatorias. El bloque de hielo debería taponar agua solo si el rayo lo permite."),
    239: ("El candado no aporta nada (quitándolo, la solución es la misma) y la palanca está a 1 casilla del inicio.",
          "Quita el candado o pon la llave detrás del viento. Aleja la palanca del inicio. Un ventilador con el rayo que obligue a usar las dos palancas en cierto orden."),
    240: ("El rayo apenas cambia nada (±1) y la balsa y el rayo casi no se estorban.",
          "Alarga el recorrido de la balsa, pon la palanca al otro lado del agua, y que el rayo cruce el canal justo por donde navega la balsa."),
}
lines = []
md = ["# Los 10 niveles más flojos, para editar (30-dic-2026)", "",
      "Para abrirlos en el Taller: botón **📥 Abrir…** y escribe el número de planta (por ejemplo `223`). En 🔬 Analizar tienes los caminos mínimos y las piezas que no aportan. El mismo nivel, como una línea de JSON, está en `para-editar.txt`, por si prefieres pegarlo.", "",
      "| Planta | Nivel | Pasos | Ajá | Trampas | Esfuerzo | Azar |", "|---|---|---|---|---|---|---|"]
for o in data:
    r = o['r']
    d = o['d']
    md.append("| -%d | %s | %d | %d | %d | ×%s | %s%% |" % (o['f'], d['name'], r['len'], r['aha'], r['tr'], r['ef'], r['az']))
md.append("")
for o in data:
    d = o['d']
    dx, sg = tips[o['f']]
    md += ["## -%d · %s" % (o['f'], d['name']), "", "```", '\n'.join(d['map']), "```", "",
           "- **Qué falla:** " + dx, "- **Qué tocar:** " + sg]
    if o['weak']:
        md.append("- **Piezas débiles (según la auditoría):** " + ', '.join(o['weak']))
    md.append("")
    lines.append(json.dumps(d, ensure_ascii=False))
open('/home/user/thingestruz/nuevos/para-editar.md', 'w').write('\n'.join(md))
open('/home/user/thingestruz/nuevos/para-editar.txt', 'w').write('\n'.join(lines) + '\n')
print(len(lines), 'niveles')
