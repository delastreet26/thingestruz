#!/bin/sh
# genera variantes b/c/m de todas las plantas (4 a la vez): sh run_variants.sh [desde] [hasta] [segundos por planta]
A=${1:-1}; B=${2:-199}; S=${3:-90}
seq $A $B | xargs -P4 -I{} sh -c "[ -f ../variantes/planta-\$(printf %03d {}).json ] || timeout $((S+80)) node variants.js {} $S > /tmp/varlogs/{}.txt 2>&1"
