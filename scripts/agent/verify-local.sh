#!/usr/bin/env bash
# Compact local verification runner for coding agents.
# Prints a 1-line pass/fail summary per step and only emits detailed logs on failure.
# Usage:
#   scripts/agent/verify-local.sh [--skip-build] [-- <jest-args...>]
set -euo pipefail

SKIP_BUILD=false
JEST_ARGS=()

while [[ $# -gt 0 ]]; do
  case "$1" in
    --skip-build) SKIP_BUILD=true; shift ;;
    --) shift; JEST_ARGS=("$@"); break ;;
    *) JEST_ARGS+=("$1"); shift ;;
  esac
done

LOG_DIR="${TMPDIR:-/tmp}/gather-kids-verify-$$"
mkdir -p "$LOG_DIR"
trap 'rm -rf "$LOG_DIR"' EXIT

FAILED=0

run_step() {
  local label="$1"
  local logfile="$LOG_DIR/${label}.log"
  shift
  local start_ts end_ts elapsed
  start_ts="$(date +%s)"
  if "$@" >"$logfile" 2>&1; then
    end_ts="$(date +%s)"
    elapsed=$((end_ts - start_ts))
    printf "%-14s pass (%ss)\n" "$label" "$elapsed"
  else
    end_ts="$(date +%s)"
    elapsed=$((end_ts - start_ts))
    printf "%-14s FAIL (%ss)\n" "$label" "$elapsed"
    echo "--- tail of $label output ---"
    tail -n 60 "$logfile"
    echo "--- end $label output ---"
    FAILED=1
  fi
}

run_step "lint" npm run lint
run_step "typecheck" npm run typecheck
if [[ ${#JEST_ARGS[@]} -gt 0 ]]; then
  run_step "test" npm run test:quiet -- "${JEST_ARGS[@]}"
else
  run_step "test" npm run test:quiet
fi
if [[ "$SKIP_BUILD" == "false" ]]; then
  run_step "build" env \
    NEXT_PUBLIC_SUPABASE_URL="${NEXT_PUBLIC_SUPABASE_URL:-https://dummy.supabase.co}" \
    NEXT_PUBLIC_SUPABASE_ANON_KEY="${NEXT_PUBLIC_SUPABASE_ANON_KEY:-dummy-anon-key}" \
    SUPABASE_SERVICE_ROLE_KEY="${SUPABASE_SERVICE_ROLE_KEY:-dummy-service-role-key}" \
    npm run build
else
  printf "%-14s skipped (--skip-build)\n" "build"
fi

exit "$FAILED"
