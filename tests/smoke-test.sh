#!/bin/sh
set -eu
BASE_URL="${BASE_URL:-http://127.0.0.1:8080}"
RESULTS="${RESULTS:-smoke-results.txt}"
: > "$RESULTS"
check() {
  description="$1"
  url="$2"
  if curl --fail --silent --show-error "$url" -o /dev/null; then
    printf 'PASS: %s (%s)\n' "$description" "$url" | tee -a "$RESULTS"
  else
    printf 'FAIL: %s (%s)\n' "$description" "$url" | tee -a "$RESULTS"
    exit 1
  fi
}
check 'La page d’accueil répond' "$BASE_URL/"
check 'La feuille CSS est accessible' "$BASE_URL/css/style.css"
check 'Le module de stockage est accessible' "$BASE_URL/js/storage.js"
check 'Le module de validation est accessible' "$BASE_URL/js/validation.js"
check 'Le module principal est accessible' "$BASE_URL/js/app.js"
printf '\nTous les smoke tests sont réussis.\n' | tee -a "$RESULTS"
