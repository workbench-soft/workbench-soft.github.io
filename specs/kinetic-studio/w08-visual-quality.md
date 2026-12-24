# W08 / V01: adaptive 3D rendering quality

Status: adaptive quality shipped in #1001; registry-driven models, LOD, shared materials, spatial details and motion shipped through #1945–#1953. The ten-reference screenshot audit now drives a 2D/3D detail-parity correction. Physical GPU frame times and device acceptance remain open; parent #386 stays open.

## One-pager

- **Goal** every Kinetic part reads as a recognisable toy-workshop object in 3D and 2D, at a frame cost a phone can carry.
- **How** the part registry picks a model family and a material class for each kind, so new kinds get a sensible model without code changes.
- **Budget** shared materials, near/far geometry by zoom, shadows on High only, frames only while something moves.
- **Motion** 120–220 ms transitions, one short pulse per placement or connection, none under reduced motion.
- **Open** manual art comparison, real-GPU phone frame times.

## Baseline (2026-12-07)

- The WebGL scene always requests antialiasing, caps DPR at 1.5 and approximately four million pixels, and uses one geometry tier per part kind.
- Every quality level renders the same detail meshes. A rendered batch's disposal currently frees GPU resources but leaves its object in the Three scene graph.
- The view menu has no explicit rendering quality preference or text feedback. The verified V03 sound release must remain unchanged.
- W07 owns the editor; this slice touches only the view menu contract and isolated W08 render files.

## Slice and non-goals

Introduce Auto / Low / Medium / High graphics modes, persisted locally without modifying physics or saved blueprints. A constrained Auto tier chooses a safe default from available device capacity. Render size and base geometry detail follow the tier, while all mechanically important decorative geometry, goal markers, links, and the independent upright hamster remain visible. Switching tier in place must dispose old batches rather than retaining invisible nodes. Do not allocate more than one instance of a kind per tier. Fall back to 2D on WebGL failure.

Do not import large third-party models, add application dependencies, or claim 200+ bespoke 3D assets in this slice. Art bible, ten manually compared reference models, broader component LOD, atlas/instancing budgets and V02 visual motion remain separate W08 acceptance.

## Acceptance

1. Validated mode selection and local persistence, with Auto safe fallback for denied/corrupt storage. 2D must remain usable without WebGL.
2. User-facing quality choices exposed through the existing More view controls without adding another cramped toolbar item. Mode changes announce the result and keep keyboard focus.
3. Four deterministic pixel budgets, bounded on very large/high-DPR screens. Geometry segmentation reduces in Low/Medium while preserving render geometry, parts, goals and hit tests.
4. No scene-graph/object growth or per-frame geometry rebuild across repeated switches; dispose geometry/materials and remove batch nodes. WebGL context loss must still select compatible fallback.
5. Tests for budget/auto selection, persistence, geometry tiers, disposal, and the existing 2D/3D camera projection. Run typechecks, lint, unit tests, full build, hosted browser checks and production deployment verification; publish measured asset and cost deltas.
6. Preserve existing default appearance at High, V03 audio budgets, and all previous accessibility/reflow claims. Manual real-GPU visual comparison and device frame-time checks stay explicit.

## Coordination

A scoped branch and draft PR claim W08/V01 quality; W03/W04 part geometry contracts and W07 editing logic are untouched. Release status must distinguish this verified slice from the incomplete parent issue.

## Verification checkpoint (2026-12-07)

- Code head `0958201877500ca76daa3cb2ea5301f0c3c58b93`: 22 scoped files including this plan. The exact quality policy/persistence source blobs `aad061b52d25` and `834ecb63eb36` passed local strict TypeScript checking and 25 Node assertions (tier choice, all viewport pixel ceilings, valid/invalid settings, denied storage).
- Deterministic geometry budgets: low sphere 10×8 versus high 20×12 segments; low round body 12 versus high 28 radial segments; low/medium/high grid divisions 128/256/512. Both modes retain detail meshes, tool hit-testing and the accessible 2D canvas. These are geometry budgets, **not** measured physical frame rates.
- Every changed source/test module is at most 100 lines. Dedicated Vitest and real Chromium quality smoke tests are present **but have not run** on this branch.
- GitHub Actions Games, Pages, Kinetic browser, native editor accessibility and audio workflows all reported **skipped** on this PR because their job conditions require `vars.CHECKS_ON_BRANCHES == 'true'` for pull requests. A manually rerun skipped Games check still skipped. Treat all these as unverified, not green.
- The connector has no Actions workflow-dispatch or repository-variable-write operation. Keep PR #1001 labelled `untested`, unmerged and undeployed until the branch checks are enabled or equivalent manual workflows are run against the exact head.
- After checks run, resolve any failures, run the integrated production build and browser quality smoke, merge only if green, deploy and verify the source/version. Then update the package register and W08 status without closing the wider V01/V02 workstream.

