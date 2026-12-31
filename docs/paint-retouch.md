# Paint P26 — Professional raster and portrait retouching

Status: **open**, updated 2026-12-26. The retouch tools are in the published editor. Left: a review of portraits by an independent person, physical devices (R01b) and version 3 rooms in production. This is a required extension of P05, P07, P08 and P20–P24 in the [delivery register](paint-delivery-spec.md).

## Baseline and architecture

The React palette in `src/paint/ui/tool-palette-items.ts` already exposes Clone Stamp and Inpaint. The engine has clone sampling, a local inpaint donor/solver, dirty regions, raster transactions and typed drawing gesture routing. Reuse these contracts where appropriate; do not present Inpaint as an instant healing brush or Hand (pan) as Smudge.

New kernels must operate on bounded RGBA patches, with immutable sampling inputs per dab where needed, premultiplied-alpha-aware interpolation and deterministic falloff. Integrate through the typed editor/engine and existing raster edit, selection, undo, recovery and collaboration contracts. Preserve the compiled editor and any still-supported standalone runtime. No new service, face upload or AI dependency is required for manual retouching.

## R01 — Smudge (Finger)

- Add a Smudge tool, distinct from Hand (viewport navigation) and Blur.
- Pick up colors beneath the initial brush and drag/mix them along the stroke. The initial press without movement must not paint or introduce a foreground color.
- Provide Size, Strength and Feather; default to moderate strength and a soft edge. At zero strength the image must remain byte-identical.
- Resample irregular pointer movement into consistent steps. Continuous strokes must carry pigment, blend naturally with encountered pixels and respect transparent edges and selection masks.
- Verify a two-color boundary, soft falloff, low/high strength, fast/slow sampling, transparent layers and exact undo/redo.

## R02 — Liquify / Push (double-chin and contour correction)

- Add an interactive Push deformation brush that moves image content in the drag direction, with radial smooth falloff and bilinear sampling. Do not approximate it with painting, blur or clone.
- Size, Strength and Feather must be adjustable. Use a displacement/warp preview sampled from stable source pixels; avoid repeated destructive resampling of the same preview.
- Provide Push, Pucker, Bloat and Reconstruct modes, with Push first. Reconstruct must locally reduce the pending displacement, not paint a replacement color. Expose Apply and Cancel for a multi-stroke warp session and retain before/after preview.
- A broad soft brush must let the person move the lower jaw/neck contour toward the desired shape and refine the edge manually. No automatic body or face alteration is enabled by default.
- Preserve pixels outside the deformation region and avoid seams, holes, hard edges and accidental changes to the opposite layer.
- Test grid deformation, transparent boundaries, edge clipping, zero strength, identity reconstruction, cancellation and natural portrait contour correction without distorting distant background.

## R03 — Spot Healing (blemishes)

- One tap or short stroke must remove a small blemish using nearby source pixels without requiring a source anchor or prompt.
- Reuse or adapt the local donor/repair engine for a small masked region; match local tone and texture, feather the boundary and keep neighboring structures intact.
- Provide Size and Strength, with optional Feather. No network call, model download or permission prompt for this local tool.
- Test synthetic defects on textured and smooth skin, high-contrast boundaries, image edges, transparency, and clustered dabs. Compare boundary continuity and unchanged outside pixels.

## R04 — Healing Brush (wrinkles and larger defects)

- Provide an explicit sample anchor via Alt/Option-click and a discoverable touch-accessible Set source control, borrowing the Clone Stamp anchor interaction.
- Transfer texture from the source while matching destination tone and color; unlike Clone Stamp, avoid copying donor illumination wholesale. A low-strength pass must reduce rather than erase natural wrinkles.
- Support Size, Strength, Feather and aligned sampling. The source indicator must follow the current offset. Keep Clone Stamp available as the exact-copy alternative.
- Verify tone/texture preservation on gradients, fine lines, edges and realistic licensed portrait fixtures. Anchor selection must not alter document history.

## R05 — Skin smoothing and Dodge/Burn

- Add an edge-aware smoothing brush with tunable Size, Strength and Feather. Preserve facial features, edges and pores at normal strength; avoid a uniform Gaussian-blur result.
- Add Dodge and Burn modes with local exposure strength, soft falloff and optional tonal range (shadows, midtones, highlights). Preserve hue as far as practical and avoid clipping.
- Test preservation of high-contrast edges, tonal limits, transparent pixels and gentle reduction of shadows or skin irregularities.
- All actions remain manual and optional. Do not assume that a wrinkle, blemish or facial shape needs changing.

## R06 — Tool palette and accessibility

