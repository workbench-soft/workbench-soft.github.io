# Paint P25: ordered, non-destructive layer color adjustments

Status: implementation and acceptance in progress. This feature extends the mandatory
[Paint delivery specification](../docs/paint-delivery-spec.md), especially P25.6–P25.10.

## One-pager

Professional is the default photo style. Choose Natural, Vivid, Cinematic or Premium HDR and adjust strength from 0 to 200%. Color correction opens at the top of the properties sidebar. A fresh draft
shows the original and automatic result side by side. Apply saves the
editable settings. Reopening a saved adjustment keeps its values.

## User contract

- A raster layer MAY hold an ordered stack of up to eight editable color corrections.
  Each record MUST have a stable identity, enabled state, validated professional recipe
  and optional cropped feathered alpha mask. The raster itself MUST NOT be baked.
- Existing single layer corrections (record versions 1 and 2) MUST remain fully
  readable and editable; project version 1 without adjustments MUST still load.
  Project version 2 MAY contain a layer correction version 3 stack.
- The renderer MUST execute enabled records in stable order, clipping each record
  to its own mask and preserving source alpha and fully transparent pixels.
  Disabled records MUST remain editable but have no visible effect.
- The editor MUST support adding/duplicating, selecting, reordering,
  re-editing and removing records with a complete undo/redo transaction per Apply,
  and retain them in project saves, local recovery and export.
  The correction dialog MUST preview the active draft without an Enable correction
  checkbox. Existing disabled records MUST retain their saved state until Apply;
  Before, strength zero, Remove and Cancel MUST remain available for comparison
  or returning to the original. Apply MUST enable the edited record.
- New record previews MUST include every preceding enabled record, while Before/After
  MUST compare the currently edited record alone without hiding existing corrections.
- A new selection MUST NOT silently overwrite an existing correction. Shared room
  edits MUST stay gated until an authorized convergent shared schema is ready.
  Full visible-composition adjustment and profile-dependent output remain separate
  mandatory P25 acceptance items, not promised by this stack.

## Safety, performance and verification

- Validate record count, unique stable IDs, finite recipe values and masks against
  document geometry before decoding untrusted projects. Do not load correction code
  for documents without enabled corrections. Limit preview sources to 512x512 and
  full-resolution work to 65,536 pixels per tile.
- Preserve original layer canvases in Undo/Redo, portable projects and recovery.
  Reject stale targets before commit. Reset/Cancel cannot mutate the original.
- Tests MUST include stack migration, order, invalid records, alpha/soft masks,
  disabled behavior, export, Undo/Redo, save/reopen and accessibility of each
  new user interaction; verify real browser behavior and deployed main after merge.
- The implementation MUST keep changed TypeScript files under 100 physical lines,
  add all interface strings in nine languages, and keep generated bundles in sync.

## Editor wiring checkpoint (2026-12-06)

The editor SHOULD expose each stored record through a keyboard-labeled choice.
It MUST use a new bounded preview containing preceding enabled records and
MUST prohibit silently discarding an unsaved draft while switching records.
Add, duplicate, remove and reordering MUST be separate Undo transactions;
non-neutral recipes MUST remain removable without raster baking. The active
selection MUST stay blocked for already corrected layers until explicit
mask-target behavior is specified. Browser evidence MUST include disabled,
masked, undo/redo and save/reopen cases before marking this work verified.

## 2026-12-08 — Direct correction and visible Auto feedback

- The dialog MUST always preview an active correction; opening or canceling MUST
  NOT change a saved record. Previously disabled records can be enabled by Apply
  or removed or switched without first applying an unchanged draft.
- Auto MUST be prominent, show its reasons and exact changed values (including
  zero changes), and return the preview to After after a completed analysis.
  Explicit Auto at strength zero MUST restore strength to 100 and report that
  change; nonzero strengths and locked controls MUST remain unchanged. A
  confidence-aware no-op for balanced or insufficient images MUST stay valid.
- Browser regressions MUST check Auto from Before, visible change feedback,
  absence of the redundant checkbox, and exact Before/After pixels; preserve
  the engine's disabled-record compatibility and worker cancellation coverage.

## 2026-12-09 — Auto backlit shadow recovery

- Auto MUST recover underexposed shadows in a clearly backlit scene when the
  positive global exposure proposal is limited to zero by highlight headroom.
  It MUST use the existing bounded shadow control and preserve the low-key,
  insufficient-data, highlight-detail and lock safeguards.
- The browser regression MUST apply the actual Auto proposal without manual
  changes, compare the preview against the resulting canvas, and verify
  Undo/Redo. A synthetic backlit regression MUST measure lifted shadows and
  byte-exact bright detail without changing the source or alpha.

## 2026-12-09 — Effective Auto white balance

