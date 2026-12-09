# Paint P25 rendered reference regressions

This is the initial synthetic reference subset for P25.4/P25.7/P25.10, not
professional photographic acceptance. All inputs are procedural sRGB byte
arrays; no third-party images, model downloads or network requests are needed.

Run `pnpm exec vitest run src/paint/color-correction-reference.test.ts` with
the repository's pinned toolchain. The fixtures use the production Auto
engine, version-two recipe and complete CPU raster renderer. The reference
ramps are chosen independently of the proposal. The grayscale error is mean
absolute RGB byte error. Relative chroma is the pixel mean of
(max linear RGB - min linear RGB) / max(1e-12, sum linear RGB); it isolates
color spread from uniform exposure gain. Neither metric is a perceptual
color-difference standard or an aesthetic score.

## Initial results (2026-12-07)

| Synthetic input               | Source metric | Previous Auto | Updated Auto |
| ----------------------------- | ------------: | ------------: | -----------: |
| Underexposed ramp, byte error |        22.500 |         9.441 |        9.441 |
| Overexposed ramp, byte error  |        37.500 |        14.695 |       14.695 |
| Warm cast, relative chroma    |      0.087307 |      0.083601 |     0.081729 |
| Cool cast, relative chroma    |      0.087307 |      0.083536 |     0.081729 |
| Green cast, relative chroma   |      0.074099 |      0.074099 |     0.074099 |
| Magenta cast, relative chroma |      0.075514 |      0.075547 |     0.073794 |

Both exposure ramps retain neutral RGB and introduce no black/white clipping.
Green is unchanged at byte precision, not claimed to improve. The mixed
neutral-light fixture no longer gets Vibrance +5, while the colorful fixture
still does. A balanced chart with three skin-like patches preserves every
byte instead of changing the red/blue values by one byte in each patch.
Low-key and balanced grayscale fixtures remain exactly unchanged. The
feathered-mask fixture checks input immutability, excluded RGB, alpha and
byte-exact equality with the same manual basic parameters.

The previous producer fails three of the five new tests; the updated
producer passes all five with the complete raster module and dependencies.
This was verified in an isolated Node 22.16.0 harness executing the same
test functions with Node assertions in place of Vitest, after strict
TypeScript 5.8.3 compilation. Hosted pinned Vitest/browser checks remain
separate. A local checkout was unavailable (DNS).

## Calibrated Auto balance (2026-12-09)

The earlier absolute-difference formula could leave the green reference
unchanged. Relative channel-gain calibration now uses the existing renderer's
temperature and tint units. The permanent reference test requires at least
20% reduction in relative chroma for each of the four cast ramps, no newly
clipped RGB channels and identical alpha. Separate tests cover rare bright
channels that receive positive gain, bright channels that lose gain, and
excluded or transparent highlights. The prior measurements above remain
historical; record current hosted results before claiming verification.

## Highlight detail and Auto vibrance

The same admitted Auto sample checks whether Vibrance +5 would turn a
previously unclipped channel into 255 in the manual renderer. In the
rare-highlight fixture, the red channel stays at 254 and the automatic
vibrance step is skipped. Excluding the pixel with a selection preserves
the normal vibrance proposal. Explicit manual vibrance remains available.

## Remaining reference acceptance

Extend the corpus with licensed real portraits and landscapes, indoor and
mixed lighting, night and high-key scenes, saturated artwork and varied
profiles. Preserve actual before/after image artifacts and compare against
independently authored professional edits; record visual review, hue and
skin-tone fidelity, clipping and supported color management. These synthetic
ramps and patches are not evidence of portrait-quality correction, physical
device latency or a completed P25.

## Manual tagged profile roundtrip

The browser suite opens a procedural 4×2 RGBA PNG with a Little CMS 2.19
ICC profile. The profile uses D65 white, Display P3 primaries and a 2.2
gamma. A control PNG uses the same bytes without a profile. The opaque
reference row comes from Little CMS relative-colorimetric conversion to
sRGB. The browser must agree within one RGB byte per channel, including
an out-of-gamut red patch that clips. Alpha must match exactly for every
pixel, including two half-transparent pixels and one transparent pixel.

Chromium 134.0.6998.35 reproduced all 32 RGBA bytes from the manual +0.5 EV
preview after Apply, Redo, project reopen and exported PNG decode. Undo
restored the source, and the saved layer raster stayed byte-identical.
Firefox 135 with tagged-image color management enabled matched the ICC
reference. With browser-native persistence and export, four translucent RGB
bytes shifted by 2. Alpha and opaque channels stayed exact.

The retained-source and straight-RGBA encoder follow-up preserves the fixture
bit for bit in portable project saves and local recovery. Chromium 134 and
Firefox 135 then matched every preview byte in the applied canvas, the
recovered and reopened projects, and the downloaded sRGB PNG.

The layer fixture imports the same source into 4×2, 8×4 and 2×1 documents.
It checks exact source bytes in each saved project, reopen and local recovery.
Padded and downscaled sources retain their separate affine projection.
Apply keeps the archived source, while explicit Bake replaces the raster.
Undo restores its exact source bytes.

The still JPEG and WebP fixtures use the same custom ICC profile. The JPEG
oracle comes from independently decoding its compressed source with Pillow
before applying the Little CMS transform. Chromium 134 and managed-color
Firefox 135 matched both opaque rows within two RGB bytes per channel and
retained exact alpha. Both browsers preserved the source bytes and the corrected
32-byte working raster through save, reopen and local recovery. Downloaded
sRGB PNGs matched the corrected pixels and omitted the original-file chunk.
Replacing the original-file payload with invalid source bytes left ordinary
PNG decoding unchanged.

WebKitGTK 27.2 matched the PNG and JPEG ICC references. Its WebP fixture
matched the untagged control, so that engine uses Paint's sRGB working fallback
for this profile. The original tagged WebP survives intact. Before the bounded
archive decoder, WebKit's PNG decode-to-Canvas path shifted two half-transparent
RGB bytes by 2 on project reopen. Restoring the checked raw carrier scanlines
preserves all working bytes. The browser tests validate output PNG chunk
checksums and compare raw decompressed straight RGBA with the preview. WebKit's
ordinary re-import of a flattened PNG can still round translucent display bytes.
