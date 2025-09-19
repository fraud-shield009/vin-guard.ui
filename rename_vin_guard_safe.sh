#!/usr/bin/env bash
set -euo pipefail

# --- config ---
EXCLUDES=(
  ".git"
  "node_modules"
  "*.png" "*.jpg" "*.jpeg" "*.gif" "*.ico" "*.webp"
  "*.woff" "*.woff2" "*.ttf" "*.otf"
  "*.map" "*.wasm" "*.pdf" "*.bin"
)
PATTERN='vin[-_ ]?fraud|VIN[-_ ]?FRAUD|Vin Guard'

# Pick sed in-place flag (GNU vs BSD)
if sed --version >/dev/null 2>&1; then
  SED_INPLACE=(-i)
else
  SED_INPLACE=(-i '')
fi

echo "== 0) Ensure we're on a rename branch =="
git checkout -b rename/vin_guard || git checkout rename/vin_guard

echo "== 1) Optional folder renames =="
[ -d "vin-guard-ui" ] && git mv vin-guard-ui vin-guard-ui || true
[ -d "vin_guard_ui" ] && git mv vin_guard_ui vin_guard_ui || true

echo "== 2) Find candidate files (text only, excluding binaries) =="
# Build grep exclude args
GARGS=()
for e in "${EXCLUDES[@]}"; do
  GARGS+=(--exclude-dir="$e")
done
for e in "${EXCLUDES[@]}"; do
  [[ "$e" == *.* ]] && GARGS+=(--exclude="$e")
done

# Get files that contain the pattern
FILES=$(grep -RIl ${GARGS[@]} -E "$PATTERN" . || true)

if [ -z "$FILES" ]; then
  echo "No files to update."
  exit 0
fi

echo "== 3) Apply replacements safely =="
export LC_CTYPE=UTF-8
export LANG=en_US.UTF-8

for f in $FILES; do
  sed "${SED_INPLACE[@]}" \
    -e 's/vin-guard/vin-guard/g' \
    -e 's/vin_guard/vin_guard/g' \
    -e 's/VIN_GUARD/VIN_GUARD/g' \
    -e 's/VIN-GUARD/VIN-GUARD/g' \
    -e 's/Vin Guard/Vin Guard/g' \
    "$f" || echo "WARN: skipped $f"
done

echo "== 4) Update .env keys (if present) =="
if [[ -f .env ]]; then
  sed "${SED_INPLACE[@]}" 's/VIN_GUARD_/VIN_GUARD_/g' .env || true
else
  echo "VIN_GUARD_PARTNER_KEY=replace-me" > .env
fi

echo "== 5) Commit =="
git add -A
git commit -m "chore: safe rename vin_guard → vin_guard (text files only)" || true

echo "Done ✅"
echo "Now run your app:"
echo "  pnpm dev   # or npm run dev"
echo "Test API with curl:"
echo "  curl -X POST http://localhost:3000/api/vin-guard/check -H 'Content-Type: application/json' -H \"X-Partner-Key: \$VIN_GUARD_PARTNER_KEY\" -d '{\"vin\":\"1HGCM82633A004352\"}'"