## Changes

### 2026-12-10 Cancel in-flight decorative pulses

Reduced motion, a running simulation and leaving edit mode must cancel an
already active placement or connection ring, not just prevent new ones.
Keep tracking the current part and link IDs during suppression so that returning
to editing never replays skipped effects. An empty pulse queue does no Canvas
work. Regression tests exercise each interruption and resuming normal editing.

### 2026-12-10 W08/V01–V02: art bible, registry-driven 3D models, LOD and motion (#386)

- **Why** issue #386 stays open for V01/V02 after audio V03 and the adaptive quality slice (#1001). The 3D view draws most payloads and structures as plain boxes and cylinders tinted per kind, each batch owns its own material, there is no level of detail by zoom, conveyors do not show belt motion, the hamster only bobs, the 3D view drops the 2D circuit labels, and the victory card animates for 350 ms. New part families from W03/W04 arrive while the work runs, so the model choice must follow the part registry instead of a list of kind names.
- **Art bible** `apps/games/docs/kinetic-art-bible.md` sets the palette, materials, lighting, shape language, typography, UI components, motion timing and ten reference parts that later manual comparison uses.
- **Model registry** `gpu-model-family.ts` maps every `PartSpec` to a model family (sphere, crate, slab, track, wall, wheel, gear, pulley, lever, conveyor, circuit, sensor, field, pneumatic, balloon, toy, hamster, compound, fallback) and a material class (wood, metal, rubber, glass, plastic, foam, stone, ice, paper). It reads spec fields first and the part name second; an unknown future kind falls back by category, so it always gets a bevelled model. A test runs every kind on `main`.
- **Geometry** `gpu-model-geometry.ts` builds bevelled bodies with fasteners, toothed gear rims, grooved pulleys, hubbed wheels and track bolts from procedural three.js geometry. No downloaded models or textures; no new packages.
- **Materials** `gpu-materials.ts` shares one material per material class across all batches (instance colour tints it), so a scene of 200 kinds compiles at most nine body materials plus the shared metal.
- **LOD** each batch keeps a near and a far body geometry. When a part spans fewer than 28 device-independent pixels at the current zoom the batch swaps to the far geometry; detail meshes for mechanisms stay, so Low and far views keep the information.
- **Lighting** High adds one soft 1024 px shadow map cast onto a shadow-only back plane; Low and Medium skip shadows. No bloom or blur.
- **Motion** conveyor detail bars scroll with belt direction only while the run plays and freeze on pause; the hamster runs with alternating legs driven by the wheel angle, so it freezes on pause and speeds up with the motor. A placed or connected part gets one 180 ms ring pulse drawn on the 2D overlay, with no pulse under reduced motion, a cap of eight live pulses, and frames requested only while a pulse lives. The victory card shortens to 220 ms.
- **2D/3D parity** the accelerated view paints the same circuit labels as the 2D view; a test checks that the 3D camera projects a part centre to the same screen point as the 2D projection.
- **Frame time** `scripts/kinetic-render-bench.ts` renders a 200-part scene in headless Chromium for each tier at a phone viewport with 4× CPU throttle and records median and 95th percentile render time.
- **Limits** manual comparison of the ten reference parts against the art bible, real-GPU phone frame times and physical listening stay human checks.

## 2026-12-10 — W08/V01 material identity and crate construction

The existing renderer gives almost every body the same semi-metallic finish.
This slice starts the art direction with a consistent workshop palette, readable
materials and a constructed wooden crate rather than a plain cube. Preserve
catalogue colours, the existing warm key/cool rim lighting, dark readable
background, geometry bounds, hit testing, physical state and the 2D fallback.

| Reference part | Visual direction                                   |
| -------------- | -------------------------------------------------- |
| Brass ball     | Warm polished metal, broad readable highlight      |
| Steel bearing  | Cool polished metal, sharper highlight             |
| Wooden crate   | Matte wood, panel seams and diagonal bracing       |
| Timber track   | Matte warm wood, clear contact edge                |
| Rubber ball    | Soft satin finish, broad highlight                 |
| Rubber post    | Satin rubber, recognizable cylindrical silhouette  |
| Glass marble   | Smooth opaque glass approximation, crisp highlight |
| Ice slide      | Smooth cool finish, visible solid contact surface  |
| Cork ball      | Diffuse, low-metalness finish                      |
| Foam block     | Matte diffuse finish, clear box silhouette         |

