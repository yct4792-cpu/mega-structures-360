#!/bin/sh
# walk every structure in three processes, a fresh browser for every 12
node -e "import('./src/catalog/index.js').then(m=>console.log(m.CATALOG.map(d=>d.id).join('\n')))" > build/ids.txt
rm -f build/walk-*.log
for w in 0 1 2; do
  ( awk "NR%3==$w" build/ids.txt | xargs -n 12 sh -c 'timeout 900 node tools/all.mjs walk "$0" "$@"' >> build/walk-$w.log 2>&1; echo DONE >> build/walk-$w.log ) &
done
wait
