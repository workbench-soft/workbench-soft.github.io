# Kinetic first-run experience

## One-pager

First-time players choose guided practice, campaign, a blank workshop, or a working example before editing. Each path names a clear next action. Example workshops are independent private rooms containing editable parts and real links. Existing invited rooms and saved projects keep opening directly. When the room server cannot be reached, the page switches to a local workshop on the device, so a player can still place, move and run parts, and publishes it online later. An empty workbench points at Parts.

## What it does for the person

A new player knows what Kinetic is, how to begin and what counts as success. Guided practice teaches actions in order. Campaign missions give explicit goals. Free building has no win condition. Working examples demonstrate simple motion, chained collisions and electrical control.

## User flows

1. A fresh visitor sees the chooser, with guided practice as the suggested entry.
2. A returning visitor opens Help to revisit paths without losing the current design.
3. Choosing a sample forks a validated blueprint into a private workshop, then navigates only after a successful response.
4. A blank workshop starts independently. A campaign choice opens the current campaign browser.
5. Explicit room, draft and invitation links bypass first-run prompts.
6. A room that fails to admit the player three times in a row, or a device that is offline, opens a local workshop with a notice. Publish private copy sends it online once the server answers.
7. An empty workbench in edit mode shows a hint with a button that opens Parts.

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

### 2026-12-06 Basic parts for the first free build

- **Why** A catalogue of hundreds of technical parts overwhelms first-time builders even when the inventory is unrestricted.
- **Changes** Open a newly chosen blank workshop with a curated eight-part collection, starting with ball and ramp. Show a prominent switch to the entire catalogue, keep the same real inventory cards, and search the whole catalogue automatically when a beginner enters a query. Other saved projects retain their existing default; campaign restrictions and lesson-specific collections remain authoritative.
- **Checks** Verify that the default collection includes familiar usable parts, switching collections retains focus and resets filters, search finds advanced parts without a hidden restriction, and keyboard/touch targets remain accessible. The starter browser scenario must still place real parts and run. Fix the port phase acceptance race by waiting for both clients to observe the same reset before requiring edit controls to be enabled.

### 2026-12-06 Compact guided lesson at 320 pixels

- **Why** Mobile screenshot evidence shows the active lesson heading can scroll out of view when five action buttons wrap across four rows.
- **Changes** Use two equal action columns at phone widths up to 360 pixels and allow enough guide height for the heading while preserving the canvas below it.
- **Accessibility** Keep every action visible, 44-pixel touch targets, existing focus order and reduced-motion behavior. No action moves to a hidden menu.
- **Checks** Re-run the 320 by 640 browser and Axe acceptance and inspect the captured guide screenshot.

### 2026-12-06 Return to editing after adding a part

- **Why** Placement stays armed after a confirmed edit. A novice who tries to drag the newly added object can instead add another copy.
- **Changes** In a newly chosen blank workshop, select the placed part and return to the move/select tool after its actual durable acknowledgement. A native Keep adding this part checkbox in the free-workshop library enables repeated placement. Existing project sessions and guided practice retain repeated placement by default. The preference is local to the current editor session, never a shared blueprint change.
- **Safety** Preserve the exact placement, actor, room, mission, selection and generation checks. Failed edits or a changed selection/preview must not disarm a newer intent. Never send a new edit merely to change the placement mode.
- **Checks** Test confirmed and rejected placements, newer placement intent, explicit repeat mode, keyboard and touch. In the blank starter browser scenario, add and move a real part without another put, then add another part and run the mechanism.

### 2026-12-06 Organize the inspector around building

- **Why** The inspector is one long list of unrelated controls. A user must scroll past specialist tools to move or rotate a selected object.
- **Changes** Put placement and basic selection, movement, rotation, copy and delete before specialist controls. Group connections, precise arrangement, simulation inspection, project recovery, and shortcuts in labeled native disclosures. In a newly chosen blank workshop, start the specialist groups closed; existing projects retain open controls initially. Keep save status visible outside the groups. Native disclosure state survives resize, room updates and panel toggling without remounting the existing control islands.
- **Accessibility** Preserve native keyboard operation and existing control IDs, 44-pixel disclosure targets, visible focus, forced colors, and logical DOM order. No change to edit guards or shared state.
- **Checks** Verify the first-run disclosure defaults, expanding/collapsing with keyboard and touch, preserved control identities, accessible layout and ordinary project compatibility. Verify basic move and rotate actions remain usable without opening a specialist group.

