#!/usr/bin/env bash
set -euo pipefail
umask 077
# Fresh loopback storage only; no production credentials or remote hosts.
state="$(mktemp -d "${RUNNER_TEMP:?}/kinetic-community.XXXXXX")"
fixture="$(printf '%064d' 0)"
worker=""
stop_worker() {
  if [ -n "$worker" ]; then
    kill -KILL -- "-$worker" 2>/dev/null || true
    wait "$worker" 2>/dev/null || true
    worker=""
  fi
}
cleanup() {
  stop_worker
  rm -rf "$state"
}
trap cleanup EXIT
start_worker() {
  local community_flag="$1"
  shift
  if curl --silent --max-time 2 http://127.0.0.1:8787/games/kinetic/ > /dev/null; then
    echo "Expected isolated port 8787 to be stopped"
    exit 1
  fi
  setsid mise x -- pnpm exec wrangler dev --local --ip 127.0.0.1 --port 8787 --persist-to "$state/storage" \
    --var PROFILE_API_ENABLED:1 --var PROFILE_ERASURE_ENABLED:1 --var CUSTOM_PUBLICATION_ENABLED:1 \
    --var "COMMUNITY_API_ENABLED:$community_flag" --var "PROFILE_CREATION_ADMISSION_SECRET:$fixture" "$@" > "$state/worker.log" 2>&1 &
  worker=$!
  curl --fail --max-time 5 --retry 30 --retry-connrefused --retry-delay 1 http://127.0.0.1:8787/games/kinetic/ > /dev/null
  kill -0 "$worker"
}
start_worker 1
moderator="$(mise x -- node scripts/kinetic-community-acceptance.ts prepare "$state/moderator.json")"
[[ "$moderator" =~ ^[a-f0-9]{32}$ ]]
stop_worker
# Restart the real Worker on the same disposable storage with its configured moderator.
mode="${1:-run}"
if [[ "$mode" == readiness ]]; then
  start_worker 0 --var "COMMUNITY_MODERATOR_PROFILE_ID:$moderator"
  mise x -- node scripts/kinetic-community-acceptance-readiness.ts "$state/moderator.json"
  exit
fi
start_worker 1 --var "COMMUNITY_MODERATOR_PROFILE_ID:$moderator"
if [[ "$mode" == rotation ]]; then
  rotation="$state/rotation.json"
  script="scripts/kinetic-community-acceptance-rotation.ts"
  replacement="$(mise x -- node "$script" prepare "$state/moderator.json" "$rotation")"
  [[ "$replacement" =~ ^[a-f0-9]{32}$ && "$replacement" != "$moderator" ]]
  stop_worker
  start_worker 1
  mise x -- node "$script" unconfigured "$state/moderator.json" "$rotation"
  stop_worker
  start_worker 1 --var "COMMUNITY_MODERATOR_PROFILE_ID:$replacement"
  mise x -- node "$script" verify "$state/moderator.json" "$rotation"
else
  [[ "$mode" == run || "$mode" == browser ]]
  mise x -- node scripts/kinetic-community-acceptance.ts "$mode" "$state/moderator.json"
fi
