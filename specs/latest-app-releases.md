# Latest app releases

## One-pager

- **Keep one release** by app and platform in the Workbench Soft download repository.
- **Check the replacement** before removing an older release. The newest version must carry the same uploaded files.
- **Run on GitHub Actions** when a release publishes, with an hourly check for uploads that finish later.
- **Preview on demand** to list old releases that qualify for removal.

## What it does

`workbench-soft/workbench-soft.github.io` hosts downloads from several apps. Its versioned release tags name the app or platform. Each prefix has its own latest release. For example, `lumiere`, `lumiere-desktop` and `lumiere-webos` update independently.

The workflow reads published stable versions and compares dotted numbers in order. It preserves Git tags, draft and prerelease records, and stable download aliases such as `lumiere-desktop-latest`. It leaves a channel alone when its highest version lacks an installer or has an upload in progress.

Before removing an older release, the workflow checks that the newer release carries its installers and other assets. Version numbers in asset names may change. If a platform package or another asset goes missing, the workflow keeps the previous download. It reads the replacement again before deleting any older release in that channel.

## How it runs

The `Retain latest app releases` workflow runs on publication and hourly. A manual run defaults to preview. A publication run retries the listing for up to 2 minutes when an older version is still available and its replacement is missing from the plan. It uses the download repository's GitHub token and needs no machine account. The preview prints the release that replaces each removal candidate.

The Actions reports that CI uploads use a separate storage pool. Release retention handles downloads in GitHub Releases.

## Changes

### 2026-12-11 Keep the latest app download

- **Workflow** add a publication trigger, an hourly run and a manual preview.
- **Policy** test numeric order, preserved aliases and incomplete replacements.

### 2026-12-11 Retry after a publication event

The Windows release event can appear before its uploaded files are visible in the release list. The workflow checks the list again before falling back to the hourly schedule.

## Lumiere desktop date versions

Lumiere's Mac workflow receives the Android release date version and the source commit. It checks that the commit is on Lumiere's main branch. Calendar builds stamp and publish using the scripts from that verified source. Older queued builds can still use the pinned legacy publisher. The DMG and the signed update archive use the same displayed version as Windows.

### 2026-12-17 Diagnose the released Mac package

REL02 in the [workspace rollout](https://github.com/workbench-soft/workspace/blob/main/specs/release-check-independence.md)
publishes the DMG after packaging and the applicable signing and notarization
checks. A separate job downloads the precise versioned DMG and runs the existing
launch diagnostic against the published app.
