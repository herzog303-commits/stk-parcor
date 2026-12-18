#!/bin/sh
cd "$(dirname "$0")/.." || exit 1
JSC=/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc
for f in game/*.js design/tuning.js design/levels/*.js; do
  grep -q "src=\"$f\"" index.html || { echo "index.html is missing $f"; exit 1; }
done
RULES=$(ls game/*.js | grep -v -e game/core.js -e game/main.js -e game/draw.js)
# Levels in the order index.html loads them (level10 must come after level9, not after level1).
LEVELS=$(grep -o 'design/levels/[^"]*' index.html)
OUT=$("$JSC" game/core.js $RULES design/tuning.js $LEVELS \
  tests/harness.js tests/fixtures.js tests/*.test.js tests/finish.js 2>&1)
echo "$OUT"
# jsc does not pass an exit code back, so read the last line instead.
echo "$OUT" | tail -1 | grep -q '^ALL PASSED'
