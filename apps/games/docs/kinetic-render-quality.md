# Kinetic 3D graphics quality

The existing **More view controls** menu (⋯) includes a **3D graphics quality** section. It works with mouse, touch, keyboard and screen readers. Choose a mode while editing or running; you do not need to restart. The selection is local to this browser, not synchronized with other players or saved in the workshop blueprint.

- **Auto (recommended):** selects a safe tier from the device's reported CPU and memory capacity; defaults to Medium when the browser does not report both. Low is used for resource-constrained devices.
- **Low:** less GPU work and battery demand; up to 750,000 render pixels, 1× DPR and simplified body curves. The grid remains visible with 128 divisions.
- **Medium:** balanced quality; up to 1.6 million pixels, 1.25× DPR and 256 grid divisions.
- **High:** the original 1.5× DPR / 4 million-pixel budget, original body geometry and 512 grid divisions.

Mode changes have a short, readable status message. When browser storage is denied, the selected mode still works for the session and the message says it was not saved. Unknown or corrupt settings resolve safely to Auto.

Quality changes affect only WebGL presentation. They do not change physics, hit-testing, game speed, multiplayer state, blueprint files, objective indicators, links, important mechanical details or the upright hamster. The accessible 2D view remains available. If WebGL fails, Kinetic falls back to the compatible 2D orbit view; selecting High cannot override a hardware/browser failure.

Low and Medium spend fewer vertices on basic spheres and round bodies and reduce grid density, but retain detailed mechanisms where needed for comprehension. Instanced meshes are allocated for types actually in use; switching quality disposes and detaches previous GPU nodes. The renderer uses no additional application packages or downloaded textures.

**Performance interpretation:** pixel/vertex budgets are deterministic upper bounds, not a claim of measured device FPS. Device GPU/CPU profiles, overheating, browser drivers and physical hardware remain relevant. For a slower phone, start with Low; High may consume more battery.

## Models, detail and motion

- **Models from the registry** each part kind gets a 3D model family from its registry fields: gear, pulley, wheel, lever, conveyor, circuit, crate, track and more. A new kind with no special fields gets a bevelled block, track or wall by its shape. See the [art bible](kinetic-art-bible.md).
- **Shared materials** parts share one finish per material class, such as wood, metal or glass. The part's own colour tints the finish.
- **Zoom detail** a batch whose largest actual part dimension is under 28 screen pixels draws plain body silhouettes. Stretching and shortening affect that decision; mixed sizes retain the near body when any active instance needs it. Mechanism details such as teeth, slats and axles stay at every zoom and tier.
- **Shadows** High adds one soft shadow on the bench behind the parts. Low and Medium skip it.
- **Motion** conveyor slats and the running hamster move only while the run plays, and freeze on pause. Placing or connecting a part shows one short ring, which reduced motion turns off.

**Frame-time bench:** `node scripts/kinetic-render-bench.ts --baseline <other checkout>` renders 200 catalogue parts per tier at a 390×844 phone viewport with 4× CPU throttling and prints median and p95 frame times. Headless Chromium draws with SwiftShader on the CPU, so compare tiers and revisions with it; real phone GPUs stay a manual check.

### Independent visual evidence

The **Kinetic render quality** main workflow captures the actual ten art-bible
models in Canvas and Low/Medium/High WebGL front views, plus a High orbit
view. Each front cell must differ from its empty background before its caption
is drawn. It also measures 30, 100 and 240 parts at fit and close zoom
(three repetitions of 60 sampled frames per tier after warm-up), without
opening a room or needing a Worker. Download the run's
`kinetic-render-<sha>` artifact for PNGs, pixel counts and timings. The
240-part report retains `timings.json`; smaller scenes use `timings-30.json`
and `timings-100.json`. The raw reports are also printed to the job log.

To reproduce locally from `apps/games`:
`node scripts/kinetic-render-bench.ts --parts 240 --frames 60 --references ./render-evidence --out ./render-evidence/timings.json`.
These are headless software-renderer samples, not proof of physical GPU FPS or
manual art-bible approval. The full browser and accessibility checks remain.

### KUX09: comparable device frame evidence

