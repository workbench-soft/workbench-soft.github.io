#!/usr/bin/env bash
set -euo pipefail

# Deliberately stop only the isolated local process group, never a live Worker.
state="$(mktemp -d "${RUNNER_TEMP:?}/kinetic-restart.XXXXXX")"
fixture="$(printf '%064d' 0)"
worker=""
client=""
outage_config=""
checkpoint_config=""
stop_worker() {
  if [ -n "$worker" ]; then
    kill -KILL -- "-$worker" 2>/dev/null || true
    wait "$worker" 2>/dev/null || true
    worker=""
  fi
}
cleanup() {
  stop_worker
  if [ -n "$client" ]; then
    kill "$client" 2>/dev/null || true
    wait "$client" 2>/dev/null || true
  fi
  rm -rf "$state"
  rm -f "$outage_config" "$checkpoint_config"
}
trap cleanup EXIT
assert_stopped() {
  if curl --silent --max-time 2 http://127.0.0.1:8787/games/kinetic/ > /dev/null; then
    echo "Expected isolated port 8787 to be stopped"
    exit 1
  fi
}
start_worker() {
  local config="$1" directory="$2"
  assert_stopped
  setsid mise x -- pnpm exec wrangler dev --local --config "$config" --ip 127.0.0.1 --port 8787 --persist-to "$directory/storage" \
    --var PROFILE_API_ENABLED:1 --var PROFILE_ERASURE_ENABLED:1 \
    --var "PROFILE_CREATION_ADMISSION_SECRET:$fixture" > "$directory/worker.log" 2>&1 &
  worker=$!
  curl --fail --max-time 5 --retry 30 --retry-connrefused --retry-delay 1 http://127.0.0.1:8787/games/kinetic/ > /dev/null
  kill -0 "$worker"
}
wait_for_outage() {
  local log="$1"
  for attempt in $(seq 1 20); do
    if grep -Fq KINETIC_TEST_EARNED_CREDIT_OUTAGE "$log"; then return 0; fi
    sleep 1
  done
  echo "Expected an actual failed delivery of earned credit before restart"
  return 1
}

# Change only the entrypoint in a temporary local config. The production
# config and deploy workflow never reference the fault-injection Worker.
outage_config="$(mktemp .kinetic-outage.XXXXXX.jsonc)"
sed 's|"main": "worker/index.ts"|"main": "worker/machine-profile-acceptance-outage-worker.ts"|' wrangler.jsonc > "$outage_config"
grep -Fq '"main": "worker/machine-profile-acceptance-outage-worker.ts"' "$outage_config"

run_case() {
  local mode="$1" config="$2" directory="$state/$1"
  mkdir "$directory"
  start_worker "$config" "$directory"
  mise x -- node scripts/kinetic-profile-acceptance-restart.ts prepare "$directory/fixture.json" "$mode"
  if [ "$mode" = outage ]; then wait_for_outage "$directory/worker.log"; fi
  stop_worker
  start_worker wrangler.jsonc "$directory"
  mise x -- node scripts/kinetic-profile-acceptance-restart.ts recover "$directory/fixture.json"
  stop_worker
  assert_stopped
}

run_case settled wrangler.jsonc
run_case outage "$outage_config"
checkpoint_config="$(mktemp .kinetic-checkpoint.XXXXXX.jsonc)"
sed 's|"main": "worker/index.ts"|"main": "worker/machine-profile-acceptance-checkpoint-worker.ts"|' wrangler.jsonc > "$checkpoint_config"

# Keep the client connected until SIGKILL interrupts the actual running world.
run_active_case() {
  local directory="$state/active"
  mkdir "$directory"
  start_worker "$checkpoint_config" "$directory"
  timeout 50s mise x -- node scripts/kinetic-profile-acceptance-active-restart.ts prepare "$directory/fixture.json" &
  client=$!
  for attempt in $(seq 1 30); do
    if [ -f "$directory/fixture.json" ]; then break; fi
    kill -0 "$client"
    sleep 1
  done
  test -f "$directory/fixture.json"
  stop_worker
  wait "$client"
  client=""
  mv "$directory/worker.log" "$directory/checkpoint.log"
  start_worker wrangler.jsonc "$directory"
  mise x -- node scripts/kinetic-profile-acceptance-active-restart.ts recover "$directory/fixture.json" "$directory/checkpoint.log"
  stop_worker
  assert_stopped
}
run_active_case