Use explicit catalogue-kind material profiles rather than inferring from colour
or changing physics. Keep the existing finish for unclassified parts. Glass
and ice remain opaque to avoid incorrect instanced transparency sorting and
keep obstacles readable. The crate uses one merged front detail geometry within
the existing silhouette, with no texture downloads or new dependencies. The
body and detail remain instanced by kind in every graphics tier. Do not add
per-part materials or animation, change geometry dimensions, or remove the
existing 2D/DOM equivalents.

Tests: verify material profiles and actual batch material values for the ten
reference parts, low/high parity, crate detail bounds and disposal, and default
finish for unclassified parts. Compare real GPU screenshots and frame cost in
a representative 240-part scene before claiming visual/performance acceptance.
The full art bible, textures, all catalogue models and motion remain open.
This is an implementation slice, not complete V01. Use main-first guarded merge
and verify main checks and production separately.

## 2026-12-10 — W08/V01 2D material parity

The Canvas renderer currently applies the same bright gradient and sphere
glint to every material, including cork and foam. Share the 3D material
classification with the Canvas renderer, without importing Three.js into 2D.
Use a restrained matte fill for wood and soft materials, a subtle satin
gradient for rubber, and differentiated polished gradients for metal and
glass. Unclassified parts and green challenge receivers retain their existing
fills. Matte spheres do not get a specular glint; rubber, glass and metal
glints scale with part dimensions. Keep the existing outlines, interaction
marks, labels, geometry, alpha and selection feedback. Crate seams should
also appear in the Canvas rendering and library preview.

Avoid allocating a CanvasGradient for matte surfaces; all other parts use
at most one gradient, as before. Test actual fill and highlight selection,
receiver precedence, bounded glint dimensions and fallback appearance.
Verify Canvas and accelerated visual comparisons at representative zooms;
the code does not establish manual contrast, frame time or GPU acceptance.

Prior slice #1578 is merged. Its five material regression tests passed in
Games 48456374180 on main be5ff6f9; the suite still failed the unrelated
localization ratchet in multiplayer files, so production was skipped.
Do not claim the current release verified.

### 2026-12-12 W08/V01 complete catalogue surface parity

- **Gap:** the 3D model registry resolves a material for every catalogue kind,
  but Canvas still consults only the original explicit 30-kind finish table.
  Named metal, wood, stone and other variants thus have generic shading in
  2D. The Canvas gradient also uses catalogue dimensions instead of the
  actual stretched part's dimensions.
- **Changes:** use the registry's pure material classifier for both views.
  Cache Canvas palettes by kind (never cache a transform-dependent gradient).
  Wood, foam and stone use matte fills; glass/ice, metal/brass and rubber
  receive their respective highlights. Keep the current plastic fallback,
  original catalogue tints, and green receiver override. Use the actual
  shaped dimensions to place the gradient; no change to the physical shape,
  selection outline, model geometry or 3D material values.
- **Acceptance:** audit every current kind against the shared classification;
  check the actual Canvas fill, gradient count and tint, matte/sphere
  highlight handling, named fallback variants, and a stretched metal rail.
  Keep the previous receiver precedence and real browser/visual acceptance.
  Do not claim measured GPU or Canvas frame-time improvement from allocation
  counts alone.
- **Prior evidence:** Games run
  [48975210750](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48975210750)
  on `56987fe84c664e377c4384dac3414b05a3e5e717` passed 5,809 tests
  (one skipped), including the 5 GPU and 11 Canvas surface tests; its
  deployment verified the exact HTTP release. Browser quality
  [48975210742](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48975210742)
  remained failed on separate editor/collaboration/authoring cases.
  This is not complete W08 acceptance.

### 2026-12-13 W08/V01 independent renderer acceptance

The general browser smoke currently fails at the mission picker before
reaching rendering checks. Add a separate main-only Chromium evidence job
that needs no room, Worker or campaign state. Exercise the actual Canvas
shape painter and WebGL scene on the same ten art-bible reference parts.
Record labelled front-view PNGs for Canvas and all three WebGL tiers, plus
a High orbit view. On each front sheet compare every reference cell against
the empty scene before adding labels: missing models must fail the run.
Keep context loss and rendering errors fatal. Record 240-part fit/close
median and p95 timings through the existing synchronous GPU readback
benchmark. Save screenshots and JSON as short-retention artifacts.