The existing GPU benchmark preserves its render/read-back median and p95,
adds chronological render samples and separately records requestAnimationFrame
intervals, their p95 and mean delivered FPS. The latter includes frame
scheduling and the diagnostic's synchronous GPU read-back; it is **not**
production gameplay FPS. With `--repeats 3`, the first sample retains the
existing report key and subsequent samples are in `changeAdditionalRepeats`
(or `baselineAdditionalRepeats`). Source checkout SHA, dirty state, browser
and headless software-renderer mode are explicit.

For the headless comparison, run the existing command for each of 30,
100 and 240 parts with `--frames 60 --repeats 3 --out <file>`.
Do not mix these software-renderer samples with device results.

Historical diagnostic baseline: [run 49236903722](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49236903722)
passed 75 focused tests and the GPU lifecycle checks on source
`9b388078b153779105b671ec6748abb9b86cb0e6`. Its
[raw 240-part report](evidence/kinetic-kux09-render-9b388078.json) is a single
repetition on headless Chromium 159 with SwiftShader and 4× CPU throttling,
not a physical-device baseline. Mean delivered FPS at fit/close zoom was
11.25/15.13 (Low), 9.47/10.00 (Medium) and 4.97/4.59 (High). Keep these
samples for comparison; a successful evidence job does not mean the mobile
frame-time budget was met.
The [three-repetition matrix](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49965834685/job/154011915610)
covers 30, 100 and 240 parts. The [KUX09 comparison](../../../specs/kinetic-studio/mobile-ux-follow-up.md#kux09--результаты-ci)
flags two fit-view cases above the 10% regression threshold for device retesting.

The existing Chromium mobile-UX smoke also repeats the local first-campaign
scenario in three fresh browser contexts. It records the observed final menu
tap to ready/saved/paint checkpoint, valid touch move to verified saved pose,
and warm reload to ready/saved/paint checkpoint. The job log's
`KUX09_FIRST_CAMPAIGN_PROFILE` contains raw samples, median/p95, mission and
part counts, revision, viewport, DPR, and browser Event Timing (entries at
least 16 ms where supported) and Long Tasks for the editor and reopened
documents. These timings include driver/polling overhead and use the local
Worker with local projects; they are not visual response latency, INP,
production cold start on 4G, or physical-phone FPS. Existing movement, history
and simulation assertions remain required on every repeat.

For a physical-device GPU diagnostic, use a clean checkout on a trusted
private LAN and run from `apps/games`:
`node scripts/kinetic-render-bench.ts --device-host <host-private-IPv4>`.
Open the printed URL on the phone; the browser uses its own viewport, DPR,
GPU and scheduler without Playwright, SwiftShader or CPU throttling.
The listener exposes development source on that LAN; close it with Ctrl+C
after capture and never expose it to an untrusted network.

In Chrome remote debugging or Safari Web Inspector, keep the device
foregrounded and execute the following on the benchmark page. Replace the
metadata values with actual measurements, or explicitly state unavailable.
Save the returned JSON, not just a screenshot of the summary.

```js
const evidence = {
  environment: 'physical-device',
  sourceSha: 'SHA printed by the host',
  model: 'exact device model',
  soc: 'SoC',
  os: 'OS and version',
  browser: navigator.userAgent,
  refreshHz: 'display refresh rate',
  thermalStateBefore: 'observed state',
  network: 'network profile',
  viewport: [innerWidth, innerHeight],
  dpr: devicePixelRatio,
  scene: 'catalogue-order-v1',
  samples: [],
};
for (const parts of [30, 100, 240])
  for (let repeat = 1; repeat <= 3; repeat++)
    evidence.samples.push({ parts, repeat, results: await window.kineticBench('', parts, 60) });
evidence.thermalStateAfter = 'observed state';
JSON.stringify(evidence, null, 2);
```

Repeat before and after on the same device, browser, viewport and quality
tier; record any throttling or overheating separately. The benchmark uses a
synthetic 3D fixture, not the first mission. KUX09 also requires actual
production 2D cold/warm startup, touch-to-visible response, INP, 30-part
drag/zoom, 100/240-part gameplay, long-session memory/idle and resume traces,
as well as existing physics/network and soak gates. Those physical runs
remain open until raw evidence with exact release SHA exists. Do not change
gameplay based on a synthetic diagnostic alone.

Dynamic instance buffers reserve the existing part-budget capacity, but after
the first allocation only upload the active matrix and colour prefixes.
One active body uses 76 bytes of update data rather than its full reserved
buffer. Details and hamster meshes use the same bounded update rule. Actual
frame-time changes depend on the GPU and are measured by the render workflow.

Instance bounds are refreshed from the actual active transforms and selected
geometry before rendering. Camera and light frustum tests can skip off-screen
batches without removing their parts or incorrectly suppressing their shadows.
Empty retained batches stay hidden until reused. Stretch, rotation, spatial
poses and zoom-level geometry changes are covered by focused tests.

Conveyor direction arrows use the shaped belt's actual length and mirror,
with symmetrical spacing inside the rounded Canvas silhouette. Spatial
slat translation uses the same world-space offset as the planar 3D view;
the scaled spatial pose applies the length factor only once.

Scene teardown releases the scene-local terrain geometry and both material
variants, removes its context-loss handler and explicitly releases WebGL.
The real Chromium reference workflow exercises 18 create/render/dispose
cycles and a genuine active context loss, recording `lifecycle.json`.
Intentional disposal must not announce a failure; genuine loss still
reaches the editor's existing compatible fallback handler.

Spatial terrain synchronization uses the current mission and door signals,
then applies its cutaway state before drawing. An open door no longer
occludes a part at its former closed position; clearing focus or returning
to a planar view restores solid wall materials.

High quality casts directional shadows onto real terrain. The artificial
planar shadow sheet is visible only in planar orbit views, never inside a
spatial mission, and does not write depth over transparent details. The
lifecycle evidence includes six actual quality/view mode transitions.

Spatial objectives carry a fixed-size high-contrast target symbol and a
localized caption at the actual projected depth. Completion changes the
symbol to a check and the caption to the existing completion text, without
relying on colour or scheduling additional animation frames. The accessible
objective panel remains the textual source of mission progress.

Spatial placement ghosts are valid only for the current draft, mission,
projection and build grid. A missed pointer ray clears the previous hit;
canceling or changing the draft removes its stale preview. Selected-part
handles do not intercept placement gestures.

Spatial resources are attached to their workshop scene lifetime. Each
scene owns its grid, placement and selection cues, and cutaway box
geometry and materials. The context lifecycle check now renders spatial
nodes in all 18 teardown cycles and verifies their release, rather than
only exercising planar instance batches.

Placement and connection pulses now share the same bounded 180 ms
lifecycle in planar and spatial views. Spatial rings project their
actual depth and shaped dimensions, keep a two CSS pixel outline,
and stop requesting frames when fully offscreen or expired. Reduced
motion and leaving edit mode cancel existing pulses as before.

Unchanged Float32 instance transforms and tints no longer dirty their
attributes. Pending active-prefix uploads survive culling until consumed;
poses, counts and LOD changes refresh conservative bounds. The real
Chromium lifecycle evidence includes a 240-body stationary camera-redraw
and moving-body scenario, reporting scheduled instance attribute bytes.
These counts exclude initial allocation and are not physical GPU timings.

Rounded boxes and mixed procedural geometry merges retain indexed vertex
buffers rather than expanding shared triangle vertices. Position, normal
and UV seams and triangle order are preserved. Regression checks compare
the expanded attributes at every bevel tier; the real WebGL lifecycle
artifact records the High-quality crate's actual vertex and index bytes.
These are geometry memory measurements, not physical GPU frame times.

Spatial circuits keep the shared high-contrast label when the oriented
body has enough screen space. Labels follow actual depth and the current
camera, omit hidden/cutaway parts and avoid drawing through opaque bodies
and terrain using conservative oriented-box visibility checks. The
accessible inspector still supplies the part name and signal state.

Front, top and side spatial views use parallel cutaway sight lines through
the selected part, placement ghost or running objective. The same line
controls body and terrain occlusion, including live doors. Perspective
retains its actual camera eye. Off-centre targets no longer depend on a
diagonal ray through the centre of an orthographic camera.

Spatial placement previews and committed candidates share one resolved
pose and validation path. The ghost follows the actual niche position and
quaternion, turns red for readiness, stock, terrain or collision refusal,
and rechecks current room state when redrawn or clicked. The spatial ray
and three-axis grid remain the source of the free pose, without an extra
planar snap during validation.
