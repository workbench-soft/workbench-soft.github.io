#!/usr/bin/env bash
set -euo pipefail
export GH_PAGER=cat

requested_run=${SERVICE_DEPLOYMENT_RUN_ID:-}
expected_sha=${EXPECTED_SERVICE_SHA:-}
verified_sha=$expected_sha
fail() { printf '%s\n' "$1" >&2; exit 1; }

if [[ -n "$expected_sha" && ! "$expected_sha" =~ ^[a-f0-9]{40}$ ]]; then
  fail 'The expected Paint service SHA must be a full commit SHA.'
fi

if [[ -n "$requested_run" ]]; then
  [[ "$requested_run" =~ ^[0-9]+$ ]] || fail 'The requested Paint service run ID must be numeric.'
  repo=${GITHUB_REPOSITORY:?}
  verified_sha=$(
    gh api "repos/$repo/actions/runs/$requested_run" |
      jq -r 'select(.path == ".github/workflows/paint-service.yml" and .head_branch == "main" and .conclusion == "success") | .head_sha'
  )
  [[ "$verified_sha" =~ ^[a-f0-9]{40}$ ]] || fail 'The requested run must be a successful Paint service run on main.'
  if [[ -n "$expected_sha" && "$verified_sha" != "$expected_sha" ]]; then
    fail 'The supplied Paint service SHA does not match the requested run source.'
  fi

  published=$(
    gh api --paginate "repos/$repo/actions/runs/$requested_run/jobs?filter=latest&per_page=100" |
      jq -rs '
        def passed($name): any(.steps[]; .name == $name and .conclusion == "success");
        any(.[]; any(.jobs[];
          .name == "deploy" and .conclusion == "success" and
          passed("Provision private assets and deploy authenticated rooms") and
          passed("Verify the exact published service release")
        ))'
  )
  [[ "$published" == true ]] || fail 'The requested service run did not publish and verify the Worker.'
  printf 'Paint service deployment: https://github.com/%s/actions/runs/%s\n\nSource SHA: %s\n' \
    "$repo" "$requested_run" "$verified_sha" >> "${GITHUB_STEP_SUMMARY:?}"
elif [[ -n "$expected_sha" ]]; then
  printf 'Paint service health target: %s (no deployment run supplied)\n' "$expected_sha" >> "${GITHUB_STEP_SUMMARY:?}"
fi

if [[ -n "$verified_sha" ]]; then
  printf 'sha=%s\n' "$verified_sha" >> "${GITHUB_OUTPUT:?}"
fi
