# Paint: remaining work

Work list for the open requirements of the
[Paint delivery specification](../docs/paint-delivery-spec.md) and
[P26](../docs/paint-retouch.md). Ticket WBS-34.

## One-pager

- **Problem** 12 of 13 delivery packages and 7 of 8 retouch packages were open.
  Their documents mixed work that code can close with work that needs a person.
- **Outcome** each item below is merged with evidence. What is left then needs a
  device, an account, a payment or an independent reviewer.
- **Current state** each ticked item below is merged as of 2026-12-26.
  The audit started at main `eb45f833`.
- **Next** the list under [Needs a person](#needs-a-person).

## Scope and non-goals

- **In scope** code, checks, measurements on this kind of PC, and docs.
- **Elsewhere** A04 to A09 stay in [accessibility](paint-accessibility.md), and
  the pencil, shapes and Clone stamp in [exact raster](paint-exact-raster.md).
- **Out of scope** the 100 to 500 MP engine of
  [large image import](paint-large-image-import.md). It is a separate project
  and isn't part of P01 to P26.
- **Rules** version 3 rooms stay off in production. No check writes to the live
  room service without the owner's yes.

## Rooms (W09)

Paths: `src/paint/collaboration/`, `apps/paint/`, `scripts/paint-browser-v3-*`.
Acceptance for each V3 edit: one durable operation, exact peer pixels and layers,
author-local Undo and Redo, viewer and locked-layer refusal, and one replay
after an interrupted request, in the authenticated local Worker test.

- [x] C01: rename, opacity, blend, visibility, lock and order in V3 rooms (P16.1).
      Evidence: `scripts/paint-browser-v3-service-layers.mjs`, #2819.
- [x] C02: add, duplicate, delete and merge in V3 rooms (P16.1, R07).
      Evidence: `scripts/paint-browser-v3-service-lifecycle.mjs`, #2835.
- [x] C03: image import and text in V3 rooms (P16.1). Depends on: C02.
      Evidence: `scripts/paint-browser-v3-service-text.mjs`, #2852. Both make a
      layer of their own, so a locked layer has no case here.
- [x] C04: move, rotate, resize and selection to layer in V3 rooms (P16.1).
      Depends on: C02.
      Evidence: `scripts/paint-browser-v3-service-transform.mjs`, #2858.
- [x] C05: Inpaint, Smart select, Upscale and Tilt Shift results in V3 rooms, or a
      stated refusal where a result can't be made safe (P16.3). Depends on: C02.
      Evidence: `scripts/paint-browser-v3-service-smart.mjs`, #2864. The refusal on
      a locked layer: `scripts/paint-browser-v3-locked-tools.mjs`. Upscale:
      `scripts/paint-browser-v3-resize.mjs`.
- [x] C06: peers see a live preview of a retouch stroke (P14.2).
      Evidence: `scripts/paint-browser-v3-service-preview.mjs`, #2873.
- [x] C07: Undo of an own stroke survives a peer stroke on another part of the
      same layer (P17.2). An overlap still refuses.
      Evidence: `scripts/paint-browser-v3-service-disjoint.mjs`, #2842.
- [x] C08: room backup and restore tool, with a drill against the local Worker
      (P12.3).
      Evidence: `apps/paint/test/room-backup.test.mjs`,
      `scripts/paint-browser-v3-service-backup.mjs`, #2877.
- [x] C09: a version 3 room connects again by itself after an outage, as version 2
      does (P18.1). Found with a real phone. The waits go from 1 to 30 s, and a
      network report of the browser connects at once.
      Evidence: `room-v3-session-retry.test.ts`.
- [x] C10: draw on in a version 3 room without connection (P18.1). Version 2 keeps
      a queue of strokes. Version 3 kept 1 unsent change and then refused each
      tool until the room was connected. Depends on: C09. Acceptance: 3 strokes
      without connection, a killed tab and a peer stroke end in equal pixels, and
      a stroke that is under way when the network drops stays. See
      [the design](#design-of-c10).
  - [x] C10a: a bounded stroke queue in the journal, counted and exported by the
        recovery copy. Evidence: `room-v3-queue-journal.test.ts`,
        `room-v3-queue-recovery.test.ts`.
  - [x] C10b: the session draws into the queue, shows it and sends it in order.
        Tests: `room-v3-session-queue*.test.ts` and
        `scripts/paint-browser-v3-offline-queue.mjs`. Depends on: C10a.
  - [x] C10c: a refused request on untouched pixels goes back into the queue, an
        overlap becomes the rejected draft. Depends on: C10b.
        Evidence: `room-v3-session-requeue.test.ts` and
        `scripts/paint-browser-v3-offline-lost.mjs`.
  - [x] C10d: an incoming change waits for the stroke under way. Depends on: C10b.
        Evidence: `room-v3-editor-gesture.test.ts` and
        `scripts/paint-browser-v3-offline-gesture.mjs`.
  - [x] C10e: Undo and Redo of own strokes without connection. Depends on: C10b.
        Evidence: `room-v3-session-offline-history.test.ts` and the Undo part of
        `scripts/paint-browser-v3-offline-queue.mjs`.

- [x] C11: a reopened tab gets its room back while the browser still frees the lock
      of the closed or crashed tab. It waits up to 5 s, then says that another tab has
      the room. Depends on: none. Paths: `src/paint/collaboration/room-lock.ts`.
      Tests: `room-lock-wait.test.ts`. Found by the two-device check: 1 of 4 runs that
      got as far as the killed tab opened a local project.

- [x] C12: 2 people and a viewer in a room of the live service (P15, P18). Depends
      on: none. Paths: `scripts/paint-live-rooms.mjs`. Evidence: passed on 2026-12-26,
      see [live rooms](../docs/paint-final-acceptance.md#live-editor-and-live-rooms-2026-12-26).

- [x] C13: a PC and an Android phone in one version 3 room (P15, P17, P18). Depends
      on: C11. Paths: `scripts/paint-two-device-*.mjs`. Evidence: all 5 steps passed, see
      the [Pixel run](../docs/paint-v3-physical-staging.md#result-on-a-pixel-2026-12-26).

### Design of C10

Baseline: main `eb98be43`. The journal holds 1 `pending` entry with the exact
request bytes. A stroke needs phase `ready` and an empty journal.

**Data.** Database version 7 adds 2 stores. The old stores keep their shape, so an
old journal needs no conversion: its 1 entry is the head and goes out first.

- `queue`, key `[room key, order]`: `{ id, mode, epoch, revision, layerId, patch,
  before }`. `patch` holds the new pixels, `before` the pixels the author saw.
- `queueBase`, key `[room key, revision]`: the confirmed document at that
  revision, stored once for all strokes drawn on it.
- **Limits** 500 strokes and 64 MB per room member. A full queue or a full disk
  refuses the next stroke and shows the storage message. Saved strokes stay.

**One way for each stroke.** The session reads `before` in the same tick in which
the stroke ends. It saves the stroke in the queue, shows it, then sends if it can.
Structure, checkpoint, resize, restore, corrections and AI results stay outside
the queue. They need a confirmed revision and an empty queue.

**Local view.** The confirmed document stays as it is. The editor gets a copy with
the unsent patches on top. A patch whose operation is already in the confirmed
document isn't drawn twice.

**Sending.** Queue head to `pending` is 1 transaction. The request is encoded
against the newest confirmed document with the ID from the queue. From then on the
`pending` rules hold: a lost reply repeats the same bytes and the same ID.

**Failure paths.**

- **A peer painted on the same pixels** `before` differs from the confirmed
  pixels. The stroke becomes the rejected draft that exists today. The later
  strokes stay queued, visible, counted and part of the exported copy. They go on
  after the person discards the draft.
- **The layer is locked, hidden or gone** same path, with the document of
  `queueBase` as the base of the draft.
- **409 for a sent stroke** the service keeps a receipt for each accepted ID, so
  409 proves that the stroke wasn't accepted. Untouched pixels: the stroke returns
  to the head of the queue with its ID. Touched pixels: rejected draft.
- **Access revoked or expired** no new stroke, no request. The queue stays on the
  device, and the cached copy exports it.
- **A new generation** (checkpoint, resize or restore by a peer) the old strokes
  aren't replayed. The cached copy of the old version exports them.
- **An Undo that no longer applies** is dropped, since it holds no artwork.
  The peer's pixels stay.

**Stroke under way.** The tool stays allowed when the connection drops, so the
gesture isn't canceled. An incoming change waits until the gesture ends, unless it
locks, hides or deletes that layer.

## Quality evidence

Paths: new `scripts/paint-browser-*` files, `paint-ai-real.yml`,
`paint-upscale-real.yml` and their docs.

- [x] Q01: the Smart select photo check runs on main and covers more pictures,
      drawings with separate parts included (P06.1, P06.3).
      Evidence: [12 photos and 10 drawings](../docs/paint-smart-select-quality.md)
      on main. 2 misses of Fast and AI mode fixed in
      [#2831](https://github.com/workbench-soft/workbench-soft.github.io/pull/2831) and
      [#2834](https://github.com/workbench-soft/workbench-soft.github.io/pull/2834).
- [x] Q02: text layers keep exact pixels through Undo, Redo, save and reopen in 3
      engines (P05.1).
      Evidence: [11 text steps](paint-exact-raster.md#text-layers) with zero tolerance.
- [x] Q03: local repair on licensed photographs, with exact pixels outside the
      mask and an error against the original (P08.3).
      Evidence: [9 places in 5 photos](../docs/paint-texture-repair.md#photo-evidence).
- [x] Q04: a written choice of upscale models, SeedVR2 included: quality, speed,
      memory, license and platform (P09.1).
      Evidence: [3 models in the browser, SeedVR2 through ComfyUI](../docs/paint-upscale-real.md#which-models-paint-offers-2026-12-25). SeedVR2 and a real GPU are not measured.
- [x] Q05: more photographs and drawings in the upscale quality check (P09.3).
      Evidence: [6 photo crops and 5 drawings](../docs/paint-upscale-real.md#photos-and-drawings-with-a-true-original-2026-12-25), 3 models.
- [x] Q06: Liquify and Smudge on licensed portraits, with an unchanged background
      (R02, R01).
      Evidence: [2 portraits](../docs/paint-retouch.md#liquify-and-smudge-on-portraits-2026-12-25).
- [x] Q07: emulated pen input on the retouch tools (R06).
      Evidence: [7 tools and Liquify](../docs/paint-retouch.md#pen-input-2026-12-25).
- [x] Q08: Tilt Shift in the browser: sharp band, alpha, Cancel, Undo, Redo and
      refusal in rooms (paint-tilt-shift).
      Evidence: [browser evidence](paint-tilt-shift.md#browser-evidence), 4 settings.

## Performance and browsers

Paths: `scripts/paint-browser-*benchmark*`, `scripts/paint-browser-soak*`,
`paint-browser.yml`, `paint-endurance.yml` and their docs.

- [x] M01: correction preview latency for a layer, a selection and the
      composition, against 100 ms p95 and 30 frames per second (P25.8). A miss
      gets a measured fix. Evidence: 41 to 60 frames per second and a p95 of at
      most 54.2 ms on a laptop, in the
      [preview benchmark](../docs/paint-color-correction-panel.md#8-mp-interactive-preview-benchmark).
- [x] M02: shared traffic, awareness rate and replay time against the local
      Worker, with budgets (P20.3). Evidence: 3 rooms of 8 people in
      [Paint room traffic](../docs/paint-room-traffic.md).
- [x] M03: memory budgets from measured main runs (P20.3). Evidence: 60 green runs
      set the limits in [Memory budgets](../docs/paint-editor-endurance.md#memory-budgets).
- [x] M04: startup of the published React editor (P20.1). Evidence: 20 starts each of
      the build and the live page in
      [Published React editor](../docs/paint-editor-performance.md#published-react-editor).
- [x] M07: a reopened project keeps the pixels of a see-through picture with a
      color profile in Chrome and Edge 159 (P10, P25.7). Found in the Windows
      dry run. Evidence, 2026-12-25: `verifyTaggedProfileCorrection`, the layer
      and the container checks pass in Edge 159 and Chromium 134, and
      `project-retained-png.test.ts` keeps the canvas setting.
- [x] M05: the functional suite in Firefox, WebKit and Edge (P22.3). A step an
      engine can't run is named with its reason. Evidence: 3 jobs on main, 5
      skipped steps and 5 fixed defects in
      [Paint in Firefox, Safari and Edge](../docs/paint-browser-engines.md).
- [x] M06: a long mixed retouch session on an 8 MP photo (R08). Evidence: 3 sessions
      of 320 edits on a real portrait with exact history and flat memory in
      [Long retouch session](../docs/paint-editor-endurance.md#long-retouch-session-on-a-real-photo).

## Interface and docs

Paths: `src/paint/ui/`, `src/paint/styles/`, the engine's text, `docs/`.

- [x] U01: the property panel, tool guides and status messages in 9 languages
      (P21). Depends on: A06. Evidence, 2026-12-25: `src/paint/ui/text/`,
      `ui-text.test.ts` knows each engine message, and `verifyPanelLanguage`
      finds no English in the Russian and Japanese panel. The list of shortcuts
      moves to U02.
- [x] U02: the header, the New, Export, Inpaint, Upscale and Recent dialogs and
      the list of shortcuts in 9 languages (P21). Depends on: U01. Evidence,
      2026-12-25: `verifyDialogLanguage` opens each of them in Russian and
      Japanese at 1280 and 390 px. It fails when the texts do not load.
- [x] U03: the shared room interface in 9 languages (P21). Depends on: U01.
      Evidence, 2026-12-25: `verifyRoomLanguage` opens the sharing buttons, the
      5 dialogs and the room status in Russian and Japanese at 1280 and 390 px.
      It uses an injected port in place of a room service. `ui-text-rooms.test.ts`
      knows each message of the shared editor. The page now carries the language
      of the editor.
- [x] U04: Liquify opens from the Retouch group too (R06). Evidence, 2026-12-25:
      `verifyLiquifyPalette` opens it by click and by Enter, keeps the current
      tool, returns the focus and shows the reason when a locked layer blocks it.
- [x] D01: the acceptance table, architecture, collaboration and correction docs
      match the code (P24.1). Evidence, 2026-12-25: rows P05, P06, P07, P10, P21
      and P26 of the [acceptance table](../docs/paint-final-acceptance.md) name
      the current checks. The guides name each control as the editor does, and
      `guide-names.test.ts` keeps them equal.

## Android phone (W03, W04, W10, W11)

Paths: `scripts/paint-android-*.mjs`, `docs/paint-phone-check.md`. A phone on USB
opens a local Paint in one own tab of its Chrome. The check reads no other tab.

- [x] D02: finger and stylus strokes through Android's own input, pinch, Undo and
      Redo with exact pixels (P05, P21). Acceptance: the events arrive as `touch`
      and `pen`, and Undo restores each pixel.
      State: verified on a Pixel 11 Pro XL, see the [phone check](../docs/paint-phone-check.md#result-2026-12-25).
- [x] D03: a reload, a killed tab, a lost connection and a full storage keep the
      picture and its history (P10, W04.8). Depends on: D02.
      State: verified on a Pixel 11 Pro XL, see the [phone check](../docs/paint-phone-check.md#result-2026-12-25).
- [x] D04: stroke time and memory at 8 MP, and Upscale on the phone (P09, P20).
      Depends on: D02.
      State: verified on a Pixel 11 Pro XL, see the [phone check](../docs/paint-phone-check.md#result-2026-12-25).
- [x] D05: accessibility rules, touch targets and no sideways scroll at the real
      size of the phone (P21). Depends on: D02.
      State: verified on a Pixel 11 Pro XL, see the [phone check](../docs/paint-phone-check.md#result-2026-12-25).

## Screen readers, Safari and Windows contrast (W03, W04, W08, W11, W12)

GitHub's own Windows and Mac machines hold real screen readers, Safari and the
iPhone simulator. Each check runs by hand against the live editor. It opens no
room and writes nothing to production. A miss gets a fix in its own PR.

- [x] D06: NVDA on Windows and VoiceOver on a Mac name the tools, the layers, the
      dialogs and the results of commands (P21).
      Evidence: [both readers passed on `13fbe610`](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/52758568216).
      The keyboard journey draws a stroke, restores the original with Undo,
      opens Export and returns focus with Cancel. Routine autosave stays visible
      in Layers. Storage failures and other recovery messages still announce themselves.
- [x] D07: Safari on a Mac draws, undoes, saves, reopens and corrects color with
      exact pixels (P05, P07, P10, P25). Depends on: none. Paths:
      `scripts/paint-safari-*.mjs`, `paint-safari.yml`. Acceptance: Undo restores
      each pixel, and a reload keeps the picture and its history.
      Evidence: [all seven Mac checks passed on `a63b8422`](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/52751922515/job/163270775806).
      Safari passed exact history, saving, text, transforms, retouch, color and recovery.
- [ ] D08: the same check in Safari of the iPhone simulator, with touch, target
      size and no sideways scroll (P10, P21). Depends on: D07. The simulator runs
      the iOS engine, but it is not a phone: memory, speed and the Pencil stay open.
      Evidence: [the simulator reached the touch check](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/52833603406/job/163558050642).
      Safari reported a finger stroke, then the scripted Undo check failed
      the exact pixel comparison. The revised check waits for the stroke to
      enter history, activates Undo through Safari and waits for Redo before
      comparing every pixel. [The revised run](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/52840660948/job/163573191411)
      timed out waiting for Undo to enable.
      [The touch trace](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/52876645392/job/163694993444)
      showed pointer capture but no lift at the first snapshot. Undo stayed disabled.
      [Pauses around the lift](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/52879430646)
      still produced no pointerup or touchend. WebDriver now sends the lift as a
      separate command for the same finger. The check requires pointerup.
      [Run 22](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/52880515777)
      at `90833055` still stopped after capture. A mobile Chromium 143 canvas
      reproduced the missing lift after eight moves. WebDriver Release Actions
      produced a trusted pointerup with the original ID and touchend in three
      consecutive drags. The check now requires that matching trusted pointerup.
      [Safari recorded the trusted lift](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/52928788365)
      and enabled Undo. The WebDriver element click left Redo disabled.
      The check now starts a new finger contact at the center of Undo. It
      requires a trusted touch, Redo and exact pixel restoration (WBS-34).
      [The tap restored every pixel](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/52930032977).
      The pinch did not enlarge the canvas enough. The touch run now reports
      simultaneous contacts and the canvas width. It runs the seven accessibility
      views separately on a fresh page. Select `access` to run just those views.
      [Safari found six short menus](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/52963184192).
      Touch menus now have an explicit height that grows with text. The pinch
      reached Safari as one contact and the canvas stayed 298 px wide.
- [x] D09: a contrast theme of Windows itself shows the active tool, the active
      layer, fields and focus (P21). Depends on: none. Paths:
      `scripts/paint-windows-contrast.mjs`, `paint-windows-contrast.yml`.
      The manual job starts the built-in theme on an isolated Windows runner.
      Evidence: [Edge 159 passed on the Windows runner](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/52836120880/job/163557791337).
      The OS supplied forced colors. The active tool, active layer, canvas focus
      outline and Filename field edge passed.

## Needs a person

- **W02, W01** Windows acceptance with a real disconnect, then the standalone
  page can go. `scripts/person-steps/paint-windows-offline.ps1` does it with
  one admin prompt. The [checklist](../docs/paint-react-cutover.md#physical-windows-acceptance)
  names what it covers.
- **W05** 2 paid Gemini requests on a made-up picture, through
  `scripts/person-steps/paint-gemini-real.ps1`.
- **W06** SeedVR2 and a separate graphics card, see
  [not measured](../docs/paint-upscale-real.md#not-measured).
- **W09** the owner's choice whether to turn version 3 rooms on in production. The
  two-device check passed, see C13.
- **W04** the owner's choice whether Paint asks the browser to keep projects.
- **W03, W04, W08, W10, W11, W12** an iPhone, Safari, a real stylus, a screen
  reader, Windows high contrast and native speakers for the 9 languages.
- **R01, R07** Smudge at 8 MP on real hardware (R01b) and version 3 rooms in
  production.
- **R02 to R05, R08, W13** AI reviewers judged the portraits and the release. A
  person has not.

## Continuation

- Updated: 2026-12-26. Baseline: `b11082c8`.
- Active ownership: D06 to D09, cloud session of 2026-12-26.
- Next: D08, then the owner runs the 2 scripts in `TODO.md`. After the offline check passes,
  W01 removes the standalone page.
- Blockers: each line under [Needs a person](#needs-a-person).
- Each item is ticked in the PR that delivers it, with its evidence in one line.
