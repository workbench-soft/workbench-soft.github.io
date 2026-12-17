#!/usr/bin/env bash
set -euo pipefail

# The Pages affected step compares with the last green run, so a later
# unrelated push cannot hide a previously failed Paint publication.
if [[ "${ALL:-}" == true || -z "${BASE:-}" ]]; then
  echo 'run=true' >> "$GITHUB_OUTPUT"
elif git diff --quiet "$BASE" "$GITHUB_SHA" -- \
  public/paint src/paint src/pages/paint 'src/lib/paint-*.ts' \
  'scripts/paint-*' 'scripts/sync-paint-*' 'scripts/build-paint-*' \
  'tsconfig.paint-*.json' 'astro*.config.mjs' mise.toml package.json \
  pnpm-lock.yaml pnpm-workspace.yaml 'vendor/workbench-soft-drawing-core-*.tgz' \
  .github/workflows/pages.yml .github/workflows/paint-photo-production.yml; then
  echo 'run=false' >> "$GITHUB_OUTPUT"
else
  echo 'run=true' >> "$GITHUB_OUTPUT"
fi
