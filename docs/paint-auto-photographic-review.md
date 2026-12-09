# Paint Auto photographic review

The W07 calibration protects deliberate bright and dark treatments, keeps black depth in scenes with a defined black floor, and caps recovery at +0.3 EV in dark scenes with sufficient highlight headroom. Auto vibrance now checks sampled channels for new clipping at either end. The existing editable recipe and manual renderer remain the path for Apply.

## Corpus and method

The [browser runner](../scripts/paint-browser-auto-photography.mjs) loads ten sRGB cases into the compiled React editor. It saves the exact input, output and reference PNGs and records their measurements in [the evidence file](evidence/paint-auto-photographic-review.json). The cases cover two portrait subjects, an outdoor landscape, an indoor scene, mixed illumination, dusk, high-key, grayscale, saturated artwork and a dim pet photo.

The [fixture manifest](../scripts/paint-browser-auto-photography-fixtures.mjs) pins original source bytes by SHA-256. NASA supplied the Collins and Jemison portraits. Rachel Michetti and Stefan van der Walt dedicated the coffee and Chelsea photographs to the public domain. SpaceX released its dusk launch photograph into the public domain. Ted Wakabayashi released the Yosemite photograph into the public domain. The runner draws the artwork.

- [scikit-image fixture credits](https://scikit-image.org/docs/stable/api/skimage.data.html)
- [NASA Jemison portrait and licensing](https://commons.wikimedia.org/wiki/File:Mae_Carol_Jemison.jpg)
- [Yosemite photo and licensing](https://commons.wikimedia.org/wiki/File:Tunnel_view,_Yosemite.jpg)

The released source images provide a reference for deliberate exposure reductions and the spatial warm/cool perturbation. Grayscale and high-key transforms define their intended appearance before Auto runs. These references make the changes measurable and support a blind visual comparison. They do not provide commissioned professional retouches of the same test cases.

## Measured and reviewed results

| Scene                  | Baseline Auto RGB MAE | Calibrated Auto RGB MAE | Blind comparison |
| ---------------------- | --------------------: | ----------------------: | ---------------- |
| Daylight portrait      |                 10.42 |                    0.00 | Calibrated       |
| Dim portrait           |                 12.43 |                    4.59 | Calibrated       |
| Underexposed landscape |                 20.52 |                   13.53 | Calibrated       |
| Warm interior          |                  9.37 |                    0.00 | Calibrated       |
| Mixed illumination     |                 12.37 |                    2.85 | Calibrated       |
| Dusk                   |                  0.00 |                    0.00 | Tie              |
| Intentional high-key   |                 16.98 |                    0.00 | Tie              |
| Neutral grayscale      |                 12.48 |                    0.00 | Calibrated       |
| Saturated artwork      |                  0.00 |                    0.00 | Tie              |
| Dim pet                |                 14.50 |                   14.50 | Identical pixels |

A separate Codex session reviewed randomized A/B panels with the reference visible and settings and metrics withheld. The review favored the calibrated result in six cases, tied three, and marginally preferred the baseline on the pet photo. Its two outputs are byte-identical. The reviewer noted improved black separation in the daylight portrait, warm interior and grayscale, and better brightness in the dim portrait and landscape. The dim portrait, landscape and pet photo still differ visibly from their reference exposures.

Chromium 158.0.8127.0 reported zero newly clipped RGB channels across the calibrated corpus. The earlier calibration newly clipped dark channels in the underexposed landscape. Both runs verified unchanged alpha and exact decoded RGBA through preview, Apply, project reopen and PNG export. Each changing case also verified exact Undo/Redo, re-entered manual values and compared both saved recipes and rendered pixels.

The ten-case corpus passed on the published editor at `31a1ecc34e20920d682795c5755d059bdde4dcf5`. Each decoded before-and-after hash matched the local calibration. [Pages deployment and checks](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48330558063) and [browser quality](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48330558147) passed for that release.

## Professional comparison and recalibration

A separate session compared blinded input and Paint Auto images against the edits published by the PhotoFixAll studio. The studio's [portfolio](https://photofixall.com/portfolio/) and [image credits](https://photofixall.com/image-credits/) describe the source, the edits and the licensing for each reference. Interpret the comparison for global tone and color. The professional references also use masked skin smoothing, selective sharpening, synthetic HDR detail, local contrast, glow or vignette.

| Scene               | Prior Auto RGB MAE to edit | Revised Auto RGB MAE | Independent review                                                                                                                                                                                  |
| ------------------- | -------------------------: | -------------------: | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Monochrome portrait |                      16.44 |                13.03 | The reviewer favored the revised Auto. Cheek and lip tones separate more clearly. Blacks stay anchored and the image stays neutral. The reference retains stronger local texture and edge contrast. |
| Shaded facade       |                      26.96 |                26.96 | The reviewer slightly favored Auto. The porch is more legible without new clipping. The reference's bracket-fusion and local contrast give the facade a larger lift.                                |
| Golden-hour couple  |                      18.11 |                18.11 | The reviewer called a tie. Auto retains golden light and plausible skin. The warmer reference also uses deliberately stronger glow and vignette.                                                    |

The portrait had usable sampled highlight headroom and a spread of brighter midtones. Its 99th-percentile luminance missed the old absolute threshold. The revised Auto measures the separation between the 90th and 99th percentiles and proposes +0.3 EV for the portrait. The other twelve output pairs are byte-identical between versions. The independent camera holdout applies 0.57 linear gain to a separate grayscale photograph and checks recovery toward the original. Across both versions, the holdout moved from 29.80 to 27.45 mean RGB byte error. The [professional review evidence](evidence/paint-auto-professional-reference.json) retains metrics and pixel hashes.

### Professional reference credits

- [Woman (Imagicity 820)](<https://commons.wikimedia.org/wiki/File:Woman_(Imagicity_820).jpg>) by Graham Crumb / Imagicity.com. Reference edit by PhotoFixAll. [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
- [Henry G. Haussauer House, Amherst, New York](https://commons.wikimedia.org/wiki/File:Henry_G._Haussauer_House,_Amherst,_New_York_%E2%80%93_20200703.jpg) by Andre Carrotflower. Reference edit by PhotoFixAll. [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- [Wedding couple in sunset](https://commons.wikimedia.org/wiki/File:Wedding_couple_in_sunset.jpg) by Beercha. Reference edit by PhotoFixAll. [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/).
- [Camera](https://scikit-image.org/docs/stable/api/skimage.data.html#skimage.data.camera) by Lav Varshney. Comparison input dims the CC0 original.

## Reproduce

Install Playwright and Sharp in a temporary tools directory and install Playwright's Chromium. Build the site with `mise run build`. Then run the following with `PAINT_BROWSER_TOOLS` set to the tools directory and `PAINT_W07_OUTPUT` set to the evidence directory.

```sh
mise x -- node scripts/paint-browser-auto-photography.mjs --verify
```

The runner fetches only the pinned fixtures. To run entirely offline, set `PAINT_W07_ASSETS` to a directory containing those files. Browser requests stay on the editor origin and use GET only. The runner writes raw PNG pairs, references and metrics.

For the professional review, download the six portfolio images and the camera holdout named in the [professional fixture manifest](../scripts/paint-browser-auto-photography-professional.mjs). Set `PAINT_W07_ASSETS` to that folder. The runner checks the exact file digests before decoding and writes the local review images and measurements.

```sh
mise x -- node scripts/paint-browser-auto-photography.mjs --professional --verify
```
