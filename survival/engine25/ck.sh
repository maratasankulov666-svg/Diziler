#!/bin/bash
# ck.sh <часть> — столкновения и список ударов, коротко
for c in collide impacts; do echo "== $c"; EE=/tmp/e25 node $c.mjs $1 2>&1 | head -${2:-20} | cut -c1-220; done