This measures headless SwiftShader, not physical GPU performance. Do not
gate release on CPU-rendered absolute FPS or claim human visual approval
from pixel presence alone. Keep the existing integrated browser and
accessibility gates; this job does not replace them. Scope the trigger to
renderer/evidence source changes and cancel superseded runs on main.

Previous material slice and assertion repair: Games
[48976995925](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48976995925)
passed 5,815 tests (one skipped), including all 14 Canvas material tests.
Production smoke verified `a5c0522eac4236c7245274cb558e0bd6e830f14d`.

### 2026-12-13 W08/V01 bounded dynamic instance uploads

The first independent render run [48977910537](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48977910537)
passed all reference presence checks and generated five PNGs plus JSON.
On SwiftShader, with 240 parts and 4x CPU throttling, p95 fit/close times
were 128.3/108.2 ms Low, 140.4/150.3 ms Medium, and 262/323.9 ms High.
These are software-rendered measurements, not device FPS.

Every instanced body/detail/mount reserves capacity for the part budget,
but the renderer only draws the active prefix. On steady-state frames
it currently marks the entire matrix and colour attributes dirty.
Use one contiguous update range per active attribute, including the
four hamster batches. Mark lazily created body colours DynamicDrawUsage
before their first GPU upload. Clear stale ranges before replacing them;
empty batches must not upload and must redraw correctly when repopulated.

Keep allocation capacity, instance positions, materials, visibility,
geometry, animation, spatial poses and disposal unchanged. Test all
mesh types, active counts, shrinking/empty/repopulated batches and
one-instance byte budgets. Initial buffer allocation is still full size;
the optimization bounds subsequent updates. Re-run the reference sheets
and 240-part benchmark on main; compare software timings with the
recorded run without treating cross-run differences as controlled proof.

### 2026-12-13 W08/V01 conservative instanced visibility

The follow-up render run [48979527117](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48979527117)
passed all reference checks after active-prefix uploads. SwiftShader p95
fit/close ms: Low 103.3/87.5, Medium 140.0/130.3, High 204.8/256.9.
Runner-to-runner differences are not a controlled A/B comparison.

Instanced bodies, details, mounts and hamster meshes currently disable
frustum culling because their bounds would otherwise become stale when
instance transforms change. Recompute each active mesh's conservative
bounding sphere after writing its active prefix and selecting its LOD.
Use Three's camera and shadow-camera culling rather than removing parts
from the simulation or manually deciding which off-screen parts cast
shadows. Hide empty retained meshes and restore visibility on reuse.
Keep all material, geometry, animation, quality and physics semantics.

Verify bounds after movement, shrink/repopulation, rotation, stretching,
spatial poses, and LOD changes; test all detail and hamster nodes.
Rerun independent reference sheets and 240-part close/fit timings.
Do not equate fewer eligible mesh submissions with measured device FPS.

### 2026-12-13 W08/V01 reference-model Canvas details

Run [48980457784](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48980457784)
passed nine focused tests and all reference sheets after culling. SwiftShader
p95 fit/close ms: Low 69.8/60.3, Medium 128.8/87.8, High 186.3/188.8.
Separate runs, not a controlled comparison or physical GPU acceptance.

Align the art-bible reference parts in the Canvas and accelerated renderers:
track/wall bolts and circuit terminal posts share the GPU model's nominal
anchors, scaled to the actual stretched dimensions; motor wheels have a
rim, hub and three spokes instead of a single arm; circuit labels use the
same light fill with an opaque dark outline in both views. Preserve existing
non-wheel motor marks, device/sensor marks, part geometry, physics, selection
and reduced-motion behavior. Avoid importing Three.js into Canvas.

Verify the reference anchor positions, stretching, spoke count and label
paint/state restoration with focused tests. Capture the reference sheets
again; presence checks alone do not establish human visual acceptance.

### 2026-12-13 W08/V01 actual-size detail levels

Reference parity #1915 passed all 15 focused checks and all integrated
browser quality and W04 engine checks on `5249e173`; Games lint required
typed Canvas mocks, repaired in #1917. Software renderer timings varied
between runners; do not infer a performance regression from these samples.

