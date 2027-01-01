#!/bin/sh
# como run_mechvar.sh pero con una lista de plantas:  sh run_mechvar_list.sh "46 48 51" 30
L=$1; S=${2:-30}
(for n in $L; do for m in doble hielo bloque puente balsa llave interruptor palanca viento portal flechas iman pilar; do echo "$n $m"; done; done) | xargs -P4 -L1 sh -c "timeout $((S+40)) node mechvar.js \$0 \$1 $S" > /tmp/mv/log.txt 2>&1
echo FIN > /tmp/mv/done
