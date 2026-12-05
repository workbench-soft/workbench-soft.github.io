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
