#!/bin/sh
# Noche de variantes: recorre /tmp/cells.txt («planta mecánica segundos») de las plantas pequeñas a las grandes, 4 a la vez.
# Cada celda con resultado escribe ../variantes-mec/N_mecánica.json; todas se anotan en ../variantes-mec/intentadas.txt (para no repetirlas).
cd "$(dirname "$0")"
TRIEDF=${TRIEDF:-intentadas.txt}; export RELAX TRIEDF
cat /tmp/cells.txt | xargs -P4 -L1 sh -c 'OUTDIR=../variantes-mec RELAX=$RELAX timeout $(($2+50)) node mechvar.js $0 $1 $2 >> /tmp/overnight_log.txt 2>&1; echo "$0 $1" >> ../variantes-mec/$TRIEDF'
echo FIN > /tmp/overnight_done
