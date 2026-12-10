# W08 / V01: adaptive 3D rendering quality

Status: implementation committed in PR #1001; full CI/build/browser/production gates BLOCKED by repository branch-check policy. Parent issue #386 remains open.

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
