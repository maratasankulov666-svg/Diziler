#!/bin/bash
# очередь частей: queue.sh "m2 1540" "p3 6569" … ; ждёт, пока освободится рендер
cd "$(dirname "$0")"; while pgrep -f "node render.mjs" >/dev/null; do sleep 5; done
for q in "$@"; do ./frames.sh $q; done
