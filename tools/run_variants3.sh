#!/bin/sh
# ronda 3 (1-ene-2027): variantes b/c/m de las plantas de la torre 221-295 (4 a la vez): sh run_variants3.sh [desde] [hasta] [segundos]
A=${1:-221}; B=${2:-295}; S=${3:-50}
seq $A $B | xargs -P4 -I{} sh -c "timeout $((S+80)) node variants.js {} $S > /tmp/varlogs3_{}.txt 2>&1"
echo FIN > /tmp/varlogs3_done