A stretched or shortened part currently uses its nominal catalogue width
and height to choose the 28 CSS-pixel body LOD. Select the LOD from the
largest actual shaped dimension among the active instances of each kind.
This preserves detail on long parts at zoomed-out views while allowing
shortened parts to use the far body. Keep a single shared batch per kind
rather than doubling instance buffers for mixed sizes; choose near when
any active instance requires it. Reset the maximum each frame, ignore
skipped parts, and use actual dimensions for spatial poses too. Keep
material, mechanical details, culling, capacity and physics unchanged.
Test mixed sizes, skipped instances, shrink/repopulation, and quaternion
poses. Verify the focused suite and real reference renders after merge.

### 2026-12-13 W08 verification and source-line repair

Actual-size LOD #1918 passed all 18 focused tests and reference captures in
[48982973436](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48982973436),
including the three new resized-part cases. W04 engine checks passed.
The separate Games release gate failed on the reformatted 105-line reference
test (Games 48983663977, affected job 150662085085). Extract the existing
fully typed Canvas test fixture; retain all six reference assertions and
ensure both files remain below the source-line limit after formatting.
No production renderer changes or relaxed checks. Verify the new main
release separately from the successful focused tests.

### 2026-12-13 W08/V01–V02 shaped conveyor presentation

Canvas draws belt direction marks from nominal catalogue dimensions, so
a resized belt has incorrect coverage and a mirrored belt points the
wrong way. Paint the direction marks from the actual shaped spec, use
symmetrical spacing within the rounded ends, and stroke them in a single
path. Match the rounded conveyor silhouette in Canvas without changing
the collision geometry.

Spatial slat motion currently applies the stretch factor twice: the
phase is already in shaped world units before it is passed through the
scaled instance pose. Convert that offset back into model-local units
before applying the spatial matrix. Keep the existing phase, top/return
directions, planar poses, shared models and animation clock. No new
continuous animation loop or simulation changes.

Test resized/mirrored Canvas marks, their bounds and rounded outline,
plus planar/spatial slat displacement for stretched and shortened
rotated conveyors. Include the focused tests in the independent render
quality workflow; verify main and production separately.

### 2026-12-13 W08/V01 scene disposal

Conveyor parity #1925 passed all 23 focused rendering tests, W04 engine
checks and Games check (5838 passed, one skipped) on `2252a836`.
Site lint was blocked by independent Paint script formatting; catalogue
depth smoke timed out on part placement. Do not claim a new release.

A disposed workshop currently frees batches and lights but leaves cached
terrain resources and does not explicitly release its WebGL context.
Dispose terrain geometry and per-scene material caches, detach the context
loss listener before intentional teardown, release the context, and make
disposal idempotent. Genuine context loss still triggers fallback.
Do not change active scenes, physics, rendering quality or editor behavior.

Exercise repeated creation, actual rendering, disposal, and genuine context
loss in the existing real Chromium evidence workflow. Verify terrain
disposal with event-count regression tests. Keep production verification
and manual device acceptance separate.

### 2026-12-13 W08/V01 spatial terrain and cutaway frame

Scene lifecycle #1930 passed 26 focused tests, 18 actual Chromium context
cycles, no unexpected losses and one genuine loss callback in 48986747075.
Games 48987128722 failed three existing Node UI tests after mission controls
were changed; #1933 restores their isolated UI fixtures without weakening
assertions. Release remains unverified.

Spatial draw currently creates a camera-only view that omits the mission
and signal fields consumed by terrain sync, and calls cutTerrain before
terrain is built. Pass a typed terrain view with the mission, signals and
occluding wall IDs to the existing scene renderer. Synchronize terrain,
move doors, then apply cutaway materials before rendering the same frame.
Compute occlusion from the current open/closed door pose. Restore solid
materials when focus is cleared or when leaving spatial rendering.
Preserve gameplay, physics and depth controls. Add first-frame, moving-door
and mission-transition regressions and run them in rendering evidence.

### 2026-12-13 W08/V01 spatial shadow surface

Spatial terrain #1934 passed 29 focused renderer tests, 18 WebGL
lifecycle cycles and the Games unit suite (5842 passed, one skipped).
The site-wide formatter rejected two terrain files; correct their
format without changing the tested behavior. W04 browser engines passed.
The general browser smoke failures include removed mission selectors and
a spatial ramp-placement timeout; those remain separate acceptance gaps.

The planar shadow catcher is an XY sheet behind the planar workshop.
A spatial world can have bodies on either side of that sheet, so it
must not appear inside the volume. Keep the High-tier directional
shadows on real terrain, but hide the planar catcher for spatial
passes and restore it on returning to planar views. The transparent
catcher must not write depth; retain the same light, map and opacity.
Verify repeated mode and quality changes without creating more lights
or catchers, and exercise the real scene renderer in Chromium.

