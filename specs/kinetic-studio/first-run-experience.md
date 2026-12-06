# Kinetic first-run experience

## One-pager

First-time players choose guided practice, campaign, a blank workshop, or a working example before editing. Each path names a clear next action. Example workshops are independent private rooms containing editable parts and real links. Existing invited rooms and saved projects keep opening directly.

## What it does for the person

A new player knows what Kinetic is, how to begin and what counts as success. Guided practice teaches actions in order. Campaign missions give explicit goals. Free building has no win condition. Working examples demonstrate simple motion, chained collisions and electrical control.

## User flows

1. A fresh visitor sees the chooser, with guided practice as the suggested entry.
2. A returning visitor opens Help to revisit paths without losing the current design.
3. Choosing a sample forks a validated blueprint into a private workshop, then navigates only after a successful response.
4. A blank workshop starts independently. A campaign choice opens the current campaign browser.
5. Explicit room, draft and invitation links bypass first-run prompts.

## How it works: modules, files, data

The existing tutorial dialog hosts choice cards. A small catalog describes actual blueprint examples. The existing private-room fork API creates isolated workshops. The tutorial launch remains unchanged. A single request guard disables other choices during navigation, provides status and handles errors. All mode-picker text has translations in nine languages.

## Limits

Examples use existing supported parts and blueprint schema. They do not grant campaign progress or replace project data. The existing tutorial remains bilingual until application-wide localization is completed. Performance must not add editor-frame observers or load example models on the rendering loop.

## Changes

### 2026-12-06 First-run mode selection and editable examples

- **Why** The canvas alone does not explain the game's goal or where to click.
- **Changes** Add clear mode cards, independent example workshops and contextual next steps using the existing tutorial dialog.
- **Steps** Land this spec first, add examples and launcher, integrate the chooser, add styles and regression tests.
- **Docs** Update Games feature documentation and the Kinetic tutorial guide.

### 2026-12-06 Context after opening an example

- **Why** An editable example alone can still leave a novice unsure what to do.
- **Changes** Show a one-time contextual hint in the new example workshop with the mechanism's name, parts and an accessible Run action. The blank workshop shows its first editing step.
- **Safety** The hint is linked only to a short non-sensitive URL hash, cleared on load. It must not appear in invitations or saved project routes. It must not start simulation until the existing Run control is enabled.
- **Checks** Verify sample hash parsing, fresh-room-only display, initial focus and disabled Run handling.

### 2026-12-06 Confirmed starter actions and direct first placement

- **Why** The starter Run button could appear enabled during a pending room action and dismiss guidance even when the editor rejected the action. The blank workshop required finding the Parts panel independently.
- **Changes** Render the starter hint as a Preact island from the actual transport and placement readiness models. Keep Run disabled with a visible reason until allowed; dismiss the example only once the room reports a running phase. Provide a direct Add parts action and restore focus when guidance closes.
- **Checks** Cover pending/ready/running states, keyboard focus, a blank workshop with actual part placement, and the existing architecture guard. Do not infer success from a click or a native disabled property alone.

### 2026-12-06 Run the actual forked example

- **Why** A new private room initializes controls for its default blueprint before a fork is imported. Retaining that hash makes the imported workshop unable to start.
- **Changes** Commit matching initial run controls together with the new room and owner. Recover only an unused revision-zero legacy fork with the exact default hash and no checkpoint or receipts. Do not overwrite metadata for an existing run. Keep starter guidance until the authoritative running phase; the circuit example uses the canonical zero-length signal wire.
- **Checks** Fork and start all examples and a blank room after a storage reload; test conservative legacy recovery and refusal to overwrite prior-run metadata. Verify that the sample ball actually moves down the ramp in the browser.
