#!/bin/sh
# Abi naršyklės patikros trijose naršyklėse vienu metu. Paleidimas: npx vite build && sh irankiai/visos.sh <aplankas>
# Firefox ir WebKit aplankas: PW_KITOS=/kelias (npx playwright install firefox webkit); be jo tikrinama tik Chromium.
A=${1:?nurodykite aplanka}; mkdir -p "$A"
viena() { NARSYKLE=$1 timeout 110 node irankiai/klaidos.mjs > "$A/klaidos-$1.txt" 2>&1; NARSYKLE=$1 timeout 110 node irankiai/patikra.mjs "$A/$1" > "$A/patikra-$1.txt" 2>&1; }
viena chromium &
if [ -n "$PW_KITOS" ]; then (export PLAYWRIGHT_BROWSERS_PATH="$PW_KITOS"; viena firefox & viena webkit & wait) & fi
wait
for f in "$A"/*-*.txt; do echo "$(basename "$f" .txt): gerai $(grep -c '^gerai' "$f"), blogai $(grep -vc '^gerai' "$f")"; grep -v '^gerai' "$f"; done
