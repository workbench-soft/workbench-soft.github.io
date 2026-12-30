# Paint in Firefox, Safari and Edge

The [engine workflow](../.github/workflows/paint-engines.yml) runs the function
checks of Paint in Firefox, WebKit and Edge on each push to main. It has 1 job
per browser. The [quality workflow](../.github/workflows/paint-browser.yml)
runs the same checks in Chromium, in 3 modes.

WebKit is the engine of Safari. Playwright builds it for Linux and Windows, so
these checks don't replace a run on a Mac or an iPhone.

## Run it

```sh
PAINT_BROWSER_ENGINE=webkit PAINT_BROWSER_DIST=1 PAINT_BROWSER_ROOT=dist-paint \
  mise x -- node scripts/paint-browser-check.mjs
```

`PAINT_BROWSER_ENGINE` takes `chromium`, `firefox`, `webkit` or `msedge`.
`PAINT_BROWSER_TOOLS` names the folder with Playwright 1.51.1 and axe-core. A
run in Firefox, WebKit or Edge goes on after a failed step and lists each one
at the end.

## Steps an engine skips

The log names each skip with its reason. The list is `chromiumOnly` in
`scripts/paint-browser-engine-steps.mjs`.

| Step                          | Skipped in      | Reason                                                       |
| ----------------------------- | --------------- | ------------------------------------------------------------ |
| `verifyPenAndTouch`           | Firefox, WebKit | Pen and touch input come from the Chromium DevTools protocol |
| `verifyTemporaryTouch`        | Firefox, WebKit | Same                                                         |
| `verifySharedTouch`           | Firefox, WebKit | Same                                                         |
| `verifyLiquifyPreviewDom`     | Firefox, WebKit | Same                                                         |
| `verifyLiquifyMountedPreview` | Firefox, WebKit | Same                                                         |

Edge is built on Chromium and runs each step.

## Parts of a step that differ

- **Mouse position** Firefox and WebKit cut it to whole pixels, so a stroke by
  keyboard and one by mouse aren't compared there.
- **Touch and mouse** the Firefox driver sends one or the other on a page. A
  page that needs both gets clicks.
- **Transformed text** WebKit can round a turned translucent layer after it
  reopens, see [Exact raster](../specs/paint-exact-raster.md). Its pixels are
  not compared there.
- **Private storage** the test window of WebKit rejects a Blob in IndexedDB and
  empties Cache Storage on a reload. The fixtures store an ArrayBuffer, as the
  editor does there, and the model cache check skips its reload.
- **Color scopes** WebKit on Linux rounds a large canvas on the graphics path and
  a small one in software. The fixture keeps each canvas in software, and the
  scopes are then exact in every browser.

Edge and Chromium run without the graphics card. On a PC with one, Edge 159
rounds a 50% layer on screen by 1 level (76 against 77) after Undo. Saved layers
are exact with and without it.

## Results on Linux

The first main run on the GitHub `ubuntu-24.04` runner, 2026-12-25
([run 51766677957](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/51766677957)):

| Browser            | Passed | Skipped | Failed |
| ------------------ | -----: | ------: | -----: |
| Firefox 135.0      |     95 |       5 |      0 |
| Edge 159.0.4402.72 |    100 |       0 |      0 |
| WebKit 18.4        |     95 |       5 |      0 |

## Defects found this way

- **Safari focus** a dialog opened by mouse gave the focus back to the page
  ([#2860](https://github.com/workbench-soft/workbench-soft.github.io/pull/2860)).
- **Firefox focus** Tab left a focused tool with 2 of its 36 px visible at 200%
  text (#2860 too).
- **Firefox and Safari upscale** Save PNG changed translucent colors by 2 levels
  ([#2862](https://github.com/workbench-soft/workbench-soft.github.io/pull/2862)).
- **Safari drags** a drag that left the canvas selected the text of the panels
  ([#2869](https://github.com/workbench-soft/workbench-soft.github.io/pull/2869)).
- **Safari panel** a long option let the side panel scroll sideways
  ([#2875](https://github.com/workbench-soft/workbench-soft.github.io/pull/2875)).
- **Firefox drag release** Firefox could click a panel control under the pointer
  while the canvas still owned the drag. The browser check releases a rectangle
  selection over another tool and verifies the tool stays unpressed.
  [Failing Firefox run](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/52625390219/job/162850077318).