- Auto MUST derive temperature and tint from coherent near-neutral channel
  ratios and the existing renderer's linear-light gain units, not absolute
  channel differences alone. Keep the 75% cast-agreement gate, alpha/selection
  weighting, editable recipe, locks, manual pipeline and deterministic sample
  budget. Limit the automatic proposal to temperature ±45 and tint ±40.
- Stronger color gains MUST be limited by sampled per-channel unclipped
  highlights and the proposed automatic tonal changes; a peak in a channel
  being reduced MUST NOT suppress safe gain in another channel. This is a
  sampled safeguard, not a clipping guarantee for unsampled or manually
  adjusted pixels.
- The four existing warm, cool, green and magenta reference gradients MUST
  reduce relative chroma by at least 20% through the actual renderer, with
  no new clipping. Add rare-highlight and mask regressions; retain mixed-light,
  neutral, skin-like patch, lock, repeatability and worker-admission tests.

## 2026-12-09 — Preserve bright color detail during Auto

P25.4, P25.7 and P25.10 require the Auto vibrance proposal to preserve sampled
unclipped highlight channels. Check the same alpha- and selection-weighted
sample used by Auto analysis against the manual renderer, including any locked
settings. Suppress the automatic vibrance increment if it would newly clip an
admitted channel. Explicit manual vibrance and the existing Auto range remain
available. Keep the check bounded by the existing sample count.

## 2026-12-09 — Recover an acknowledged shared correction after response loss

- An authenticated browser regression MUST drop the reply after the V3 Worker
  accepts a correction, close the initiating page, and reopen its saved project.
  The author MUST retry the same command and retain author-local Undo and Redo.
  The service MUST retain a single revision for the correction. Both contexts
  MUST converge on the editable adjustment and rendered pixels after recovery,
  Undo and Redo.

## 2026-12-09: Preserve photographic tonal intent (W07)

- Auto MUST retain a deliberate high-key look when the whole tonal range is
  lifted and diffuse highlights have usable headroom. It MUST still recover
  tones in a strongly backlit foreground and protect highlight detail.
- A dark scene MUST receive at most +0.3 EV from the low-key recovery path.
  The path MUST require spread in upper tones and clear highlight headroom.
- Auto MUST avoid lifting the black floor in a scene whose shadow percentile
  is already at zero. With no global exposure headroom it MUST reserve shadow
  recovery for scenes with meaningful separation between subject and highlights.
- Automatic vibrance MUST avoid introducing either black or white clipping in
  the admitted sample. Manual controls and locks MUST keep their prior behavior.
- A real-image review MUST retain source attribution, image pairs, renderer
  equivalence and pixel metrics. See [W07 review](../docs/paint-auto-photographic-review.md).

## 2026-12-09: Retain tagged PNGs and export exact sRGB (W08)

- Opening a validated ICC-tagged PNG or adding one as a layer MUST preserve
  its original file bytes in portable saves and recovery while the source
  canvas is unchanged. Padded and downscaled layers MUST preserve their
  project transform and its separate original raster where the existing
  layer memory budget permits it. Non-destructive corrections MUST preserve
  the source. Bake MUST write the edited raster and retain the original in Undo.
- Transparent PNG export MUST write the prepared canvas's straight RGBA bytes
  in sRGB. PNG encoding MUST read bounded row strips and avoid a startup asset
  request. Browsers without the streaming encoder MAY use their native encoder.
