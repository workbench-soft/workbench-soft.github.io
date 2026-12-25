# Paint P25 correction panel

This React panel implements the draft-side controls for P25.1–P25.5. Its editor
session contract accepts a target name, a bounded original layer preview, a
versioned initial recipe and apply/cancel callbacks. The editor must own full
resolution rendering, authorization, revision checks and durable persistence
before the panel is mounted in the editor. The [local integration](paint-color-correction-local.md)
provides the editor port, lazy sidebar entry and project/history contract.

The panel uses the same validated recipes and deterministic renderer as the
engine. Manual numeric inputs, native keyboard-operable sliders, lock controls
and resets cover light, color and strength. Curves expose numeric control points
and a graph; levels, eight HSL bands and four grading zones expose numeric
equivalents. Auto uses the actual captured original preview, changes ordinary
settings, preserves locked basic values and advanced manual adjustments, and
shows exact signed before/after differences independently of later manual
changes. Color correction sits first in the properties sidebar. Opening an
uncorrected target starts Auto with the original on the left and the editable
result on the right. Saved settings and duplicates keep their values.
Drag the divider on the photo with a mouse or touch. It starts at 50%.
Use the arrow keys for fine adjustment, double-click the image to center it,
or press the Before and After labels at the top to see either view in full.
The labels and line stay outside the image pixels and exports.

For a bright sky over a shaded foreground, Auto considers the brightest tenth
along with the median. It evaluates exposure, midtone lift and contrast together
with shadow and highlight recovery, compensating at the black and white points.
A neutral sample can guide small temperature and tint adjustments.

Professional compares three intensities on the captured preview. It weighs
brightness, contrast, color, edges and newly clipped channels. Color distribution,
texture and the position of warm tones suggest a scene. This estimate can
mistake objects for skin or dark rooms for night. Simple graphics can keep
only the basic adjustments. Pick Natural for a lighter touch, Vivid for richer
colors or Cinematic for cool shadows and warm highlights. Premium HDR compresses
tones in a single image for sRGB output. It cannot recover missing detail.

Changing style recalculates unlocked basic values from the source. Basic
adjustments turns off the local filter. Strength ranges from 0% (original)
through 100% (suggestion) to 200% (double the linear light difference).
Use the clipping indicators at high strength. Saved recipes retain the selected
filter and its intensity. Each active filter reads three extra pixels around
tiles for detail, smoothing and local contrast. Masks and transparency weight
those samples.

Canceling the opening analysis keeps the original preview for manual edits. A discarded eyedropper sample stays discarded when the panel opens again. Longer summaries collapse to keep the photo visible.
Running Auto again shows the full result. Choose After to compare the whole preview with the exported PNG. Explicit Auto at strength
zero restores 100% strength and reports that change; nonzero strength is preserved.
Auto can recover dark foreground shadows when a bright background prevents
positive global exposure; it uses the existing bounded shadow control and
preserves highlight detail and deliberate low-key scenes. Auto balance uses
relative near-neutral gains with sampled per-channel highlight protection,
while still respecting the confidence gate and explicit locks. Nonzero locked
basic settings participate in a sampled renderer check before Auto accepts
additional temperature or tint; unsafe increments are reduced or omitted.
Positive Auto exposure likewise checks effective locked and automatic tonal
settings against the same basic recipe without that exposure increment.
The draft is always active without an Enable correction checkbox. Previously
disabled records are previewed enabled but remain unchanged until Apply;
Before, strength zero, Remove and Cancel remain available. Auto analysis runs in a disposable worker, with explicit cancel and
progress feedback; manual edits, locks, reset and close invalidate pending
results. The same bounded CPU analysis runs only as a queued fallback when
worker loading, execution or the five-second watchdog fails. The fallback
samples approximately 16,384 pixels from the captured preview and cannot be
interrupted once its synchronous calculation has begun. Split comparison uses the actual renderer in a local worker with a 512 × 512
preview pixel budget. The source is copied once to the worker; only changed
or missing comparison frames are requested, with one active and one latest
waiting job. Completed arrays transfer ownership, two frame slots retain the
last valid pixels, and the UI labels pending or failed renders. Moving the
split uses the existing frames without rerunning pixel correction. While the
worker calculates a new recipe, a mismatched cached frame MUST NOT be shown as
its result: use the original pixels with the existing busy indication until a
matching frame arrives. Failure likewise MUST NOT reuse stale corrected pixels. Worker
failure falls back to the same bounded CPU rendering; closing the session
releases the worker and pending requests.

