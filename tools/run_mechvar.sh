#!/bin/sh
# variantes con mecánicas de las plantas A..B (4 a la vez): sh run_mechvar.sh [desde] [hasta] [segundos]
A=${1:-1}; B=${2:-20}; S=${3:-40}
(for n in $(seq $A $B); do for m in doble hielo bloque puente balsa llave interruptor palanca viento portal flechas iman pilar; do echo "$n $m"; done; done) | xargs -P4 -L1 sh -c "timeout $((S+40)) node mechvar.js \$0 \$1 $S" > /tmp/mv/log.txt 2>&1
echo FIN > /tmp/mv/done
