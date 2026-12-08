#!/usr/bin/env bash
set -euo pipefail
# Deliberately stop only the isolated local process group, never a live Worker.
state="$(mktemp -d "${RUNNER_TEMP:?}/kinetic-restart.XXXXXX")"
fixture="$(printf '%064d' 0)"
worker=""
client=""
configs=()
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
  rm -f "${configs[@]}"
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
wait_for_fault() {
  local log="$1" marker="$2"
  for attempt in $(seq 1 20); do
    if grep -Fq "$marker" "$log"; then return 0; fi
    sleep 1
  done
  echo "Expected an actual failed delivery of earned credit before restart: $marker"
  return 1
}
# Change only the entrypoint in a temporary local config. The production
# config and deploy workflow never reference the fault-injection Worker.
make_config() {
  local entry="$1"
  config="$(mktemp .kinetic-local.XXXXXX.jsonc)"
  configs+=("$config")
  sed "s|worker/index.ts|worker/$entry.ts|" wrangler.jsonc > "$config"
  grep -Fq "\"main\": \"worker/$entry.ts\"" "$config"
}
run_case() {
  local mode="$1" config="$2" marker="${3:-}" directory="$state/$1"
  mkdir "$directory"
  start_worker "$config" "$directory"
  mise x -- node scripts/kinetic-profile-acceptance-restart.ts prepare "$directory/fixture.json" "$mode"
  if [ -n "$marker" ]; then wait_for_fault "$directory/worker.log" "$marker"; fi
  stop_worker
  start_worker wrangler.jsonc "$directory"
  mise x -- node scripts/kinetic-profile-acceptance-restart.ts recover "$directory/fixture.json"
  stop_worker
  assert_stopped
}
run_case settled wrangler.jsonc
make_config machine-profile-acceptance-outage-worker
run_case outage "$config" KINETIC_TEST_EARNED_CREDIT_OUTAGE
make_config machine-profile-acceptance-lost-ack-worker
run_case lost-ack "$config" KINETIC_TEST_EARNED_CREDIT_ACK_LOST
make_config machine-profile-acceptance-checkpoint-worker
# Keep the client connected until SIGKILL interrupts the actual running world.
run_active_case() {
  local count="$1" directory="$state/active-$1"
  mkdir "$directory"
  start_worker "$config" "$directory"
  timeout 50s mise x -- node scripts/kinetic-profile-acceptance-active-restart.ts prepare "$directory/fixture.json" "$count" &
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
for count in 2 4 12; do run_active_case "$count"; done
