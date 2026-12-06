# Real neural upscale acceptance

P09/P20/P22: the [real neural upscale workflow](../.github/workflows/paint-upscale-real.yml)
uses each shipped model (General v3, AnimeVideo v3 and Photo x4plus) with the actual compiled
React editor, model/runtime downloads, cache and worker. No model, runtime or worker is mocked.

Each model processes a public Penn-Fudan photo crop (64×48 to 128×96) and a transparent synthetic
fixture (64×48 to 256×192). The first run downloads and checks the pinned assets. The second reloads
the editor in the same browser context with non-loopback requests denied by Playwright, using cached
assets. The source project and undo/redo state must remain unchanged. The test independently
verifies the stored SHA-256 hashes and lengths of runtime assets and the model hash.

Artifacts preserve the exact photo fixture hash, browser version, provider/progress observations,
timings, reference, interpolation baseline and actual neural PNGs, with alpha error, MAE, RMSE and
PSNR. The reference is the original crop or authored illustration, resized to output dimensions.
Metrics compare RGB composited on white; alpha is checked separately against pixel-centred bilinear
interpolation. The MAE ≤45 and color range >40 bounds are provisional nondegeneracy sanity checks,
not a claim that the neural model universally beats interpolation. Review the actual outputs for
artifacts and record model-specific quality findings before final P09 acceptance.

This evidence excludes real GPU/VRAM exhaustion, large-image stress, SeedVR2, Gemini/Inpaint,
browser-wide network isolation and physical device acceptance. See the
[resource lifecycle evidence](paint-upscale-resources.md) for deterministic cleanup/fallback tests
and the [delivery register](paint-delivery-spec.md) for remaining mandatory requirements.

## First executed results (2026-12-05)

All six inference cases passed at revision `78e92e7` in [workflow 47496309320](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47496309320). The [recorded measurements](evidence/paint-upscale-real.json) preserve the actual job results. All three models fell back from GPU attempts to CPU on this runner; this is not physical GPU evidence. The synthetic image had higher PSNR with interpolation than any neural model. These checks prove execution and basic fidelity, not superiority or general professional quality. The PNG comparisons are available in the workflow artifacts for visual assessment. No P09 acceptance gate is waived.

The workflow also runs on matching pushes to `main`; optional pull request runs follow
`CHECKS_ON_BRANCHES`. Manual dispatch remains available. Main results and publication
are separate from the previously recorded six-case evidence.


## Actual output review and larger cached inference gate

Visual review of the PNG artifacts from workflow 47496309320 (General 15922183855, AnimeVideo 15922173975, Photo 15922373579), displayed at identical nearest-neighbor zoom against reference and interpolation:

- Photo crop: General and Photo produce sharper building and clothing edges, but exaggerate contrast and invent or smooth small textures. AnimeVideo is softer and has the highest neural PSNR in this one crop (24.07 dB versus interpolation 23.75 dB); that is not a general model ranking.
- Transparent illustration: all three neural outputs sharpen the thin white lines but introduce edge/color halos, especially at the overlapping rectangles. Interpolation preserves the reference more closely by PSNR (24.34 dB versus 23.07–23.59 dB). Alpha error remains within the existing one-unit gate.
- This is a limited artifact review, not independent professional acceptance. Keep interpolation available and avoid claiming any model is universally superior.

The additional General v3 case runs with cached assets and non-loopback requests denied: 320×240 input, 1280×960 output (1,228,800 pixels). It requires completion of more than one real inference tile, records provider/status, actual PNGs, fidelity, alpha and end-to-end time, and verifies unchanged source document/history. It samples Chromium process proportional set size at approximately 500 ms intervals without forcing GC during inference; baseline and final samples also record JS heap and DOM after GC. Report incomplete process samples explicitly. Sampled peak PSS is not an exact peak allocation or a GPU VRAM measurement. The 8M-pixel maximum, real GPU/OOM, cross-device and SeedVR2 requirements remain open. Record results from the exact main run; no success is implied by adding this case.
