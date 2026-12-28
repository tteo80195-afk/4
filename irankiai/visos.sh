#!/bin/sh
# Visos naršyklės patikros trijose naršyklėse vienu metu. Paleidimas: npm run viena && npx vite build && sh irankiai/visos.sh <aplankas>
# Firefox ir WebKit aplankas: PW_KITOS=/kelias (npx playwright install firefox webkit); be jo tikrinama tik Chromium.
A=${1:?nurodykite aplanka}; mkdir -p "$A"
# Neužbaigta patikra irgi yra klaida: kitaip nutrūkusi atrodytų gera.
leisti() { f=$1; shift; timeout 150 node "$@" > "$A/$f.txt" 2>&1 || echo "BLOGAI patikra baigėsi su klaida arba truko per ilgai" >> "$A/$f.txt"; }
viena() { export NARSYKLE=$1; leisti "klaidos-$1" irankiai/klaidos.mjs; leisti "patikra-$1" irankiai/patikra.mjs "$A/$1"; leisti "stovint-$1" irankiai/stovint.mjs "$A/stovint-$1"; }
(viena chromium; leisti namas-chromium irankiai/vienas-namas.mjs "$A/namas") &
if [ -n "$PW_KITOS" ]; then (export PLAYWRIGHT_BROWSERS_PATH="$PW_KITOS"; (viena firefox) & (viena webkit) & wait) & fi
wait
R='^gerai|^       |^Visos sumos sutampa|^Viskas gerai'
n=0
for f in "$A"/*-*.txt; do echo "$(basename "$f" .txt): gerai $(grep -c '^gerai' "$f"), blogai $(grep -Evc "$R" "$f")"; grep -Ev "$R" "$f" && n=1; done
exit $n
