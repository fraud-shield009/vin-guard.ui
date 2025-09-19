#!/usr/bin/env bash
set -euo pipefail

echo "== 0) Make sure we're on vin_guard branch =="
git checkout -b rename/vin_guard || git checkout rename/vin_guard

echo "== 1) Rename UI folder if it still exists =="
[ -d "vin-guard-ui" ] && git mv vin-guard-ui vin-guard-ui
[ -d "vin_guard_ui" ] && git mv vin_guard_ui vin_guard_ui

echo "== 2) Replace text in all files =="
# macOS: BSD sed needs -i '' ; Linux GNU sed works with -i
if sed --version >/dev/null 2>&1; then
  SED="sed -i"
else
  SED="sed -i ''"
fi

FILES=$(find . -type f \
  -not -path "*/.git/*" \
  -not -path "*/node_modules/*" \
  -not -name "*.png" \
  -not -name "*.jpg" \
  -not -name "*.jpeg" \
  -not -name "*.ico" \
  -not -name "*.woff*" \
  -not -name "*.ttf")

for f in $FILES; do
  $SED \
   -e 's/vin-guard/vin-guard/g' \
   -e 's/vin_guard/vin_guard/g' \
   -e 's/VIN_GUARD/VIN_GUARD/g' \
   -e 's/VIN-GUARD/VIN-GUARD/g' \
   -e 's/Vin Guard/Vin Guard/g' \
   "$f"
done

echo "== 3) Update .env =="
if [ -f .env ]; then
  $SED 's/VIN_GUARD_/VIN_GUARD_/g' .env
else
  echo "VIN_GUARD_PARTNER_KEY=replace-me" > .env
fi

echo "== 4) Commit the rename =="
git add -A
git commit -m "chore: rename vin_guard → vin_guard across repo" || true

echo "== Done ✅ =="
echo "Now run:"
echo "1) pnpm dev   (or npm run dev)"
echo "2) curl -X POST http://localhost:3000/api/vin-guard/check -H \"Content-Type: application/json\" -H \"X-Partner-Key: \$VIN_GUARD_PARTNER_KEY\" -d '{\"vin\":\"1HGCM82633A004352\"}'"