- Browser checks MUST compare ICC conversion with an independent reference and
  compare all pixels through preview, Apply, Undo/Redo, recovery, saved-project
  reopen and PNG export. See the [manual reference](../docs/paint-color-correction-reference.md#manual-tagged-profile-roundtrip).

## Retained ICC JPEG and WebP sources

- Paint MUST retain still ICC JPEG and WebP source bytes in the private
  ancillary chunk of the existing project PNG. The PNG's regular image data
  MUST carry sRGB working pixels and remain readable by prior Paint versions.
- The carrier including its source chunk MUST obey the 64 MiB raster cap.
  Paint MUST keep the decoded working raster if it cannot create a carrier.
  Flat export MUST omit the private source chunk.
- Browser coverage MUST compare tagged source conversion and alpha with an
  independent reference, enforce exact source bytes and corrected pixels
  across save and recovery, and exercise ordinary PNG reading with an invalid
  private source payload.
- Restore an authored PNG carrier through bounded sRGB scanlines with IDAT
  checksum and decoded row validation to avoid a second alpha conversion.
  A missing archive decoder or unfamiliar PNG layout MUST use the native
  decode path. An unsupported input profile MUST use the decoded sRGB
  fallback and preserve the original source where supported.

## 2026-12-10: Verify Auto against professional reference edits (W07)

- The low-key recovery path MUST measure separation between the upper
  luminance percentiles. An image whose usable diffuse highlights are all
  below an absolute white threshold MUST still qualify when it meets the
  existing midtone spread and sampled channel headroom guards.
- The +0.3 EV cap and the original black point MUST remain intact. Professionally
  edited reference cases MUST compare global tone and color independently of
  local sharpening, retouching, simulated bracket blends, and creative glow.

## 2026-12-10: Respect locked settings in Auto color headroom

- A white-balance proposal MUST NOT newly clip an admitted, originally
  unclipped RGB channel relative to the same basic recipe with locked manual
  settings and automatic tonal settings but without the new color proposal.
  Use the existing renderer and deterministic sample. When a nonzero locked
  setting is present, try the bounded proposal, then half and quarter of its
  displayed integer deltas, and otherwise omit the unsafe color adjustment.
- Keep locked values, confidence rules, mask/alpha admission, and ordinary
  unlocked Auto proposals intact. This full-strength basic-pipeline safeguard
  does not guarantee clipping-free output from unsampled pixels or advanced
  manual edits. Keep the existing Auto vibrance boundary rule equivalent.

- Browser acceptance for locked Auto headroom MUST run the real Worker and
  its unavailable-worker CPU fallback on the same warm gradient with an
  unclipped blue highlight at locked +0.5 EV. Both paths MUST retain the
  lock and the exposure, avoid newly clipping the blue channel, preserve
  the canvas until Apply, and produce identical preview/applied pixels and
  saved editable recipes, with exact Undo/Redo.

## 2026-12-10: Positive Auto exposure with locked manual adjustments

- When any nonzero basic setting is locked, a positive unlocked Auto exposure
  MUST preserve sampled unclipped RGB detail relative to the same effective
  locked and proposed tonal recipe with exposure zero. Try the original gain,
  then half and quarter rounded down to the displayed 0.1 EV step; otherwise
  omit the gain. Report reduced or omitted exposure as headroom-limited; the
  exposure reason MUST only accompany a nonzero unlocked proposal.
- Keep all locked values, original unlocked calibration, mask/alpha admission,
  the bounded sample and editable manual pipeline. The guard does not undo
  clipping already caused by manual settings or promise all-pixel/advanced
  protection. Verify a rare highlight at locked contrast +50, safe smaller
  gain, zero-gain rationale, and excluded/transparent highlight behavior.

- Verify the reduced and zero positive-exposure proposals in the compiled
  browser editor with locked contrast +50 and grayscale highlight values
  220 and 224, respectively. Both the actual Worker and unavailable-worker
  CPU path must retain the lock and exact editable contrast, render channels
  252 and 249, show the headroom reason with an exposure reason only for
  a nonzero gain, and agree on applied, history and saved recipe results.

- Preview readiness MUST cover the currently requested canvas paint, not
  merely worker completion. Keep the animation-frame paint and declare
  `aria-busy=false` for a successful view only once its current source,
  Before/After buffers and split have actually been drawn. A current paint
  failure must surface an error. A zero-exposure Auto result can still
  change shadows; the browser regression must check the ready shadow
  sample and exact full-frame Apply parity even when the highlight matches
  the previous preview.

## Changes

### 2026-12-14 Compare an automatic correction on opening

- **Why** Flat photos needed a stronger correction and a second click to see it.
- **Open** Show loading, then run cancellable Auto on a fresh target. Show the
  result at 50%, or show the existing error and allow a retry. Keep edits and duplicates intact.
- **Adjust** Measure tone spread and color intensity in the selected pixels.
  Increase muted colors and temper excessive saturation. Check proposed settings
  against sampled channel boundaries. Respect locks and manual edits.
- **Verify** Cover the panel, rendered scenes and worker validation. Update
  the panel guide, feature list and changelog with the implementation.

### 2026-12-14 Adaptive photo styles

- **Why** A single global adjustment can leave a hazy view flat or amplify noise in shadows.
- **Flow** Open a fresh target for Professional. Pick a style to rerun analysis on the source.
  Watch the progress indicator and compare the halves. Adjust strength, cancel or apply.
- **Analysis** Compare bounded candidates using measured exposure, color and detail.
  Use scene cues for portraits, landscapes, food and night. Protect warm skin tones.
- **Render** Combine local tone compression, contrast, haze reduction, curves, selective
  color, noise reduction and edge sharpening. Keep masks, locks and manual tools.
  Premium HDR maps tones from one image within the existing sRGB output.
- **Check** Test tile seams, recipe round trips, preview and export. Update the panel
  guide and feature list. Keep prior projects readable.

### 2026-12-14 Backlit daylight and direct comparison

- Drag the labeled split across the actual photo with mouse, touch or keyboard.
  Keep Before and After shortcuts and an accessible centered starting point.
- Distinguish shadowed subjects under a bright sky from low-key images.
  Compare coordinated changes to unlocked light and color controls. Preserve
  black depth, neutral objects and bright detail. Keep individual edits visible.
- Verify against a shaded foreground, a night scene and a portrait. Check
  pointer positions in a letterboxed preview and saved image parity.
