#!/bin/sh
# segunda ronda: añade variantes nuevas al final de cada planta (4 a la vez): sh run_variants2.sh [desde] [hasta] [segundos]
A=${1:-1}; B=${2:-199}; S=${3:-90}
seq $A $B | xargs -P4 -I{} sh -c "timeout $((S+80)) node variants.js {} $S > /tmp/varlogs2_{}.txt 2>&1"
