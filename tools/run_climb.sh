#!/bin/sh
# escalada nocturna: recorre /tmp/cells3.txt («planta mecánica segundos») 4 a la vez; resultados en ../variantes-mec, celdas probadas en intentadas3.txt
cd "$(dirname "$0")"
cat /tmp/cells3.txt | xargs -P4 -L1 sh -c 'OUTDIR=../variantes-mec timeout $(($2+60)) node climbvar.js $0 $1 $2 >> /tmp/climb_log.txt 2>&1; echo "$0 $1" >> ../variantes-mec/intentadas3.txt'
echo FIN > /tmp/climb_done