### 2026-12-13 W08 integrated browser acceptance

Lighting #1936 passed 30 focused tests, 18 context disposal cycles and six
actual WebGL quality/view transitions in 48991759608. The Games suite
passed 5843 tests (one skipped). The formatter follow-up #1937 passed
Games, site lint and the production release smoke (48992599191, deployed
revision `ec2a6a05`). Integrated browser acceptance is still incomplete.

The editor, authoring and collaboration shards used the focused private
workshop fixture for native same-room mission replacements after the menu
intentionally removed mission switching from that layout. Open the same
private room in the supported direct-room editor for the four suites
that explicitly verify replacement commands, history and Paste guards.
Preserve real UI gestures, authorization, independent peer sessions and
all existing assertions. Keep the focused menu acceptance unchanged.
The spatial ramp-placement timeout and WebKit button receipt failure
remain separate verification gaps.

### 2026-12-13 W08 spatial browser acceptance continuation

Games, site lint, Pages, production release and both W04 browser engines
passed on `4b4cda90` (#1939; Games 48993691440, W04 48993691359).
Authoring passed in 48993691579. The remaining editor and collaboration
failures reach the same intentionally removed focused-layout mission
selector in port-locked and friction-clutch mission checks. Use the
existing direct-room fixture for both, retaining private-room access
and the actual native mission-selection gesture.

Catalogue still times out after the mobile peer has placed and removed
its ramp, on the desktop's arbitrary centre click. Wait for confirmed
room state and real WebGL, choose the top projection via its public
control, and click a known clear floor coordinate in the diagonal-ramp
mission. Verify the board receives the real touch/mouse gesture, retain
part-creation, removal, precise pose, keyboard turn and victory checks,
and include refusal/save diagnostics on failure. This is a deterministic
browser fixture repair; do not claim the underlying timeout resolved
until the integrated browser run passes.

### 2026-12-13 W08/V02 spatial objective cues

The spatial renderer returns before the planar goal overlay is drawn.
A spatial cup or receiver has no readable on-board objective or completion
cue even though terrain and the textual objective panel exist. Project
its actual x/y/z anchor through the active camera and paint a readable
screen-space target marker with the same localized caption and completion
state as the planar renderer. Use a check shape and text, not colour
alone; omit offscreen and behind-camera anchors. Keep markers static,
no extra animation frames, input, physics or accessibility-tree changes.
Verify projection in top/side views, completion state and clipping.
Remove the unused depth-smoke helper left by the fixture extraction
in #1940 so it cannot block release lint.

### 2026-12-13 W08/V02 spatial preview validity

PR #1941 passed 33 focused render tests, 18 WebGL lifecycle cycles and six
shadow mode transitions (48994897382), Games 5846 passed/1 skipped,
W04 engines, Pages and production smoke on e6997576 (48994897299).
Catalogue (including Diagonal Ramp and Ceiling Fan Niche), collaboration
and authoring passed in 48994897393. Editor reaches the intentional
focused-layout absence of the campaign browser in panel-reveal smoke.
Use the existing direct-room fixture for this panel test, retaining
the native campaign, saved-blueprint, private-room and focus assertions.

A spatial ghost persists on a ray miss, and the draw path still displays
it after cancellation or a new placement draft. Key the ghost by draft
generation, mission and build-plane/grid setting, clear it before each
pick, and render only the current preview. Commit only the fresh hit;
suppress selected-part gizmos while placement is armed so a stale height
knob cannot consume the placement press. Clear the ghost when leaving
spatial mode. Keep valid placement and edit behavior unchanged.
Test miss/recovery, draft change, cancellation and grid/mission changes.

### 2026-12-13 W08/V01 spatial resource lifecycle

PR #1943 passed all four integrated browser shards (48998335691),
both W04 engines, 36 focused rendering tests and Games 5849 passed/1
skipped. Its site lint failed on a Markdown paragraph beginning with
a bare PR number. Correct the heading-like text.

Spatial runtime currently owns additional grid, ghost, shadow,
drop-line, ring and cutaway meshes outside the workshop's disposal
path. Attach their owner to the actual scene lifetime, detach and
dispose its resources once before the renderer closes, and release
the runtime's references. Keep shared unit-box geometry scoped to
the same owner, so disposing one scene cannot invalidate another.
Preserve the existing cache when merely switching views. Verify
replacement, independent scenes, repeated teardown and actual
Chromium context disposal with spatial nodes present.

### 2026-12-13 W08/V02 spatial placement and connection feedback

PR #1945 passed all five workflows on 85dcfca3: 38 focused renderer
tests, all 18 spatial context teardown cycles, six shadow transitions,
5851 Games tests (one skipped), both W04 engines and all four browser
shards. The exact production release smoke passed in 49000310083.
Hosted SwiftShader p95 for 240 parts at fit zoom was 126.6/141/263.3 ms
(Low/Medium/High), and close zoom 86.9/131/296.5 ms. These are not
physical-device GPU frame times and do not establish the mobile budget.

Spatial drawing currently returns before the shared placement and link
pulse path. Reuse its bounded 180 ms lifecycle, but project the pulse
centre and radius using the active 3D camera, including the part's depth
and stretched dimensions. Keep the 2 CSS pixel stroke, suppress offscreen
rings, cancel active feedback when reduced motion or run mode changes,
and request frames only while a visible pulse remains. No changes to
authoritative pose, links, simulation, accessibility tree or input.
Verify projections, expiry, cancellation, bulk load and pause behavior.

### 2026-12-13 W08/V01 unchanged instance buffer uploads

PR #1946 passed all five workflows on e15fab47: 50 focused render
tests, 5856 Games tests (one skipped), all 18 spatial context cycles,
both W04 engines and all four integrated browser shards. Exact
production release smoke passed in 49001907144. Software-renderer
p95 for 240 parts was 100.2/102.5/202.3 ms at fit zoom and
64.3/98.4/219.1 ms at close zoom (Low/Medium/High).

Every frame currently rewrites and uploads every active instance
matrix and tint and recomputes its bounds, including stationary parts
and camera-only redraws. Compare the actual Float32 instance values
before writing, retain pending upload ranges for culled batches, and
only dirty the active prefix when its values or instance count change.
Refresh bounds on pose, count or geometry changes. Preserve all
material, detail, shadow, placement and simulation behavior.

Check stationary mixed batches, animated belt/animal details, tint
changes, in-place pose mutations, empty/reused instances, LOD and
unconsumed update ranges. In real Chromium measure the scheduled
instance attribute bytes for 240 stationary bodies and their movement;
these are upload-work counts, not an assertion of physical FPS.

### 2026-12-13 W08/V01 indexed procedural geometry

PR #1947 passed 53 rendering tests, 5859 Games tests (one skipped),
both W04 engines, Pages and all four integrated browser shards.
Chromium confirmed 240-body scheduled uploads of 18240 bytes before,
15360 moving and zero stationary after the change. Hosted p95 was
109.1/148.9/295.4 ms fit and 107.1/144/330.2 ms close, so the run
does not demonstrate faster end-to-end rendering. Site lint blocked
deployment on formatting in the new instance-stability test.

Rounded boxes are emitted as non-indexed triangle vertices, and mixed
geometry merges currently expand indexed pieces to non-indexed data.
Index the rounded-box and other non-indexed inputs with Three's vertex
merger, preserving position, normal and UV seams and triangle order.
Dispose original and temporary geometry; retain existing triangle count,
silhouette, shading, quality modes, materials and part bounds. Fix the
instance-stability test formatting. Compare reconstructed triangle
attributes and actual vertex/index buffer byte counts at all tiers;
capture real WebGL geometry accounting and existing reference images.
Do not treat byte savings or hosted timing variability as physical FPS.

### 2026-12-13 W08/V01 spatial circuit readability

PR #1948 passed 57 focused renderer tests, 5863 Games tests (one
skipped), Pages and all four integrated browser shards. Actual
High crate geometry retained 588 triangles and reduced vertex/index
bytes from 56448 to 15688 (72.2 percent). Hosted p95 was
108.3/113.1/206.9 ms fit and 67.5/101.5/220.6 ms close; physical
GPU acceptance remains open. Site lint still flags instance-stability
test formatting; WebKit intermittently reports a missing first
authoritative pulse-button receipt (0 instead of 1).

