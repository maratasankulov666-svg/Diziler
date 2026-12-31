#!/bin/bash
# lk.sh <часть> "<доли с по;…>" [ширина] [колонок] — проверка кода и контрольный лист по планам
cd "$(dirname "$0")"; p=$1; node mid.mjs $p .5 >/dev/null 2>/tmp/lk_$p.err || { grep -m2 "Error" /tmp/lk_$p.err | cut -c1-300; exit 1; }
T=""; IFS=';' read -ra Q <<< "$2"; for q in "${Q[@]}"; do T+="${T:+,}$(node mid.mjs $p $q)"; done
rm -f /tmp/e25/$p.jpg; NP=${NP:-2} ./look.sh $p "$T" ${3:-640} ${4:-5} "ep=$p" 2>&1 | grep -v "память\|с/кадр" | cut -c1-250 | head -8