### 2026-12-06 Preserve shortcuts into inspector groups

- **Why** Header invitations, campaign backups, and tutorial Show actions must remain reachable when a parent inspector disclosure is closed.
- **Changes** Open containing native disclosures before scrolling to and focusing the requested inspector control. Open only its ancestor chain, not unrelated groups.
- **Checks** Start with Project & recovery closed and verify the header and campaign shortcuts open the group and the intended nested disclosure, with focus on its summary. Preserve lesson target navigation.

### 2026-12-07 Make connections discoverable on the workbench

- **Why** The canvas connection tool lives beneath the entire parts catalogue; new builders cannot discover it while working on the scene.
- **Changes** Offer a direct Connect action beside Parts and Inspector whenever two or more parts exist. It shares the placement action's rail space, so placing a part never competes with starting a connection. Use the existing two-endpoint canvas tool, with a clear Cancel action and visible instruction to select two parts or use the precise inspector controls. Cancel works even if editing becomes unavailable. Preserve the existing library and inspector entry points and connection validation.
- **Safety** Use the current port edit guard, save state and connector allowances before starting. No extra per-frame work or shared state mutations when toggling the tool. Existing connection commands remain authoritative.
- **Checks** Verify disabled, placement, active and cancelled states; native mouse and touch connection between real parts, exact authoritative link and undo; 320-pixel rail fit and accessible controls.

### 2026-12-07 Connect without a pointer

- **Why** Keyboard activation of the quick Connect action currently focuses a canvas that requires pointer coordinates. The precise inspector route is not obvious, especially when Connections starts closed.
- **Changes** When activated from the keyboard or an assistive technology, reveal Connections and focus the native part picker. Pointer activation keeps direct canvas authoring. Both use the same guarded connection commands and remain cancellable. Explain the next step in the existing notice. Keep the same button available and focused when cancelling by keyboard.
- **Checks** Complete a real link through native keyboard selection from the quick action, with Connections initially closed; cover focus, cancellation, exact durable link and undo, and retain mouse/touch and reflow acceptance. Bring each peer to the foreground before native keyboard navigation and report focus progression on failure.

### 2026-12-07 Show valid connection targets

- **Why** Existing port rings show explicit destinations, even when automatic canvas authoring would need a specific port. Selecting a source on the canvas also leaves the previous unrelated part selected in the inspector.
- **Changes** Select the part actually clicked in connection mode. Mark automatic-compatible destinations with a check inside a high-contrast circle, explicit-port-only destinations with a diamond, and the source with a square. Announce the distinct destination counts and the precise inspector route when needed. Use the same candidate and edit validation as the action, including the chosen ports, scene limits and current committed blueprint.
- **Performance** Cache target classification by committed blueprint and port choice, not the frame. Deduplicate automatic targets by part and explicit markers by position. Do not add an animation loop.
- **Checks** Cover compatible, occupied, named-port and changed-blueprint cases; verify the canvas source selection and the announced compatible counts before a real durable link. Size the existing native Tab acceptance traversal to the actual number of controls in the expanded catalogue, and preserve keyboard-only navigation and failure diagnostics.

### 2026-12-07 Recognizable basic parts and progressive library options

- **Why** The first build still requires scrolling through filters and repeated-placement settings, and basic thumbnails look like generic rectangles.
- **Changes** Keep search and the full-catalogue switch immediately available. In Basic parts, group category, collection, availability and repeated-placement settings in one native disclosure, closed by default. Keep full-catalogue and mission settings visible, retain the same input nodes when switching collections, and preserve the focused collection selector when it chooses Basic parts. Give the eight starter parts recognizable, scene-consistent vector silhouettes and material details without changing physics or inventory. Remove the duplicate library introduction.
- **Accessibility** Preserve native labels, focus and keyboard operation, 44-pixel targets, decorative SVGs with accessible text names, and forced-colors behavior. The keyboard smoke must actually establish keyboard focus after a touch action, rather than accept pointer focus as keyboard focus.
- **Checks** Verify the initial disclosure state, native activation, option identity and focus across scope changes, broad search, repeat placement, and the eight recognizable previews. Re-run the starter and responsive library acceptance.