Spatial rendering bypasses the existing circuit label overlay.
Project circuit labels through the actual spatial camera and keep
them legible at readable zooms. Honor depth-cut and cutaway body
visibility, avoid showing labels through solid parts or terrain, and
do not introduce animation or change simulation/input. Test actual
depth, offscreen and tiny projections, hidden and occluded circuits,
and transparent occluders. Repair the identified formatting and
instrument the failing keyboard acceptance scenario with verified
focus, outgoing run-switch and authoritative receipt diagnostics,
without retrying the press or weakening the assertion.

### 2026-12-13 W08/V01 orthographic cutaway alignment

PR #1950 passed 61 focused rendering tests and both W04 engines.
Games/Pages were blocked by no-unmodified-loop-condition in the
new receipt diagnostic. Editor acceptance reached group translation:
native drag and ArrowRight each committed once, both peers reached
revision 11, but Shift+ArrowUp arrived while IndexedDB was settling
the previous edit. The notice explicitly reported the busy outbox.
Keep the receipt predicate evaluated on every poll and wait on the public
saved status between deliberate sequential group gestures; retain
the exact delta, one-command, one-revision and peer-state assertions.

Spatial part and terrain cutaways currently cast from the centre
of the camera even in front/top/side projections. Orthographic
sight lines are parallel, so off-centre targets can remain obscured
while unrelated objects turn transparent. Align the cutaway ray's
origin with the target along the projection plane; preserve the
perspective eye and current live door transforms. Verify all three
projection directions and actual off-axis body/terrain occlusion.
No changes to the physical model, hit testing or command protocol.