- Add one Retouch group to the existing palette: Smudge, Liquify, Spot Healing, Healing Brush, Clone Stamp, Smoothing and Dodge/Burn. Move rather than duplicate the existing Clone Stamp entry. Keep Inpaint separately discoverable.
- Use the canonical [Workbench Soft design foundation](https://github.com/workbench-soft/agent-skills-private/blob/main/DESIGN.md), component catalog, token source and decision guide at the actual implementation revision. Prefer existing accessible icon buttons and inline tool settings; compose a bounded popover/sheet only for secondary modes.
- Use accessible names, distinct selected/focus/disabled states and localized hints. Keep independent controls separated by the canonical control-gap token; use canonical minimum touch targets. Do not add a routine fullscreen modal on mobile.
- Show a brush outline at document scale while maintaining a discernible cursor at every zoom. On touch, support one-finger strokes, pinch/pan navigation and source selection without Alt.
- Preserve Hand/Space panning, existing shortcuts, right-click behavior, keyboard focus, and tool settings independently as appropriate. Check for shortcut conflicts rather than overwriting existing commands.
- Validate narrow portrait and landscape, keyboard navigation, touch, pen and applicable WCAG 2.2 AA. Verify rendered gaps, targets and contrast, not CSS alone.

### R06 delivery plan (2026-12-17)

Baseline: main `03a914a7`. The editor routes Smudge, Spot Healing, Healing
Brush, Smoothing, Dodge and Burn strokes through `drawing-retouch.ts`, but no
palette button, setting or hint exposes them. Shared rooms already refuse them
through `sharedToolAccess`. [#2114](https://github.com/workbench-soft/workbench-soft.github.io/pull/2114)
diverged from main on 2026-12-15; these slices replace it and reuse its ideas.

- [x] R06a: Retouch palette group. Depends on: none. Paths:
      `src/paint/ui/tool-palette*`, `src/paint/ui/ToolPalette*`,
      `public/paint/modules/tool-presentation.js` and its source.
      Acceptance: one Retouch group holds Smudge, Spot Healing, Healing Brush,
      Clone stamp (moved, not copied), Smoothing, Dodge and Burn. Each button
      selects its tool, loads the retouch runtime and announces it. The new
      names and hints ship in nine languages. No existing shortcut changes.
      Tests: palette port test, Chromium palette scenario with axe.
      State: implemented. Evidence: `retouch-copy.test.ts`,
      `engine-module-imports.test.ts` and `paint-browser-retouch-palette.mjs`
      pass locally on the built editor: group order, selection, a Burn stroke
      with exact Undo, axe on the palette, German labels at 390x844. The
      build now ships `color-correction-space.js`, which the retouch runtime
      imports; it returned 404 on the live site before this slice.
- [x] R06b: Retouch settings. Depends on: R06a. Size, Strength and Feather in
      the property panel with moderate defaults. Zero strength leaves pixels
      unchanged. Decision: the retouch tools share one Strength value, as the
      drawing tools share Size; per-tool memory is not planned. Color and
      Opacity are hidden for retouch tools. Strength starts at 50% (15% for Dodge and Burn, R05f) and its
      label ships in nine languages. The startup bundle budget rose from
      90,000 to 90,100 gzip bytes for this control; main sat 17 bytes under
      the old limit. State: implemented. Evidence: `property-presentation`,
      `retouch-copy` and `drawing-start` tests and
      `paint-browser-retouch-settings.mjs` pass on the built editor.
- [x] R06c: Healing source without Alt. Depends on: R06a. A Set source button
      and a touch flow choose the Healing Brush source; the brush outline shows
      at document scale. State: implemented. Before this slice Alt + click
      started a stroke and failed with "Choose a healing source before
      drawing". Healing Brush now shares the Clone stamp source flow: Set
      anchor, a tap or click to pick, Alt/Option + click, the anchor marker
      and the brush outline. A stroke without a source shows the source hint
      and changes no pixels. Evidence: `gesture-start-routing.test.ts` and
      `paint-browser-retouch-healing.mjs` pass on the built editor.
- [x] R06d: Acceptance and guides. Depends on: R06b, R06c. Keyboard, touch and
      axe checks at 1280x900, 390x844 and 844x390, and a Retouch section in the
      nine Paint guides. State: implemented. The acceptance check is in:
      `paint-browser-retouch-acceptance.mjs` checks target sizes, no sideways
      scroll, Enter and Space on the tools, arrow keys on Strength, a touch
      source pick and axe on the palette and options at each size. It passes
      on the built editor. The nine Paint guides have a Retouch section after Draw and retouch, with the palette names from the Retouch catalogs. Size and Feather keep their English panel names there, as the panel shows them. Evidence: [#2589](https://github.com/workbench-soft/workbench-soft.github.io/pull/2589) and this PR.

Liquify opens its own preview from the Retouch group and from the sidebar, since
2026-12-25 (U04 of [the remaining work](../specs/paint-remaining-work.md)). The
palette labels were English only at that time; A06 localized them.

## R07 — Shared raster, history and persistence

- Retouch raster layers without flattening unrelated layers; honor active-layer locks, permissions and selection. Handle editable text conversion through the existing explicit raster-edit rules.
- One completed ordinary stroke creates one undo entry; a committed Liquify session creates one entry. No-op, canceled or rejected edits create none. Undo/redo restores exact before/after pixels, including alpha.
- Provide a safe optional duplicate-layer workflow and support save/reopen, recovery and export without silently changing unrelated data.
- For shared documents, commit deterministic bounded patches using the authorized raster transaction path. Resolve conflicting updates through the existing protocol; never overwrite newer peer edits or bypass permissions. Verify offline replay, two-client equality and local-origin undo. If a shared mode cannot safely support a tool yet, explicitly disable it with a reason and record the parity gap until repaired.

### R07 shared-room tool plan (2026-12-23)

Baseline: main `08947914`. Smudge works in v3 rooms (R01a). Spot Healing,
Healing Brush, Smoothing, Dodge and Burn are still refused there. V1 and V2
rooms keep refusing all of them with a reason. Issue:
[#2246](https://github.com/workbench-soft/workbench-soft.github.io/issues/2246).

Each slice admits its tools in `room-v3-editor-commands.ts` only. The existing
v3 raster writer keeps the target stamp, the journal and the history.

Shared acceptance for R07a to R07c, in the authenticated local Worker browser
test: one operation per stroke, no operation at zero strength, exact peer
pixels, author-local Undo and Redo, viewer and locked-layer refusal, and an
interrupted stroke replayed once after reopen.

The replay check waits until the browser frees the closed tab's room lock. On
the development PC that took up to 6.6 s on 2026-12-23. An earlier reconnect
shows "open in another tab", which is correct, and the check then timed out.

- [x] R07a: Spot Healing. Depends on: none. Paths:
      `src/paint/collaboration/room-v3-editor-*`,
      `scripts/paint-browser-v3-retouch-*.mjs`. Acceptance: shared list above.
      State: implemented. Evidence:
      `paint-browser-v3-retouch-parity.mjs` passes locally for Spot Healing with an
      owner, an editor and a viewer in independent browsers.
- [x] R07b: Healing Brush. Depends on: R07a. Acceptance: shared list above.
      Choosing a source, and a stroke without a source, leave the room
      revision, operations and history unchanged. State: implemented.
      Evidence: `paint-browser-v3-retouch-parity.mjs` passes
      locally for Healing Brush, with the source picked through Set anchor.
- [x] R07c: Smoothing, Dodge and Burn. Depends on: R07a. Acceptance: shared
      list above for each tool. State: implemented. Evidence:
      `paint-browser-v3-retouch-parity.mjs` passes locally for each tool, 3 runs
      of 3 on 2026-12-23.
- [x] R07d: Keep the Healing source between shared strokes. Depends on: R07b.
      A v3 room used to clear the source after each stroke. R04a in
      [#2659](https://github.com/workbench-soft/workbench-soft.github.io/pull/2659)
      keeps it on the same layer. State: implemented. Evidence: the Healing
      Brush room check strokes again without a new source, after its own stroke,
      Undo, Redo and a peer edit.
- [x] R07e: Strokes in a room made from an opened project. Depends on: none.
      Found while testing R07a. An opened or merged layer keeps an empty object
      record such as `{ text: null }`. V3 rooms took that record for a protected
      object and refused every drawing tool on it. The editor, the journal and
      the service now share one check, `isV3PlainRaster`. Text, extracted
      objects and retained originals stay refused. State: implemented.
      Evidence: `document-v3-raster-append.test.ts` and
      `paint-browser-v3-opened-project.mjs` pass locally, with exact peer
      pixels after the stroke, Undo and Redo.

### R07 local persistence and Clone Stamp plan (2026-12-23)

Baseline: main `7051ad78`. These tasks need no staging, real account or physical
device. Order: R07i, R07h, then R07f and R07g, so that the saved room holds a
stroke of every retouch tool.

- [x] R07f: Save, reopen and export a v3 room with retouch strokes. Depends on:
      R07h. Paths: `scripts/paint-browser-v3-retouch-persistence.mjs`.
      Acceptance: against the local Worker, the reopened room, the saved project
      file and the exported PNG hold the exact pixels. The locked layer keeps
      its pixels and settings. No step sends a room write. State: implemented.
      Evidence: the script passes locally in Chromium 159, 3 runs of 3 on
      2026-12-24. The room holds one stroke of each of the 7 retouch tools. The
      request for a connection ticket is not counted as a room write.
- [x] R07g: Restore that room in a new browser profile after a service restart.
      Depends on: R07f. Paths: `scripts/paint-browser-v3-retouch-restore.mjs`.
      Acceptance: a separate browser
      process with an empty profile gets the exact pixels and layers, and can
      paint on. This is local evidence and does not replace a physical device.
      State: implemented. Evidence: the same runs. All earlier browsers close
      before the restart. The new profile joins with an invitation, matches each
      layer, adds one operation and restores the pixels with Undo.
- [x] R07h: Clone Stamp in v3 rooms. Depends on: R07b. Paths:
      `src/paint/collaboration/room-v3-editor-commands.ts`,
      `scripts/paint-browser-v3-retouch-*.mjs`. Acceptance: the Healing Brush
      list above, and choosing a source sends no write. V1 and V2 rooms keep
      refusing it. If it can't be made safe, it stays refused and the reason is
      recorded here. State: implemented.
      Evidence: `paint-browser-v3-retouch-parity.mjs` passes locally for Clone
      Stamp, 3 runs of 3 on 2026-12-23 and once on main `73694708` on 2026-12-24.
      A clear source area stands in for zero
      strength, since Opacity starts at 1%.
- [x] R07i: `document-v3-worker-admission.test.ts` fails on a PC with the
      `apps/paint` packages installed. Depends on: none. Cause: the test built a
      document with the root Yjs and gave the object to the worker, which loads
      its own copy. The worker then saw an unknown map type and answered
      `invalid-layer`. A warm Vitest cache can hide it. Pages runs the unit tests
      without those packages, so main passed. The service is not affected,
      since it always decodes bytes. Acceptance: the test hands over bytes, keeps
      every assertion, and passes with and without the packages.
      State: implemented.
      Evidence: with a clean Vitest cache and the packages installed, the old test
      fails and the new one passes. The new one also passes without the packages.

Open for R07: staging and physical devices, two real accounts on the deployed
service, and a room in production. V3 rooms stay off in production.

## R08 — Quality, performance and release

- Add focused kernel, gesture, UI, runtime and integration regression tests. Include licensed portrait fixtures plus synthetic gradients, lines, checkerboards and transparency. Keep unrelated tests intact.
- Measure interactive stroke latency, dirty-region bounds and memory on an 8 MP photo and long editing session, including a reference mobile device; use existing P20 budgets. Avoid full-document allocation or pixel readback per pointer event.
- Independently assess real before/after examples for edge preservation, texture retention, absence of seams, clipping or halos, and practical manual double-chin/wrinkle/blemish workflows.
- Each R01–R07 slice gets its own scoped implementation PR where safe. Check fresh main and existing ownership, merge ready work under canonical rules, then verify main Checks/AutoHeal, browser matrix and actual production revision.
- Update the feature docs, architecture, guides, all site locale catalogs and applicable parity evidence as each tool actually ships. Do not advertise planned capabilities as released. Record remaining physical-device, shared-mode and production gaps explicitly.

### R08 released editor check (2026-12-24)

The daily production smoke did not touch a retouch tool. Retouch code loads on
demand, so a missing file only shows once a person picks the tool, as happened
before R06a.

- [x] R08a: Every retouch tool on the published editor. Depends on: none.
      Paths: `scripts/paint-browser-production-retouch.mjs`,
      `scripts/paint-browser-production.mjs`. Acceptance: Smudge, Spot Healing,
      Healing Brush, Clone Stamp, Smoothing, Dodge, Burn and Liquify each load
      on the live editor and change the image. The 7 brush tools change nothing
      outside the stroke. Each edit is one exact Undo. No file is missing.
      State: implemented. Evidence: the [live run](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/51565722698)
      passes in Chromium 134, Firefox 135 and WebKit 18.4 on site revision
      `859de8541296c2900ac37080958dd6511983ea31`. Without
      `color-correction-space.js` or the Liquify files, the check fails.

This covers a local project with a mouse. Touch, pen, physical devices,
independent portrait review and shared rooms in production stay open.

## Acceptance sequence

R01 and R03 can proceed independently; R02, R04 and R05 build on bounded sampling and existing raster contracts. R06 and R07 apply to every shipped slice, not a cleanup deferred to the end. R08 closes final acceptance only after every requested tool works in the released editor.

Implementation and production verification remain **open** for all R01–R08 at specification creation.

### R01 implementation checkpoint — 2026-12-14

The TypeScript raster kernel carries a bounded brush footprint, mixes using premultiplied alpha, applies selection coverage to destination writes, and samples by accumulated path length. The first press only samples; zero strength and repeated stationary events are no-ops. Focused tests cover boundary transfer, feather, event density, alpha, masks, clipped reads and final short movement. The kernel is not yet wired into the editor: gesture routing, settings, history, generated runtime parity, browser/mobile verification and shared document acceptance remain open. No user-visible feature is advertised as released.

### R01 local editor acceptance

The compiled editor test in `scripts/paint-browser-smudge.mjs` uses real
pointer input on a two-color raster. A stationary press creates no edit. An
irregular drag carries pigment across the boundary, preserves distant pixels
and creates one undo entry. After Undo, a zero-strength drag retains the redo
entry and Redo restores the exact edited raster. The test passed locally on
the site and offline builds in Chromium 156, with external network access
blocked for the offline build. The CI-pinned Chromium 134 crashed at
navigation in this workspace. This checkpoint leaves soft selections,
translucent layers, device timings and shared-room behavior open for editor
acceptance.

The companion `paint-browser-smudge-selection.mjs` test covers a feathered
selection on a translucent raster. A 50% Smudge stroke moves less pigment
and changes alpha less at the feathered edge than in the interior. The pixel
just outside the mask stays exact, and Undo/Redo restores the sampled RGBA
bytes. This test also passed locally in both compiled Chromium 156 modes.
Reference-device and shared-room acceptance remain open.

### R01 continuation plan

Baseline `32986237` included the local Smudge browser checks and refused
Smudge in shared rooms. These slices extend the R01 and R07 acceptance above.

- [x] R01a — Admit Smudge through the existing v3 raster commands only.
      Keep the legacy room guard. Capture the target generation, revision and
      layer before drawing. Assert one bounded patch per stroke, no patch for a
      no-op, exact peer pixels, author-local Undo/Redo and durable reconnect in
      the authenticated local Worker harness. Keep viewers and locked layers
      barred by the existing admission checks.
- [ ] R01b — Measure an 8 MP Smudge workload at a fixed brush size. Record
      per-move p95, maximum read and dirty area, and memory evidence. Label Cloud
      desktop results as such. Run physical desktop and mobile timing when the
      reference hardware is available. State: partial. The Cloud p95, read and
      dirty areas and memory are recorded. Physical timing is open.
- [x] R03a — Verify Spot Healing tap and short-stroke behavior through the
      local editor. Use a synthetic defect, preserve neighboring pixels and
      check byte-exact history. This slice has no dependency on shared Smudge.

R01a reuses the [v3 gesture writer](paint-shared-raster-gestures.md#smudge).
In the authenticated local Worker browser test, a writer's Smudge stroke
created one operation. An independent editor and the author converged on
the same pixels after the stroke, Undo and Redo. A viewer and a zero-strength
stroke left the room unchanged. A separate editor's interrupted stroke
reopened from Saved shared projects and replayed the identical request once.
The existing target rules still require an ordinary visible unlocked raster
layer. Physical staging and legacy-room write parity remain open.

R01b Cloud baseline uses the generated Smudge kernel on a 4000 × 2000
striped raster in Chromium 156 on Linux, with a 128 px brush. Across 48
strokes and 384 moves, batch p95 was 5.7, 7.0, 1.9 and 1.8 ms. The largest
read was 131 × 131 pixels and the largest dirty region was 19,257 pixels.
Browser-process PSS was 307 MB before the raster, peaked at 334 MB among
the samples and ended at 280 MB after release and garbage collection. These
are point-in-time process samples. The timings measure synchronous kernel
work and exclude pointer dispatch, composition and presentation. Physical
desktop and mobile timing remain open.

#### Smudge trail, 2026-12-25

Smudge stamped the brush every eighth of its size, so the trail showed copies
of what the brush had picked up. A 100 px brush at 30% over a face left 4 pairs
of eyes. The step is now a 32nd of the size, at least 1 px for brushes over
8 px. Each step lays down and loses only its share, so the strength keeps its
meaning.

| Brush | Strength | Ripple before | Ripple now, limit in the test |
| ----- | -------- | ------------- | ----------------------------- |
| 16    | 80%      | 208           | 80                            |
| 40    | 80%      | 1,671         | 240                           |
| 100   | 30%      | 616           | 60                            |
| 100   | 80%      | 1,895         | 240                           |

Ripple is the sum of the level changes along 60 px of the trail over even gray,
in `src/paint/engine/smudge-trail.test.ts`. On the 8 MP workload of R01b, a
24 px move with a 128 px brush takes 3.4 ms at p95, up from 1.4 ms, in
Chromium 134 on Windows 11.

### R02 implementation checkpoint — 2026-12-14

The TypeScript Liquify kernel composes a sparse inverse displacement field for Push, Pucker, Bloat and Reconstruct. Preview rendering samples an immutable original through bounded 64-pixel tiles with a 16-tile cache and premultiplied-alpha interpolation. Full-strength reconstruction can release empty field tiles and restore exact original bytes. Focused tests cover identity, cumulative mapping, falloff, opposite radial modes, selection, edge clipping, reconstruction and alpha. A separate multi-dab session now provides reversible Before/After previews, cancellation and bounded 64-pixel before/after patches for a single future editor transaction. Fully reconstructed or byte-identical results emit no commit patches. The standalone module is registered alongside the kernels. A distance-resampled stroke input adapter now converts pointer positions to per-dab deltas, captures brush settings per stroke, and flushes the final short movement on Apply or comparison. Cancel drops pending input; the original preview remains reversible. Actual editor event routing, tool controls, history transaction integration, portrait quality, performance and production acceptance remain open.

### R05 exposure kernel checkpoint — 2026-12-14

The Dodge/Burn kernel applies signed exposure with a radial feather, selection coverage, and optional shadow, midtone or highlight weighting. It processes clipped patches up to 202 × 202, preserves alpha and transparent bytes, and caps a shared linear RGB gain at the brightest channel's headroom. It reports exact changed bounds and leaves unchanged dabs out of the transaction. Tests cover both exposure directions, hue and highlight protection, soft selection, tonal targeting and no-op behavior. The palette, stroke routing, history and device acceptance remain open.

The smoothing kernel reuses the same brush geometry, with a one-pixel source halo. It reads each dab from one immutable patch copy, weights nearby colors by similarity and source alpha, and applies the masked strength in linear RGB. High-contrast neighbors contribute nothing. Focused tests cover edge isolation, symmetry, translucent and transparent pixels, selection and bounded patches. Portrait quality, editor integration and production acceptance remain open.

### R03 implementation checkpoint — 2026-12-14

The local Spot Healing kernel uses bounded brush context, the existing uniform/texture/harmonic repair solver, seam matching and a spot-specific donor search. A clipped donor ring can still match a sharp boundary, and donor outlier scoring rejects adjacent blemishes. Repair coverage is independent of feather and selection strength; destination alpha and hidden transparent bytes remain unchanged. The shared raster-dab adapter clips source reads and returns actual changed bounds for later stroke routing. Synthetic checks cover smooth and textured skin, sharp boundaries, transparency, selection, clipped edges, clustered blemishes and no-op dabs. The editor tool, short-stroke routing, history, browser performance and portrait acceptance remain open. No public availability claim is added.

R03a covers the local editor with `scripts/paint-browser-spot-healing.mjs`.
A tap removes one defect without a source anchor. A short drag repairs two
nearby defects, including the final position, while preserving the sampled
neighboring high-contrast edge. Each gesture adds one history entry, and
Undo and Redo restore the exact raster at both steps. The browser regression
passed locally in the compiled site and network-blocked offline build in
Chromium 156. Licensed portrait review and Spot Healing performance remain
open.

R03 performance evidence runs 48 real taps in the offline compiled editor
on a synthetic 4000 × 2000 raster. The 24 px brush repaired every defect,
preserved the distant sample and kept exact Undo/Redo on the final tap.
There were 48 reads and 48 writes, each at most 122 × 122 pixels. In the
Linux Cloud run with Chromium 156, pointer handler p95 was 111.1 ms on
press and 4.2 ms on release. Driver tap p95 varied by batch from 41 to
1,400 ms, including browser and automation overhead. Browser-process PSS
was 674 MB after loading and peaked at 1,039 MB in the four post-GC
samples. These measurements do not measure display presentation, isolate
copy-on-write or autosave costs, or establish a reference-device budget.
The existing endurance report now runs the probe on main.

R03 portrait evidence uses the [digest-pinned NASA fixtures](paint-auto-photographic-review.md).
The [offline runner](../scripts/paint-browser-spot-portrait.mjs) reads those
local files, injects a known five-pixel-wide defect and drives the compiled
editor. It exports reference, damaged and repaired crops, records pixel
error, and checks byte-exact Undo/Redo, alpha and pixels outside the brush
neighborhood. Set `PAINT_SPOT_ASSETS` to the pinned originals and
`PAINT_SPOT_OUTPUT` to a result directory. The runner uses Playwright and Sharp
from `PAINT_BROWSER_TOOLS` and an existing compiled Paint build.

On Chromium 156, the 16 px brush reduced blemish mean RGB error from 118.93
to 27.24 on Collins and from 85.05 to 17.11 on Jemison. Around a stronger
shadow on Jemison, the former fallback copied a distinct eye detail after
the local donor search refused a match. The fallback now interpolates from
known neighbors. Visual crop review confirmed that the copied detail was
gone. Mean RGB error around the stress blemish fell from 12.53 with the old
fallback to 5.22. The blemish error for the corrected stress case was 31.95
from an original 87.63. Both easier cases rendered identically before and
after the fallback change. Independent portrait review and physical-device
performance acceptance remain open.

### R04 implementation checkpoint — 2026-12-14

The anchored Healing Brush kernel transfers donor texture and estimates a robust local affine RGB illumination correction from the paired source and target rings. The second fit downweights outliers crossing the ring; degenerate one-dimensional samples remain finite. The raster adapter reads clipped aligned patches from an immutable source snapshot, takes the target ring from the same snapshot so a stroke does not feed its own tone back, retains original alpha and respects soft selection, feather and strength. Synthetic checks cover different gradients, fine texture, isolated outliers, transparent source admission, exact outside pixels and bounded source reads. Anchor UI, gesture integration, history, real portrait review and release remain open; the feature is not yet advertised publicly.

R04 desktop source acceptance keeps Healing Brush active on Alt/Option, as
for Clone Stamp. Previously the temporary tool binding selected Transform
before the click could set a Healing Brush anchor. The compiled browser
regression in `scripts/paint-browser-healing-tone.mjs` checks that the source
marker appears and choosing the source leaves pixels and history untouched.
A 50% dab samples a darker textured donor and reduces a narrow wrinkle
without erasing it or imposing the donor's illumination. The source pixel and
alpha stay exact, and one Undo/Redo round trip restores every pixel. The
compiled site and network-blocked offline build passed locally in Chromium 156. Physical Option-key and portrait acceptance remain open.

### R04 and R05 delivery plan (2026-12-23)

Baseline: main `08947914`. The kernels, stroke routing, palette, Size,
Strength and Feather already ship. Read in the code, the local gaps are:

- **Browser evidence** no compiled-editor check covers Smoothing or the
  Dodge and Burn pixels. One Burn stroke only proves that the page darkens.
- **Tonal range** the kernel takes shadows, midtones or highlights.
  `retouch-session.ts` always passes `all`, and no control picks another.
- **Source** Healing Brush and Clone stamp share one anchor. Each stroke
  starts again at that anchor, so sampling is aligned only within a stroke.
- **Portrait and 8 MP** only Spot Healing has a NASA portrait runner and only
  Spot Healing, Smudge and Liquify have an 8 MP probe.

Each task is one PR with its tests. Shared rooms (R07) stay with their owner.

- [x] R05a: Smoothing acceptance. Depends on: none. Paths:
      `scripts/paint-browser-smoothing*.mjs`, `scripts/paint-browser-check.mjs`,
      `src/paint/engine/retouch-smoothing.ts` for a defect.
      Acceptance: on the site and offline builds fine noise drops, a strong
      edge and a pore-sized dark detail stay, Size, Strength and Feather each
      change the result, a feathered selection scales it, transparent and
      outside pixels stay exact. Zero strength adds no history. One stroke is
      one entry with exact Undo and Redo. State: implemented.
      Evidence: `paint-browser-smoothing.mjs` passes on the site and
      network-blocked offline builds in Chromium 134. The kernel needed no fix.
- [x] R05b: Dodge and Burn acceptance. Depends on: none. Paths:
      `scripts/paint-browser-exposure*.mjs`, the same check list,
      `src/paint/engine/retouch-exposure.ts` for a defect.
      Acceptance: the R05a list for both directions, plus kept hue and alpha
      and a bright pixel that Dodge does not clip in any channel.
      State: implemented. Evidence: `paint-browser-exposure.mjs` passes on the
      site and network-blocked offline builds in Chromium 134. A 100% Dodge
      keeps the hue of a bright pixel within 12%. The kernel needed no fix.
- [x] R05c: Tonal range setting. Depends on: R05b. Paths:
      `advanced-field-schema.ts`, `property-presentation.ts`,
      `retouch-session.ts`, `drawing-retouch.ts`, `PaintToolProperties.tsx`,
      `retouch-copy*.ts`, `public/paint/index.html`, the Paint guides.
      Acceptance: Dodge and Burn show a Range select with All tones, Shadows,
      Midtones and Highlights in nine languages, in the React editor and the
      standalone page. All tones stays the default. A browser check proves
      each range changes its own tones and leaves the others exact.
      The startup bundle limit of 90,100 gzip bytes stays.
      State: implemented. Evidence: `paint-browser-exposure-range.mjs` passes
      on the site and network-blocked offline builds in Chromium 134, with the
      German labels at 390 px. The standalone page holds the select in English
      only and hides it, since that page has no Dodge or Burn button.
- [x] R04a: Own source and aligned sampling. Depends on: none. Paths:
      `state-input.ts`, `drawing-start.ts`, `pointer-clone-indicator.ts`,
      `tool-settings.ts`, `retouch-copy*.ts`, `public/paint/index.html`.
      Acceptance: Healing Brush and Clone stamp each keep their own source.
      An Aligned checkbox for Healing Brush keeps one offset across strokes,
      and the source marker follows that offset between and during strokes.
      Unchecked, the default, each stroke starts at the source as today.
      Choosing a source adds no history. State: implemented.
      Evidence: `paint-browser-healing-aligned.mjs` passes on the site and
      network-blocked offline builds in Chromium 134. It compares the pixels of
      aligned and unaligned strokes and the marker position. Undo, an unchanged
      stroke and a cancelled stroke keep the source on the same layer. Clone
      stamp has no Aligned setting. The standalone page shows the label in
      English only and hides it, since that page has no Healing button.
- [x] R04b: Portrait acceptance. Depends on: none. Paths:
      `scripts/paint-browser-healing-portrait*.mjs`.
      Acceptance: on the digest-pinned NASA portraits a low-strength Healing
      stroke reduces a wrinkle without erasing it, a full-strength stroke
      matches the surrounding tone, and pixels outside the brush and alpha stay
      exact. Smoothing, Dodge and Burn run on the same faces.
      State: implemented. Evidence:
      `paint-browser-healing-portrait.mjs` passes on the Collins and Jemison
      portraits in the network-blocked offline build, Chromium 134. The numbers
      are under "Portrait evidence" below.
- [x] R04c / R05d: 8 MP probes. Depends on: none. Paths:
      `scripts/paint-browser-soak-*.mjs`. Acceptance: Healing Brush,
      Smoothing, Dodge and Burn run real strokes on a 4000 x 2000 raster in
      the offline editor. The probe records handler p95 and memory, and
      asserts a read and write limit of one brush and halo.
      State: implemented. Evidence:
      `paint-browser-soak-retouch-tools.mjs` passes in the offline editor,
      Chromium 134, and runs with the endurance check. The numbers are under
      "Large canvas evidence" below.

### Pen input (2026-12-25)

The [check](../scripts/paint-browser-pen-retouch.mjs) runs on main in the
[picture workflow](../.github/workflows/paint-pictures.yml). It sends pen
events through Chromium's input path over the smile line of the Collins
portrait, with Smudge, Spot healing, Healing, Clone, Smoothing, Dodge, Burn and
the Liquify dialog.

- **Pressure** pen pressure changes the width of Brush, Pencil and Eraser only.
  A retouch stroke at 0.1, at 1 and at a changing pressure gives the same bytes
  as a mouse stroke over the same points.
- **History** each pen stroke is one step, with exact Undo and Redo.
- **Cancel** a stroke the system cancels leaves every byte and adds no step.
- **Source** a pen tap sets the source of Healing and Clone.
- **Not covered** a physical pen, tilt and palm rejection.

### Liquify and Smudge on portraits (2026-12-25)

The [check](../scripts/paint-browser-portrait-reshape.mjs) runs on main in the
[picture workflow](../.github/workflows/paint-pictures.yml). It uses the same
digest-pinned NASA portraits. Liquify pushes the edge of the jaw 10 px inwards
with a 44 px brush at 60%. Smudge pulls the hair 18 px onto the forehead with a
16 px brush.

| Measure                                        | Collins           | Jemison           |
| ---------------------------------------------- | ----------------- | ----------------- |
| Liquify, jaw edge moved in the middle          | 6.2 px            | 5.8 px            |
| Liquify, moved 8 px above and below            | 4.1, 5.1 px       | 5.5, 5.6 px       |
| Liquify, changed and exact pixels              | 1,389 and 259,933 | 1,380 and 207,197 |
| Smudge, forehead darker at 30% and 80%, levels | 31, 96            | 53, 146           |

- **Background** each pixel outside the reach of the brush is byte-exact, and
  so is all alpha. Each action is one step, with exact Undo and Redo.
- **Own look** the jaw line stays smooth and the wall behind it has no smear.
  This was the author's look, not an independent review.
- **Defect found** Smudge printed copies of the hair along its trail. The fix
  is under "Smudge trail" above.

### Portrait review fixes (2026-12-25)

An independent review used the retouch tools on real skin at native size, a
1600 x 2200 crop of the pinned Jemison portrait, and on the same photo at
2482 x 3102. Baseline: main `0447c629`. Jira: WBS-34. Each task is one PR.

- [x] R03b: Spot Healing keeps skin texture. Depends on: none. Paths:
      `src/paint/engine/spot-healing*.ts`,
      `scripts/paint-browser-spot-skin*.mjs`, `.github/workflows/paint-pictures.yml`.
      Cause: real pores differ by more than the donor limit of 100, so the
      donor search refuses each patch and a smooth fill replaces the skin.
      Acceptance: at the 8 places and 13 sizes of the review the fill keeps the
      fine texture of the skin around it, the mark is gone, no eye, lash or hair
      detail is copied, and the present spot checks pass. A check on main fails
      on the old kernel. State: implemented. Evidence: "Skin texture after Spot
      Healing" below.
- [x] R05e: Even end of a Dodge or Burn stroke. Depends on: none. Paths:
      `src/paint/engine/retouch-stroke*.ts`, `retouch-session.ts`.
      Acceptance: the end of a stroke is no stronger than its middle, and a
      short last movement still counts. State: implemented. Cause: a stroke
      closed with a full dab wherever it stopped, on top of the last one. It
      now adds only the share of a step that no dab covers yet. Evidence:
      `retouch-stroke-end.test.ts`. With a 16 px brush the end was up to 32%
      stronger than the middle in EV, and is now within 5%.
- [x] R05f: Gentle first strength for Dodge and Burn. Depends on: none. Paths:
      `src/paint/ui/first-strength.ts`, `PropertyPanel.tsx`. Acceptance: both
      tools start at about 15%, the other tools at 50%, and a value the person
      set stays. State: implemented. The tools still share one Strength. Until
      the person moves it, Dodge and Burn offer 15% and the others 50%. The
      offer sits in the panel, since the startup bundle has no room for it.
      Evidence: `first-strength.test.ts`, `paint-browser-retouch-settings.mjs`.
- [x] R05g: Smoothing evens blotches and keeps pores. Depends on: none. Paths:
      `src/paint/engine/retouch-smoothing*.ts`, `retouch-session.ts`.
      Acceptance: on the 2482 x 3102 portrait broad blotches drop more than the
      fine texture does, edges stay, and a dab stays inside the time measured
      under "Large canvas evidence". State: implemented. Evidence: "Smoothing on
      large photos" below.

#### Skin texture after Spot Healing

A close match still comes from a whole nearby patch. When no patch is close
enough, the brush now lays a smooth fill for tone and adds the fine detail of
nearby skin on top. The donor limit of 100 stays, since it keeps eyes, lashes
and hair out.

- **Donor** the patch whose fine detail is as strong and as even as the skin
  around the spot, from `spot-healing-texture-donor.ts`.
- **Only fine detail** each pixel minus its local mean, scaled to the skin
  around the spot and capped at 2.5 times its strength.
- **Structure stays out** around an eye the detail measures 15 levels or more,
  against 2 to 8 for pores. Over 12 the fill stays smooth, as before.

Fine texture is the mean step of a pixel from its 4 neighbors, in the middle of
the spot, as a share of the same measure in a ring just outside the brush.

| Measure, 7 or 8 places                    | Before      | Now         |
| ----------------------------------------- | ----------- | ----------- |
| Native size, 16 to 120 px, under 35% kept | 31 of 64    | 0 of 64     |
| 2482 x 3102 photo, 12 to 48 px, under 35% | 23 of 35    | 0 of 35     |
| Lowest share of the ring                  | 4%          | 66%         |
| Forehead mark, contrast left, 60 px brush | 14%, flat   | 39%         |
| One dab in Node, 24 px, 60 px and 120 px  | 2, 6, 19 ms | 2, 8, 27 ms |

A 24 px tap on the 8 MP canvas takes 55 to 57 ms at p95 on Windows 11, against the
111 ms recorded on the Cloud PC in December.

The [check](../scripts/paint-browser-spot-skin.mjs) runs on main in the
[picture workflow](../.github/workflows/paint-pictures.yml): 7 places at 16 and
60 px in the compiled editor. The texture must be 50% to 180% of the ring.
Healed skin measured 66% to 156% and a flat fill at most 34%, so 50% parts the
two with room on both sides. With the old kernel the check fails at 7 of 14.
Shared rooms take the pixels of the same kernel.

- **R04 Healing Brush near edges** A dark jawline or a bright background can
  skew the skin tone inside the brush. The fit now ignores a separate band of
  color differences when at least 75% of the sample weight lies on the other
  side and the gap exceeds that side's range by at least one level. The gap
  must span at least 48 levels in one channel. The two synthetic edge cases in
  `healing-edge.test.ts` failed before the change and now preserve the skin
  tone and donor texture. Edges that split the ring evenly still need portrait
  review.
- **R05 Dodge highlights** At full strength, five red levels from 190 to 250
  used to reach 255 in one dab. They now stay distinct. Above half intensity
  in linear light, each extra stop halves the distance to white for the
  brightest channel. The same gain applies to all three channels. Burn stays
  unchanged. The gradient test covers one dab. Repeated strokes can still
  lose fine differences when the editor rounds to eight bits.
- **Known limit** a spot on an edge, such as the outline of a cheek, still
  gets a soft fill across the edge.

#### Smoothing on large photos

The brush averaged 3 x 3 px at each size. On a large photo that took the pores
and left the blotches, the reverse of R05. The size now sets what it smooths.

- **Up to 16 px** the brush works as before, on single pixels.
- **From 48 px** it moves the local mean of the skin toward the mean a quarter
  of the brush away, and takes a quarter of the old 3 x 3 effect. Between the
  two sizes the effect blends.
- **Edges** samples come in opposite pairs, so a soft shadow keeps its shape. A
  difference of 32 levels counts as an edge and stays.

Share left after a zigzag at the first strength of 50%. Pores are single
pixels, and blotches are 5 to 41 px wide.

| Place and brush              | Pores before | Pores now | Blotches before | Blotches now |
| ---------------------------- | ------------ | --------- | --------------- | ------------ |
| 2482 x 3102, cheek, 40 px    | 43%          | 89%       | 96%             | 75%          |
| 2482 x 3102, forehead, 60 px | 39%          | 104%      | 96%             | 57%          |
| Native size, cheek, 80 px    | 69%          | 107%      | 99%             | 65%          |
| Native size, cheek, 40 px    | 67%          | 99%       | 95%             | 45%          |

- **Time** a 64 px stroke on the 8 MP canvas takes 3.4 ms a frame at p95, against
  3 ms before. One dab in Node takes 2.3 ms at 64 px and 18 ms at 200 px, up
  from 0.6 and 4.6 ms. The largest read at 64 px is 106 x 106 px.
- **Check** [the skin check](../scripts/paint-browser-smoothing-skin.mjs) runs on
  main and fails on the old brush.
- **Known limit** at 100% over many passes a brush of 40 px still softens pores,
  and skin next to a hard edge can shift by up to 4 levels.

### Portrait evidence (2026-12-23)

The [runner](../scripts/paint-browser-healing-portrait.mjs) reads the same
digest-pinned NASA portraits as the Spot Healing check. It strokes a natural
smile line with a 12 px brush and the cheek with the tone tools. Crease left is
the share of the original line depth. Every pixel outside the brush and all
alpha stayed exact, and each stroke was one exact Undo and Redo.

| Stroke          | Measure      | Collins | Jemison |
| --------------- | ------------ | ------- | ------- |
| Healing, 20%    | crease left  | 57%     | 40%     |
| Healing, 100%   | crease left  | 15%     | -7%     |
| Smoothing, 100% | texture left | 37%     | 55%     |
| Dodge, 15%      | luma change  | +12     | +9      |
| Burn, 15%       | luma change  | -11     | -9      |

- **Defect fixed** each dab took its tone from pixels the same stroke had
  healed, so a stroke could drift brighter than the skin around it. The tone
  now comes from the snapshot before the stroke. With the same source the
  Jemison line went from -32% to -7%.
- **Strength builds up** dabs overlap, so a 40% stroke removes more than 40% of
  a line. Use about 20% to soften a wrinkle and keep it.
- **Source choice** a source whose edge crosses the background, hair or lashes
  carries that color into the healed spot. Pick clean skin.

### Large canvas evidence (2026-12-23)

Each tool draws 12 strokes of 100 px with a 64 px brush on a 4000 x 2000 layer.
The times are the p95 of 2 runs on a busy desktop PC, so they are not a budget.

| Tool      | Pointer down  | Frame     | Pointer up | Largest read and write |
| --------- | ------------- | --------- | ---------- | ---------------------- |
| Healing   | 95 to 118 ms  | 4 to 6 ms | 6 to 7 ms  | 82 x 82 px             |
| Smoothing | 136 to 144 ms | 3 ms      | 4 ms       | 68 x 68 px, then 106   |
| Dodge     | 56 to 118 ms  | 2 to 3 ms | 3 to 9 ms  | 66 x 66 px             |
| Burn      | 53 to 69 ms   | 2 ms      | 3 to 4 ms  | 66 x 66 px             |

Heap use went from 5.0 MB to 5.7 MB over 48 strokes. Pointer down includes the
layer copy that Undo needs. The check asserts the read and write limit and the
pixels, and it records the times.
Physical devices, independent portrait review and shared rooms stay open.

### R06/R07 implementation checkpoint — 2026-12-14

The editor now routes Smudge, Spot Healing, Healing Brush, Skin Smoothing, Dodge and Burn through bounded local raster sessions on the active layer. Each session uses the original document snapshot for healing, respects the active selection, tracks actual changed pixel bounds and commits one undo/shared-raster transaction per completed stroke. Click-only spot healing works; short pointer paths flush their final dab; zero-change retouch strokes restore the original copy-on-write layer and create no history entry. Liquify remains a separate multi-stroke Apply/Cancel session and is not yet exposed. Palette, keyboard shortcuts, source selection, settings and shared-raster permission integration are the next slice; browser, mobile and production acceptance remain open.

### R08 no-op raster readback optimisation — 2026-12-15

A manually selected zero-strength, negative-strength or non-finite-strength
retouch dab MUST NOT read the active raster or selection mask, allocate a
source patch, write pixels, or record a dirty region. This applies to the
shared bounded adapter for Spot Healing, Smoothing and Dodge/Burn, without
changing the current healing-source or Smudge contracts. Existing finite
positive-strength dabs MUST retain their image and selection behavior.
Tests MUST exercise both active and selected rasters, exact byte identity,
closed sessions and the generated standalone module parity. This is an
adapter efficiency slice, not complete P26 editor or device acceptance.

### R02/R07/R08 Liquify continuation — 2026-12-16 (AEDT)

The [Liquify implementation contract](paint-liquify-dirty-bounds.md) and the
[workspace progress register](https://github.com/workbench-soft/workspace/blob/main/docs/spec-registry/paint.md)
record the following slices. R02, R07 and R08 remain open until their complete
acceptance gates pass.

- R02.1 — Implemented and merged: exact changed bounds and bounded raster/selection
  adapter ([#2351](https://github.com/workbench-soft/workbench-soft.github.io/pull/2351),
  [#2354](https://github.com/workbench-soft/workbench-soft.github.io/pull/2354)).
- R02.2 / R07 — Implemented and merged: guarded detached preview transaction
  ([#2360](https://github.com/workbench-soft/workbench-soft.github.io/pull/2360),
  `51e86359193438c7b6c854f653744f49926f00db`). Focused checks exercise cancel,
  no-op, one commit, stale targets and retry. Paint service and large canvas
  endurance passed; full browser and publication verification remain open.
- R02.3 / R07 — The compiled local editor uses the guarded layer commit
  contract. The browser regression checks exact Undo/Redo and recovery after
  a real Apply. The React inspector also checks a rejected Apply, one exact
  retry, and a layer change during Apply.
- R02.4 / R06 — Implemented for local raster layers: the sidebar opens Liquify
  with pointer, pen, touch and keyboard strokes, the four modes, size, strength,
  soft edge, comparison, zoom, Cancel and Apply in nine languages. Evidence is in
  the [inspector plan](paint-liquify-dirty-bounds.md#r024--r06-user-facing-inspector-plan).
  The Retouch group opens the same preview.
- R02.5 / R07 / R08 — Legacy rooms show the local-project requirement.
  In the negotiated v3 editor, R02.6 publishes one guarded sparse raster
  operation through the existing journal. Browser fixtures verify exact
  Apply, Undo and Redo, viewer and locked-layer denial, stale revision
  rejection and restoration of the local project. Authenticated two-client
  parity, portrait quality, mobile performance and physical acceptance remain
  open.

### R02.3 / R07 local layer binding checkpoint

The local editor adapter `src/paint/editor/liquify-local-session.ts` now opens
an isolated preview using the existing layer copy and guarded history commit
contracts. It settles pending opacity before capture, validates the active
layer, document and selection revisions on input and Apply, and passes the
current selection context to bounded mask sampling. Shared projects and
editable text are rejected; the existing correction availability rules also
reject selections on layers with color corrections. The preview is released
on Cancel or an unchanged result before publication; after a publication
attempt, it is left to document/history ownership or garbage collection to
avoid clearing a canvas that a history snapshot might retain.

State: **partial**. Focused tests cover selected pixels, Before/After, one
commit, no-op/Cancel disposal and stale/shared/locked targets. Five isolated
runtime scenarios passed with mocked editor ports and the actual generated
Liquify modules, including retry of a prepared preview. Browser canvas byte
fidelity, actual history/recovery, lazy runtime loading, port registration,
compiled editor regeneration and the R02.4 controls remain open. Do not expose
this adapter as a shipped tool. Plan: R02.3 in the prior merged continuation
(#2363); next bind the adapter through a lazy editor port and exercise the
actual editor entry point before enabling the palette item.

### R02.3 runtime loading checkpoint

The local adapter now loads the generated Liquify raster session and layer
transaction only when opened. Concurrent loads share one promise; failed
entry fetches can retry with new URLs, and incompatible exports are rejected.
The captured target is revalidated after loading and before allocating the
preview. Shared admission remains disabled before any module request. The
five focused runtime scenarios exercised demand loading, coalescing, retry,
invalid exports and stale admission before allocation. The prior local
binding (#2393) passed main Pages checks, build, deploy and photo smoke
(run 49584954852); the new loader is not yet registered or deployed as a
user-facing tool. R02.3 stays partial until compiled editor parity and actual
history/recovery tests pass. R02.4 and R02.5 remain open.

### R02.4 / R07 canceled gesture checkpoint

A canceled pointer stroke now restores the displacement tiles to their state
at the beginning of that stroke. Finished strokes remain in the detached
preview. The field journal copies an existing tile only on its first changed
entry, records absence for newly allocated tiles, and restores clipped tiles
without a full-raster snapshot. A stationary radial press can be canceled
without a history entry. This supports the existing navigation requirement:
when a second touch starts navigation or pointer capture is lost, the future
editor input binding must discard the active stroke instead of finishing it.
The full session Cancel still restores the original, and Apply keeps finished
strokes. Port registration and actual pointer/touch integration remain open.

### R02.5 / R07 / R08 Canvas history checkpoint

The browser quality harness now exercises the standalone Liquify raster,
transaction and history modules on a 193 × 97 Canvas 2D image with partial
alpha and a selection crossing tile boundaries. It checks exact source and
unselected pixels, discarded strokes, Before/After, one history entry,
Undo/Redo and Cancel. An isolated local Chromium evaluation of the same
assertions and verified module bodies passed. Local HTTP navigation was
blocked by browser policy; the integrated browser harness remains a CI gate.
The test models the editor commit callback and does not replace actual editor
port, recovery, cross-browser, shared-room or portrait acceptance.

### R02.4 preview input checkpoint

The preview input controller projects pointer samples from the displayed image
rectangle into source pixels, rejects presses in letterboxing, clips captured
movement, and batches all coalesced samples through the existing gesture queue.
Pointer-up flushes the terminal sample before finishing. Only the active pointer
can paint; a second touch discards the active stroke and returns navigation
ownership, while a palm touch does not interrupt a pen stroke. Unexpected
capture loss, unavailable input and raster errors discard queued work and
release ownership. The host must forward pointer termination, reset on unmount,
finish before comparison or Apply, and handle the navigation and error results.

Eight focused scenarios passed locally using the exact test bodies under
Node's test runner and the verified generated raster runtime. This includes
byte-exact retention of a completed pen stroke after canceling a second stroke.
The typed controller and tests are implemented; real DOM capture, navigation,
keyboard access, controls, registration and compiled editor parity remain open.
The adapter adds no visual components or token roles; its future consumer must
follow the canonical design contract at the integration revision.

### R02.4 native preview event binding checkpoint

The dedicated preview canvas can bind the typed input controller through
`src/paint/ui/liquify-preview-dom.ts`. The host supplies its painted geometry,
brush settings, session, `touch-action: none` and navigation callback. The
binding captures the active pointer, consumes claimed pointer movement and
termination at document scope, hands current touch coordinates to navigation,
and cancels on capture loss, blur or document hiding. Disposal removes all
listeners, cancels queued work and clears touch ownership. The host must
finish the gesture before comparison or Apply and dispose before removing
the preview. No raster copy or new UI chrome is introduced by this binding.

The browser harness exercises real Chromium mouse capture, movement outside
the canvas, pointer release, unexpected capture loss, two-touch handoff and
disposal. Local Chromium checks used the transpiled adapter; the pinned
esbuild harness remains a main CI gate. The navigation callback is a host
contract, not implemented zoom/pan UI. Editor port registration, controls,
keyboard access, actual viewport navigation, compiled editor parity and full
editor recovery remain open. The tool is not yet user-facing.

### R02.4 mounted preview and navigation checkpoint

The detached Liquify raster can now be mounted into a dedicated clipped
viewport through `mountLiquifyPreview`. The adapter uses the actual preview
canvas, not a second backing raster. It reuses Paint's viewport geometry for
fit, constrained zoom and pan, preserves the image center on manual-zoom
resize, and rebases touch navigation when finger membership changes. A touch
in the viewport outside the painted rectangle can join a pinch without
painting. Resize cancels active input; disposal disconnects the observer and
listeners, detaches the canvas and restores its previous inline style without
clearing pixels that the document or history may own. The host owns viewport
layout, accessible naming, controls and session lifetime.

Three geometry regression tests and a real local Chromium mounted-canvas
scenario passed: a completed stroke survives cancellation of a second stroke
on pinch, zoom changes without changing backing dimensions, portrait fit
preserves preview bytes, and disposal preserves the raster. The browser
harness now covers this flow with the canonical pinned build in main CI.
Local execution used the transpiled adapter and verified generated raster
modules. Keyboard controls, accessible UI, editor port registration, compiled
editor parity, actual editor history/recovery and physical acceptance remain
open. No public availability claim or new design token is introduced.

### R02.4 mounted session controls checkpoint

The mounted preview now owns brush settings, comparison and transaction
lifetime through `mountLiquifySession`. Defaults are Push, 64 image pixels,
50% strength and 75% feather. Settings are validated against the kernel's
bounds and support all four modes. Changing settings, comparison or Apply
finishes pending strokes and resets pointer ownership; Before prevents
painting. Apply disables duplicate publication and Cancel until it settles.
A prepared commit failure retains the preview for retry without enabling
more edits. A stroke or comparison error disables further editing and Apply
until the session is canceled, avoiding publication of an inconsistent raster.
Unmount detaches the canvas; an in-flight publication retains ownership until
it settles, and a failed prepared transaction is then canceled. A completed
or unchanged commit detaches without clearing document-owned pixels.

Six focused lifecycle test bodies and the real local Chromium session
scenario passed. Native test controls exercised keyboard activation of
Before/After and Apply, exact comparison pixels, a failed commit and retry,
mode switching and Cancel. The browser harness uses the pinned build and
actual raster/transaction kernels; the fixture models document publication.
Local tests used the available compiler and verified generated raster modules.
The production inspector, localized controls, keyboard brush positioning,
port registration, compiled editor parity and editor recovery remain open.
The test controls are not shipped UI and no new visual token is introduced.

### R02 / R08 8 MP Liquify endurance

The large-canvas browser check now runs the released Liquify raster adapter
against native Canvas 2D on a 4000 × 2000 synthetic raster with a soft
selection. It runs 48 Push strokes in four batches with a 128-pixel brush.
Source and mask reads must fit within 64 × 64 tiles. Preview patches and
their ImageData allocations must fit within the brush footprint. The check
compares RGBA samples inside and outside the selection and verifies exact
restoration of the selected sample on Cancel.

The disconnected build passed locally on Linux with Chromium 156. It recorded
384 stroke moves, a largest preview write of 16,512 pixels and batch p95
synchronous move times of 18.3–20.6 ms. Post-GC browser-process PSS was
409 MiB with the fixture open, peaked at 427 MiB between batches and fell to
319 MiB after disposal. The timings exclude input delivery and display
compositing. The process samples include the browser and fixture canvases.
Reference mobile device measurements, licensed portrait quality and full
retouch acceptance remain open.
