#!/bin/sh
# rellena celdas «planta mecánica» de un fichero (una por línea):  sh run_mechvar_cells.sh /tmp/miss50.txt 40
F=$1; S=${2:-40}
cat $F | xargs -P4 -L1 sh -c "timeout $((S+50)) node mechvar.js \$0 \$1 $S" > /tmp/mv/log.txt 2>&1
echo FIN > /tmp/mv/done
