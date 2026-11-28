#!/bin/sh
# Smoke test FindIt: runs every check, then reports the final status
set -u
BASE_URL="${BASE_URL:-http://127.0.0.1:8081}"
RESULTS="${RESULTS:-smoke-results.txt}"
FAILED=0
: > "$RESULTS"

check() {
  description="$1"
  url="$2"
  if curl --fail --silent --show-error "$url" -o /dev/null; then
    printf 'PASSED: %s (%s)\n' "$description" "$url" | tee -a "$RESULTS"
  else
    printf 'FAILED: %s (%s)\n' "$description" "$url" | tee -a "$RESULTS"
    FAILED=$((FAILED + 1))
  fi
}

check 'Home page responds' "$BASE_URL/"
check 'CSS file is reachable' "$BASE_URL/css/style.css"
check 'Storage module is reachable' "$BASE_URL/js/storage.js"
check 'Validation module is reachable' "$BASE_URL/js/validation.js"
check 'Main module is reachable' "$BASE_URL/js/app.js"

if [ "$FAILED" -eq 0 ]; then
  echo 'RESULT: PASSED' | tee -a "$RESULTS"
  exit 0
else
  printf 'RESULT: FAILED (%s check(s) failed)\n' "$FAILED" | tee -a "$RESULTS"
  exit 1
fi