### 2026-12-07 Shortcuts for the first gravity mechanism

- **Why** After adding the first part, the novice must reopen the library and find the next useful part. A keyboard user selecting a catalogue tile must traverse many controls before reaching the canvas.
- **Changes** After dismissing the initial blank-workshop hint, suggest Ball in an empty workshop and Ramp when the sole committed part is a ball. Use the existing placement rail slot and normal placement preview; the shortcut selects a kind, never sends an edit. Hide suggestions during other tools, repeat placement, missions, guided practice and after the first two parts. Keep the full library available. Keyboard activation of a part tile moves focus to the canvas for native Enter placement. Use actual catalogue names in placement feedback.
- **Safety** Scope suggestions to a newly chosen blank workshop's current session, with the existing edit readiness and inventory guard. Recheck at activation and never create or move parts automatically. Do not change saved-project defaults or simulation behavior.
- **Checks** Verify the suggested kind, exact scene and readiness boundaries, nine translated labels, pointer/touch/keyboard activation, and no edit before actual placement. Build and run a real ball-and-ramp mechanism using the shortcuts; report measured browser-path duration separately from novice usability evidence.

### 2026-12-07 A useful ramp preview without dragging the ball first

- **Why** Confirming both starter parts at the visible scene centre overlaps them. A novice should not need to know that the ball must first be dragged away from the centre.
- **Changes** Only the explicit starter Ramp shortcut suggests a ramp beneath the sole committed ball, with the default downhill angle and horizontal offset. Use the same suggestion for the default ghost, Place and native Enter. Explain the suggested position; retain arbitrary click/tap placement, library placement, angle editing, and the ordinary centre fallback. Do not send an edit until the user confirms.
- **Safety** Tie the suggestion to the current placement generation, workshop and exact committed ball pose. Reject stale or out-of-world suggestions and fall back to the ordinary visible centre if the snapped ramp is not fully visible in the clear scene region or if snapping makes the starter geometry unsuitable. Do not silently move the camera or any existing part. A new tool or modified draft clears the suggestion.
- **Checks** Unit-test the geometry, changed draft/ball, snapping and viewport boundaries. A real browser test should add the ball and ramp without dragging either one, confirm durable poses and ball motion, exercise keyboard and touch, and record elapsed time. Preserve the separate existing move/rotate and repeat-placement regression coverage.

### 2026-12-07 Keep the first-build controls inside narrow workbenches

- Hosted Chromium verified the desktop first build in 824 ms but found a 60 px tall Ramp shortcut clipped by the 52 px rail at a 320 px viewport.
- Use the measured canvas width (including desktop panel resizing) to distribute the narrow rail between two 44 px history controls, the two panel buttons and the active placement/connection shortcut. Give labels a compact two-line budget and retain full accessible names, native controls and visible focus. No horizontal scrolling or hidden actions.
- Verify all rail targets throughout actual first builds at 320 CSS px in English and German, including the longer translated placement label, and retain the durable pose and motion assertions. Record the measured duration separately from human novice usability.

### 2026-12-08 Build when the room server is down, and point an empty workbench at Parts

- **Why** On 2026-12-08 every room admission returned Cloudflare 1101, because the account hit the Durable Objects free-tier daily write limit. The page stayed on "Reconnecting…", the inspector on "Opening local edit storage…", and Parts said "Reconnect before placing a part". A player could not place a ball. The player also could not find where parts are.
- **Changes** `room-offline-fallback.ts` decides when to leave a room: the room never synchronized in this page load, and either membership or the socket failed three times with a retryable error, or the browser reports offline. It then creates an empty local workshop through the existing local-project storage, remembers which room it came from, and opens it. The local project shows a translated notice that work stays on this device, with Publish private copy as the way online (spec N03: explicit upload or fork when online). Private rooms and invitations keep retrying instead, since their owner expects that room. `empty-board-hint` shows a translated hint over an empty workbench in edit mode with a button that opens Parts; it hides once a part exists, during a run, and while another starter hint shows.
- **Limits** The local copy does not merge back into the original room. Publishing makes a new private room, as for any local project. The fallback needs IndexedDB; without it the existing "Local project unavailable" message shows.
- **Checks** Unit tests for the fallback decision and the hint visibility, a key-parity test for both copy tables across nine languages, then the live site: place a ball and a ramp, run the machine.
