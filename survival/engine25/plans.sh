#!/bin/bash
# plans.sh <часть> [от] [до] [ширина] [доля 0..1] — по одному кадру на план (лист), номера планов печатает
cd "$(dirname "$0")"; node events.mjs $1 > audio/ev_$1.json 2> ${EE:-/tmp}/err || { grep -m3 -E "Error|ERROR|x[0-9].js" ${EE:-/tmp}/err; exit 1; }
T=$(node -e "const E=require('./audio/ev_$1.json');const a=${2:-1},b=${3:-99},k=${5:-.7};console.error(E.map(e=>e.i+' '+e.a+'-'+e.b+' '+e.ph.slice(0,22)).slice(a-1,b).join(' | '));console.log(E.slice(a-1,b).map(e=>(e.a+(e.b-e.a)*k).toFixed(2)).join())")
LOG=6 NP=${NP:-3} bash look.sh $1_p "$T" ${4:-480} 5 "ep=$1"
