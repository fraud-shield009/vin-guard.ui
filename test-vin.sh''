#!/usr/bin/env bash
set -euo pipefail
VIN="${1:-}"
if [[ -z "$VIN" ]]; then echo "Usage: ./test-vin.sh <VIN>"; exit 1; fi
TMP="$(mktemp)"
printf '{"vin":"%s","vehicleType":"car"}' "$VIN" > "$TMP"
curl -s -X POST "$VIN_EDGE_URL" \
  -H 'Content-Type: application/json' \
  -H "x-api-key: $PARTNER_API_KEY" \
  --data @"$TMP"
rm -f "$TMP"
