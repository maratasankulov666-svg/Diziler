#!/bin/bash
# short11.sh — рендер тизера 1080×1920, 1257 кадров, 3 процесса, пропуски досчитываются
cd "$(dirname "$0")"; O=/tmp/claude-0/s/196603641695/scratchpad/e/f_sh11; for k in b c d; do [ $(ls $O/*.jpg 2>/dev/null | wc -l) -ge 1257 ] && break; for q in 1 2 3; do LK=$k node render.mjs $O 0-1256 1080 "ep=sh11" 2>&1 | grep -v useProgram & done; wait; done; echo готово $(ls $O/*.jpg | wc -l)
