# Paint: local project persistence and recovery

## One-pager

- **Problem** three paths in the compiled editor can still lose local work. Two
  tabs overwrite one project, one damaged Undo step locks the whole project,
  and a failed image encode is saved as a valid file.
- **Target** a save either keeps the exact artwork or keeps the previous copy
  and says so. Requirement P10 of the
  [delivery specification](../docs/paint-delivery-spec.md), package W04,
  [#1475](https://github.com/workbench-soft/workbench-soft.github.io/issues/1475).
- **Current state** W04.1 to W04.7 are implemented.
- **Next task** W04.8, an iPhone and a PC without network. An Android phone passed.

## Scope and non-goals

- **In scope** project files, autosave, IndexedDB records, Recent and the
  offline restart of local projects.
- **Out of scope** shared rooms and their outbox (W09), the correction schema
  (W08), and the retouch and raster kernels (W03, P26).

## Current behavior and baseline

Baseline: `workbench-soft.github.io` at `08947914`, compiled `dist-paint`,
Chromium 134 (Playwright 1.51.1).

Already covered by browser checks, so no task repeats them:

- **Quota** a rejected write keeps the previous record, shows the failure and
  leaves a manual copy that reopens.
- **Native abort** a transaction aborted after its first request keeps the
  exact record and Recent metadata.
- **Connection loss** a closed connection keeps the unload guard and saves
  again after a reconnect.
- **Oldest record** a version-one draft with no history or Recent metadata
  opens and migrates on edit.
- **Offline cold restart** one brush project reopens with exact Undo and Redo.

Gaps reproduced or read in the code on the baseline:

- **Two tabs** a project open in two tabs has one record. The last tab to save
  replaces the other tab's work. The first tab said "Saved locally", and a
  reload shows the second tab's pixels. A duplicated tab copies the session
  identity, so it starts in this state.
- **Empty image** a browser that cannot encode a canvas returns `data:,`. The
  editor writes it to the file, says "Layered project saved." and clears the
  unsaved mark. The file cannot be opened.
- **Damaged history** one unreadable baseline, Undo or Redo raster rejects the
  whole record, although the current artwork is intact.
- **No evidence** for a browser killed during a write, retouch strokes after
  reopen, version two and three recovery records, or an offline restart with
  masks and corrections.

## Target behavior

- **Two tabs** before a write, the tab checks that the record is still the one
  it last read or wrote. If another tab changed it, this tab saves its work as a
  separate project and tells the person. Both projects stay in Recent.
- **Empty image** the save fails with the existing error, no file downloads and
  the project stays unsaved.
- **Damaged history** the current artwork opens with each readable step. It
  becomes a new project, the damaged record stays in Recent unchanged, and the
  person is told. A record whose current artwork is unreadable is still rejected
  and does not replace the open artwork.

## Design and decisions

- **Version check** the check uses the existing `updated` index inside the
  write transaction. It reads keys only, so it clones no pixels. The database
  version and record format stay the same, and older launchers still open them.
- **Copy name** a separate project gets the suffix `(2)` after its name, which
  reads the same in each language.
- **Notices** both new messages ship in nine languages in a module that loads
  only when one is shown. The startup bundle has 9 bytes left under its limit.
- **Alternatives** Web Locks would block the second tab, and a last-writer
  warning would still lose one side.

## Implementation checklist

- [x] W04.1: a save with an unencodable image fails and stays unsaved. Paths:
      `src/paint/engine/project-commands.ts`. Tests: `project-save-command.test.ts`,
      `scripts/paint-browser-project-encode-failure.mjs`. State: implemented,
      Chromium passed locally on 2026-12-23. The build also drops unused `idb` parts,
      so the engine is 89,581 bytes under the same 90,100 limit.
- [x] W04.2: two tabs on one project keep both results. Paths:
      `src/paint/engine/recovery-drafts.ts`, `src/paint/editor/recovery-autosave.ts`,
      `src/paint/editor/project-open.ts`. Tests: `recovery-drafts.test.ts`,
      `scripts/paint-browser-recovery-two-tabs.mjs`. State: implemented,
      Chromium passed locally on 2026-12-23.
- [x] W04.3: a damaged history step no longer locks intact artwork. Depends on
      W04.2. Paths: `project-history-loader.ts`, `project-opening.ts`. Tests:
      `project-history-loader.test.ts`,
      `scripts/paint-browser-corrupt-recovery-history.mjs`. State: implemented,
      Chromium passed locally on 2026-12-23. That check used to expect a refusal.
- [x] W04.4: Smudge, Spot Healing, Healing Brush, Smoothing, Dodge and Burn
      strokes survive autosave, reload and project-file reopen with exact pixels
      and history. Tests: `scripts/paint-browser-recovery-retouch.mjs`. State: verified,
      no loss found. Chromium passed locally on 2026-12-23.
- [x] W04.5: a browser killed, or a tab closed, during a write reopens the last
      complete copy. Tests: `scripts/paint-browser-recovery-crash.mjs`. State: verified,
      no loss found. Chromium, Firefox and WebKit passed locally on 2026-12-24.
      Only Chromium runs the killed browser. The other two close the tab.
- [x] W04.6: project versions one, two and three reopen from a file and from a
      recovery record with exact pixels, masks and history. Tests:
      `scripts/paint-browser-project-versions.mjs`. State: verified,
      no loss found. Chromium, Firefox and WebKit passed locally on 2026-12-24.
- [x] W04.7: an offline cold restart keeps layers, a masked correction, a
      composition correction and history. Tests:
      `scripts/paint-browser-offline-cold-restart.mjs`. State: verified,
      no loss found. Chromium, Firefox and WebKit passed locally on 2026-12-24.
- [ ] W04.8: physical devices: quota, crash and offline recovery. State: partial.
      An Android phone passes, see the
      [phone check](../docs/paint-phone-check.md#result-2026-12-25). An iPhone and
      a PC without network are open.

## Continuation

- Updated: 2026-12-26. Baseline: `97f334a9`.
- Active ownership: none.
- Next: W04.8.
- Blockers: W04.8 needs an iPhone and a person to turn the network of the PC off.
- Decisions for the owner: whether Paint asks the browser for persistent
  storage for projects, as it does for models. Firefox shows a prompt for it.

## Changes

### 2026-12-24 W04.5 to W04.7

- Three checks prove an interrupted write, each project version and an offline
  restart with corrections. They found no lost work, so the editor is unchanged.
- `durableRecord` failed with "No key or key range specified" before the first
  autosave gave the project an ID. It now waits for the record.

### 2026-12-23 W04 audit

- Reproduced the two-tab loss and the empty image in the compiled editor, and
  split the remaining P10 work into the tasks above.
