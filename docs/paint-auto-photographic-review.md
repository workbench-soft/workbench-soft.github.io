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

This is independent session review and repeatable local browser evidence. Formal comparison with professional reference retouches, physical-device checks and integrated release acceptance remain separate.

## Reproduce

Install Playwright and Sharp in a temporary tools directory and install Playwright's Chromium. Build the site with `mise run build`. Then run the following with `PAINT_BROWSER_TOOLS` set to the tools directory and `PAINT_W07_OUTPUT` set to the evidence directory.

```sh
mise x -- node scripts/paint-browser-auto-photography.mjs --verify
```

The runner fetches only the pinned fixtures. To run entirely offline, set `PAINT_W07_ASSETS` to a directory containing those files. Browser requests stay on the editor origin and use GET only. The runner writes raw PNG pairs, references and metrics.
