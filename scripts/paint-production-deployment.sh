#!/usr/bin/env bash
set -euo pipefail

repo=${GITHUB_REPOSITORY:?}
requested_run=${DEPLOYMENT_RUN_ID:-}

published() {
  gh api --paginate "repos/$repo/actions/runs/$1/jobs?filter=latest&per_page=100" |
    jq -rs 'any(.[]; any(.jobs[];
      .name == "deploy" and .conclusion == "success" and
      any(.steps[]; (.name | startswith("Run actions/deploy-pages@")) and .conclusion == "success")
    ))'
}

if [[ -n "$requested_run" ]]; then
  if [[ ! "$requested_run" =~ ^[0-9]+$ ]]; then
    echo 'The requested Pages run ID must be numeric.' >&2
    exit 1
  fi
  candidates=$(
    gh api "repos/$repo/actions/runs/$requested_run" |
      jq -r 'select(.path == ".github/workflows/pages.yml" and .head_branch == "main" and .conclusion == "success") | [.id, .head_sha] | @tsv'
  )
else
  candidates=$(
    gh api "repos/$repo/actions/workflows/pages.yml/runs?branch=main&status=success&per_page=30" |
      jq -r '.workflow_runs[] | [.id, .head_sha] | @tsv'
  )
fi

while IFS=$'\t' read -r run sha; do
  if [[ ! "$run" =~ ^[0-9]+$ || ! "$sha" =~ ^[a-f0-9]{40}$ ]]; then
    continue
  fi
  did_publish=$(published "$run")
  if [[ "$did_publish" == true ]]; then
    printf 'sha=%s\n' "$sha" >> "$GITHUB_OUTPUT"
    printf 'Pages deployment: https://github.com/%s/actions/runs/%s\n\nSource SHA: %s\n' "$repo" "$run" "$sha" >> "$GITHUB_STEP_SUMMARY"
    exit 0
  fi
done <<< "$candidates"

echo 'No successful Pages deployment matched; production acceptance checks did not run.' >&2
exit 1
