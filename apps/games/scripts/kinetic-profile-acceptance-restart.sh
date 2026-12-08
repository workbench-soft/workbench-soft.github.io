#!/usr/bin/env bash
set -euo pipefail

# Deliberately stop only the isolated local process group, never a live Worker.
state="$(mktemp -d "${RUNNER_TEMP:?}/kinetic-restart.XXXXXX")"
fixture="$(printf '%064d' 0)"
worker=""
stop_worker() {
  if [ -n "$worker" ]; then
    kill -KILL -- "-$worker" 2>/dev/null || true
    wait "$worker" 2>/dev/null || true
    worker=""
  fi
}
trap 'stop_worker; rm -rf "$state"' EXIT
assert_stopped() {
  if curl --silent --max-time 2 http://127.0.0.1:8787/games/kinetic/ > /dev/null; then
    echo "Expected isolated port 8787 to be stopped"
    exit 1
  fi
}
start_worker() {
  assert_stopped
  setsid mise x -- pnpm exec wrangler dev --local --ip 127.0.0.1 --port 8787 --persist-to "$state/storage" \
    --var PROFILE_API_ENABLED:1 --var PROFILE_ERASURE_ENABLED:1 \
    --var "PROFILE_CREATION_ADMISSION_SECRET:$fixture" > "$state/worker.log" 2>&1 &
  worker=$!
  curl --fail --max-time 5 --retry 30 --retry-connrefused --retry-delay 1 http://127.0.0.1:8787/games/kinetic/ > /dev/null
  kill -0 "$worker"
}

start_worker
mise x -- node scripts/kinetic-profile-acceptance-restart.ts prepare "$state/fixture.json"
stop_worker
start_worker
mise x -- node scripts/kinetic-profile-acceptance-restart.ts recover "$state/fixture.json"
stop_worker
assert_stopped