### 2026-12-13 W08/V01 spatial placement preview fidelity

PR #1951 passed all five workflows: 65 focused rendering tests,
5871 Games tests (one skipped), all four integrated browser shards
and both W04 engines. Exact production release smoke passed in
49008612517. Hosted software rendering p95 for 240 parts was
152.7/160.2/378.6 ms fit and 110.5/166.3/436 ms close; this
does not demonstrate the physical-device frame budgets.

The spatial ghost currently checks only oriented-box overlap at
the raw ray landing. The placement command independently checks
inventory, readiness, terrain, and socket seating and can use a
different pose. Share one pure candidate evaluator, render the
actual seated pose and refusal state, and reevaluate against current
room readiness and design before sending. Spatial grid placement
must not be validated at an unrelated planar mechanical snap.
Preserve existing landing, three-axis grid, collision and server
admission semantics. Test socket pose parity on the published W17
niche mission, readiness, stock, invalid angles, and overlap. Keep
the ghost's input pose separate from its resolved display pose.

### 2026-12-14 W08/V01 reference detail parity

The Kinetic render-quality workflow (run [49349406119](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49349406119), renderer source `e053cc4ac7a79ce4617476d89861a98e5ec1cf86`) captured the ten art-bible references in Canvas and WebGL Low/Medium/High, plus High orbit. I inspected the actual PNG artifact. The rendering sources used by that artifact are unchanged on current main `0ba96f381b15305f9758b958d473e2f6ab95f3d1`.

The comparison found four parity gaps:

- The domino groove is part of the body geometry with the body material, so it reads as a plain face in WebGL; Canvas draws a dark groove and two end marks.
- Track fasteners and circuit terminals are merged into the part's body geometry/material. Canvas shows separate dark fastener heads, but the WebGL heads blend into the body and the AND gate lacks readable raised terminals.
- The 3D lever has a fixed upright fulcrum mount; the 2D Canvas renderer has only the axle, so the reference model loses its stand in the fallback view.
- The large pulley already shows its V-grooved rim in High orbit; preserve that profile. Crate planks/X, motor wheel hub/spokes, gear teeth, conveyor slats and upright hamster read correctly in the captured reference views.

**Implementation slice:** move domino grooves/end marks and the shared `modelFasteners` anchors into the separate mechanism-detail material, make circuit fasteners raised terminal posts, and draw the lever stand upright in Canvas without rotating it with the arm. Preserve physics rectangles, part transforms, material palette, LOD, all quality budgets, WebGL depth, audio and protocol. Do not add new catalogue kinds or change the simulation.

**Acceptance:** focused geometry and Canvas tests assert the domino groove/end marks, both track fasteners, two raised circuit posts, the pulley V profile and world-upright lever stand. Re-run the Kinetic render-quality workflow; inspect all ten Canvas/WebGL images and compare front plus orbit. Re-run Games, Pages, full editor/browser, audio and accessibility main checks, deploy, and verify the exact live release. Headless SwiftShader timings remain diagnostic, not physical FPS. Every new/changed handwritten code, test and workflow file stays at or below 100 lines.

**Result 2026-12-24:** rebased from draft #2190 and compared before and after on all ten parts. The four gaps are closed. Site feature texts stay as they are.