All panel labels and status messages have nine language variants. The modal
uses the existing Radix dialog focus model. Apply accepts a validated recipe,
is guarded against duplicate submission, and reports failure without replacing
the underlying source in the panel. Cancel never invokes apply. Static markup
and model tests cover labels, native controls, localization, input admission,
lock preservation and pixel equivalence. Per-interaction real browser and
accessibility checks remain required after the editor port is connected.

The [analysis panel](paint-color-correction-scopes.md) provides worker scopes
and white-balance picking. The panel also corrects a selection
and the [whole composition](paint-composition-correction.md#interactive-whole-composition-target).
Open: version 3 rooms in production, physical devices and an independent review
of real pictures.

## P25.6 ordered corrections

The panel now provides a labeled record selector and direct Add, Duplicate,
Move up/down and Remove actions. Controls preserve a pending manual draft;
switching to another record is disabled until changes are committed or
canceled. Every operation re-renders the original layer non-destructively and
adds one undoable history step. Earlier enabled records affect the selected
record's source preview; the full-size renderer applies the entire ordered
stack. The implementation remains local-only, with shared editing gated.

During asynchronous record switching, the previous dialog MUST block all
edits, display a localized progress state and prevent accidental Escape
closure until the replacement preview is ready. A failed switch MUST show
an alert in the existing dialog without discarding the draft. Browser tests
MUST wait for the new record identity, not merely an old open select control.

## Auto worker reply admission

The Auto runner validates every proposal against the captured draft before
publishing it. The reply must contain a valid version-two recipe, recognized
unique rationale codes and unchanged strength, advanced controls and locked
basic values. Unlocked basic values must also satisfy the narrower shared
Auto-only bounds and step contract; manual-only controls must remain neutral.
Exposure, shadow, white-balance and vibrance reasons must agree with the
unlocked proposal. Highlight-headroom may also describe an exposure limit,
not only a changed highlight slider. The visible signed change summary is recomputed from admitted
settings rather than trusting worker-provided differences. Malformed replies
retire the worker and use the existing bounded CPU fallback; queued events
from retired workers cannot interrupt that fallback. Cancellation suppresses
both paths. Direct regression tests cover these boundaries. This hardens
P04.3/P25.5/P25.8; professional reference-image and device acceptance are
still separate.

## Preview and scope worker response admission

The shared runner checks the active request identity before accepting a reply.
Preview frames must match the requested sides, typed pixel buffers and exact
captured size. Invalid current replies retire the worker and retry the bounded
CPU calculation. Old request IDs and queued callbacks from retired workers
cannot replace a newer preview; disposal cancels the fallback as well.

### Latest-only CPU fallback

If the Worker cannot start or an active request fails, the scheduled CPU
callback picks the newest requested view immediately before rendering. A
superseded view costs no synchronous pixel calculation. The final view still
uses the same renderer and reports success or failure; disposal cancels
pending work. The regression counts renderer calls in a burst of 20 requests.

### Locked Auto headroom browser regression

The compiled editor suite runs the same warm gradient and rare blue highlight
with a locked +0.5 EV through the real Auto worker and the unavailable-worker
fallback. It requires a visible nonzero bounded temperature change, no new
highlight clipping, unchanged exposure/lock, an unchanged source before Apply,
exact preview and committed canvas pixels, exact Undo/Redo and matching saved
editable recipes. See `scripts/paint-browser-correction-auto-locked.mjs`.
Both independent paths passed in the compiled React and offline editor at
revision `0be17e7340752d14e0e39924611c5f1648176713` ([job 149039199557](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48514002455/job/149039199557),
09:24:45 and 09:26:27 UTC). The full workflow was canceled after the offline
Auto test, and the standalone and compiled selection-resize tests failed.
This is scoped Auto evidence, not a successful overall browser gate.

The shared Paint browser workflow collects each mode's test outcome separately,
so a standalone assertion failure cannot hide compiled React or offline test
results. Its final required step checks that all three original modes passed;
a failed, skipped or missing mode cannot be reported as a successful job.
Dependency and build failures remain fatal. Cancellation remains cancellation.

The locked-contrast browser regression uses the same bounded preview size and
real Worker/fallback paths with grayscale ramps. Contrast +50 is retained.
For a rare 220 highlight, Auto reduces exposure to +0.1 EV and preserves
channel 252; for 224, exposure stays zero and preserves channel 249. Both
cases must show the headroom rationale, show an exposure rationale only
for a nonzero proposal, and match committed pixels, history and saved
recipes. Unit regressions for this implementation and the complete 3092-test
suite passed in [Pages checks on ff760fe7](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48515988064/job/149046319595),
with successful build and deployment. The new browser scenarios still require
execution evidence.

Preview readiness includes canvas painting, not just a received worker
frame. A ready preview must correspond to the actual painted source, Before
and After buffers and split. Paint runs in the layout phase of the React
commit so the ready state does not wait for an additional animation frame.
The canvas stays busy until the current pixels are written. A paint failure for the
current frame reports an error instead of an endless busy state. The locked
contrast zero-exposure browser case also checks the changed shadow sample
before comparing the entire preview with Apply. The prior failure on job
149055103930 preserved the 249 highlight but differed in 5696 pixels;
the stale shadow sample was 18 instead of the applied 35.

## 8 MP interactive preview benchmark

The preview follows the slider at 41 to 60 frames per second on a laptop with a
graphics card. The slowest p95 from input to canvas write is 54.2 ms. P25.8 asks
for at least 30 frames per second and at most 100 ms.

The servers of GitHub have no graphics card and reach 22.6 to 24 frames per
second. The check there asks for 75% of the slider's own rate, at most 30. A
phone is not measured.

### What was wrong

- **Skipped frames** the worker needs about 15 ms for one 512×256 preview, and
  a 60 Hz slider sends a new value each 16.7 ms. A finished frame was thrown
  away when a newer value was waiting, so slow frames produced no picture.
- **Flashes** each input put the uncorrected picture back until its own frame
  was ready.
- **Now** each finished frame is painted, and it stays until the next one. The
  canvas keeps `aria-busy` until the frame of the current recipe is painted.
  Auto and Reset still start from the uncorrected picture.

### Measurements

Synthetic 4000×2000 project, 3 runs per target, on 2026-12-25. Machine: Windows
11 laptop, Intel Core Ultra 9 275HX, other work running at the same time.
Browser: Chromium 134.0.6998.35. Each run has 24 separate changes and 136
changes on successive frames. Cells list the 3 runs in order.

| Full Chromium with a graphics card | Before              | After               |
| ---------------------------------- | ------------------- | ------------------- |
| Layer, painted per second          | 33.33, 8.68, 53.78  | 47.62, 52.49, 50.42 |
| Selection, painted per second      | 48.58, 53.65, 55.76 | 59.64, 60.07, 56.64 |
| Composition, painted per second    | 40.26, 19.65, 35.28 | 59.20, 41.14, 59.54 |
| Layer, moving p95 in ms            | 16.6, 19.0, 16.2    | 54.2, 29.4, 51.6    |
| Selection, moving p95 in ms        | 14.8, 15.0, 11.7    | 13.7, 13.7, 31.3    |
| Composition, moving p95 in ms      | 16.4, 16.5, 16.7    | 20.1, 35.2, 27.8    |
| Uncorrected flashes in 9 runs      | 800                 | 0                   |

The moving p95 went up because the slow frames now count. Before, they were
thrown away.

The headless shell has no graphics card and draws on the processor. There the
page itself reaches 25.55 to 30.83 inputs per second, and the preview painted
136 of 136 inputs in all 9 runs. So the drawing speed of that browser is the
limit there. The older Linux runs measured 19.20, 8.68 and 15.89 in the same
kind of browser. The run at 8.68 also lost 20 of 34 frames to the defect above.

### Run it

Run `pnpm paint:build` first. `PAINT_BROWSER_TOOLS` holds Playwright 1.51.1.
`PAINT_PREVIEW_GPU=1` picks full Chromium, and `PAINT_PREVIEW_RUNS` sets the
runs.

```sh
PAINT_BROWSER_TOOLS=/path/to/browser-tools PAINT_BROWSER_DIST=1 PAINT_BROWSER_ROOT=dist-paint \
  node scripts/paint-browser-correction-preview-benchmark.mjs
```

The `correction-latency` job runs it on main. It fails on a p95 over 100 ms, on
an uncorrected flash, or on fewer than 30 painted frames per second. On a slower
browser the floor is 3 of 4 inputs. The timing ends at the Canvas write and
excludes the display. Phones and signed reference devices remain open.

## Full-resolution sRGB encoding

Preview and full-size rendering share a 4,097-byte lookup for final sRGB encoding.
When both ends of a linear-light interval round to the same byte, encoding uses
that byte. Intervals that cross a rounding boundary use the original transfer
function. The regression compares exact bytes across the interval, all byte
boundaries, the transfer-function junction and out-of-range inputs.

On Linux 6.18.64 with Node 24.24.0, five alternating measured runs used a
deterministic 8 MP mixed-alpha raster, a non-neutral basic recipe at 80% strength
and reused output buffers. Median renderer time fell from 2,657 to 2,075 ms with
no mask and from 2,073 to 1,625 ms with a varying 8-bit mask. All 32 million
RGBA bytes matched the baseline in every run. These timings cover the renderer
only. Reference-device frame rate and end-to-end latency remain open.
