#!/bin/bash
# q12.sh — очередь рендера: часть берётся, когда появился файл $SCR/ready/<часть>; NP процессов
cd "$(dirname "$0")"; mkdir -p $SCR/ready; for p in w2 w3 w4 w5 w6 w7 w8 w9 wa wb; do until [ -e $SCR/ready/$p ]; do sleep 10; done; ./part12.sh $p; rm -rf $SCR/e/f_$p/.[a-z]*; done
