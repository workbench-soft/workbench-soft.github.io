# Paint W03: exact raster tools, selections and layers

Status: in progress. Extends P05, P06 and P07 of the
[Paint delivery specification](../docs/paint-delivery-spec.md).
Issue: [#1474](https://github.com/workbench-soft/workbench-soft.github.io/issues/1474).

## One-pager

- **Problem** translucent artwork changes color without an edit. In Chromium and Firefox a brush stroke shows one color and Undo then Redo shows another. In Firefox and WebKit a saved project reopens with different pixels.
- **Fix** draw each layer the same way in a small update and in a full redraw. Save project pixels with the exact PNG writer that autosave already uses.
- **How** a test edits translucent layers through the compiled editor in 3 engines and compares every channel with no tolerance.
- **Risks** a saved project is written after a short wait, so an edit during the wait must stay marked as unsaved.
- **Next** the acceptance on physical devices under W11 and W13.

## Scope and non-goals

- **In scope** raster tools, selections and masks, transforms, layers, their history, and the pixels of a saved project.
- **Out of scope** retouch tools (P26), shared rooms (P11 to P18), local recovery (P10), physical devices, stylus and touch hardware.

## Baseline and audit

Baseline: main `08947914`, compiled `dist-paint` build, Windows 11,
Playwright 1.51.1 with Chromium 134.0.6998.35, Firefox 135.0 and WebKit 18.4.
The fixture is a 120 x 100 document with 3 translucent layers that cover each alpha level.
A mismatch is written as pixels changed and the largest channel difference.

| Step                                                                             | Chromium    | Firefox     | WebKit      |
| -------------------------------------------------------------------------------- | ----------- | ----------- | ----------- |
| Brush, Redo                                                                      | 2764 px, 13 | 2649 px, 11 | exact       |
| Pencil, Redo                                                                     | 1554 px, 8  | 1472 px, 8  | exact       |
| Eraser, Redo                                                                     | 1864 px, 14 | 1814 px, 23 | exact       |
| Clone, Redo                                                                      | 1068 px, 14 | 1038 px, 12 | exact       |
| Brush in a soft selection, Redo                                                  | 4865 px, 17 | 4772 px, 13 | exact       |
| Fill in a soft selection, Redo                                                   | 2718 px, 4  | 2694 px, 4  | exact       |
| Move a layer, Redo                                                               | 3721 px, 43 | 3790 px, 18 | exact       |
| Shapes, clear, invert, copy, cut, opacity, blend, order, duplicate, delete, hide | exact       | exact       | exact       |
| Save a project and reopen it                                                     | exact       | 7556 px, 64 | 6965 px, 37 |

Two causes explain each mismatch:

- **Cropped layer draw** a gesture redraws its changed region with the cropped form of `drawImage`. Chromium and Firefox round a Normal layer below 100% opacity differently there than in a whole-layer draw. A probe over 65,536 color and alpha pairs differs by up to 21 levels in Chromium and 25 in Firefox. The other 15 blend modes are exact.
- **Browser PNG writer** a saved project uses the browser's own PNG writer and reader. Over the same pairs they change 81,543 channels in Firefox and 95,388 in WebKit. Reading pixels and writing them back as straight RGBA is exact in all 3 engines.

The final acceptance row for P07 named the Firefox drift and a WebKit composite
difference from [#1490](https://github.com/workbench-soft/workbench-soft.github.io/pull/1490).
Autosave and the WebKit redraw were repaired later. The table shows what is left.

## Target behavior

- Undo, Redo and a full redraw MUST show the same RGBA values as the gesture that made them.
- A project saved by Paint MUST reopen with the same RGBA values in Chromium, Firefox and WebKit, including the retained original of a transformed layer.
- Projects saved by older versions MUST still open. Older versions of Paint MUST be able to open new files.
- Saving MUST show that it is running. A failed save MUST keep the project marked as unsaved.

## Design and decisions

- **Whole-layer draw** the dirty region stays a clip and each layer is drawn whole inside it, in every browser. WebKit already works this way. On 3200 x 2400 and 8256 x 5504 canvases the median cost of a 90 px update was not higher than the crop. Turned down: a wider tolerance in tests, since it hides the drift.
- **Exact PNG writer** the portable file keeps its format and version. Only the PNG bytes come from `export-rgba-png`, which any PNG reader opens. The reader takes the straight rows when it finds that layout and falls back to the browser otherwise.
- **Imported pictures** a PNG made by another app is still decoded by the browser. Canvas stores premultiplied color, so a translucent pixel is rounded once on import. This is an engine limit of 2D Canvas.
- **Rotated layers in WebKit** WebKit 18.4 can store color above alpha when it smooths a rotated translucent layer. Neither `getImageData` nor a PNG can hold such a pixel. The audit project with one layer turned by 15 degrees reopens with 270 of 12,000 pixels changed. The check detects this and compares only moves there. Chromium and Firefox are exact.
- **Merge down** 8-bit Canvas rounds each blend once, so merging translucent layers above other layers can round differently from the live stack. This is the same engine limit. Undo restores both layers exactly.

### Calculated pixels

The check paints known pixels and compares them with the W3C blend formulas and the geometry of each tool. The unit is one level of 255, on premultiplied channels, since a canvas stores and rounds those.

- **Blend modes** all 16 modes at 100% and 60% opacity stay within 3.5 levels, on opaque and on translucent layers. Color dodge, Color burn and Hue are steep for faint colors. A pixel there may also move by what half a level of its stored input changes in the formula.
- **Tools** the feathered brush and the eraser stay within 3 levels. The brush, the fill and Clear in a soft selection stay within 7, since a browser approximates the Gaussian of the soft edge on both axes.
- **Same limits in each engine** Chromium 134, Firefox 135 and WebKit 18.4 share the limits above. Firefox can store a premultiplied input a full level off, where the others round to half a level, so its allowance for steep modes uses a full level.
- **Exact input** the known pixels reach the editor as a PNG in Paint's own layout. A PNG from `toDataURL` rounded them twice in Firefox and WebKit.
- **Whole pointer positions** Firefox and WebKit cut a pointer position to whole pixels. The strokes move in 5 steps, so each point is whole. In 8 steps the line was up to 1 px off.
- **Sensitivity** in each engine, the painted pixels break the limits when the formulas get a stroke opacity 3 points off, a Feather of 7 or 9 px in place of 8, no selection mask, or a layer opacity of 64% in place of 60%. A few single modes stay inside, such as Soft light at 64%, but the run as a whole fails.
- **Pencil and Clone stamp** they stay within the same 3 levels, and measure 2.5 at most. The pencil is 3 px wide at most. The Clone stamp copies the original pixels, so a stroke over its own source does not copy a copy.
- **Shapes** a browser smooths the edge of a shape its own way, so the check has 2 rules. A pixel away from an edge stays within 3 levels. A pixel on the edge may be off by 25% of what the shape changes there, and the whole edge by 5% on average.
- **Why the edge is wider** Chromium 134 and Firefox 135 are up to 20% off on one pixel and up to 3.6% on average. WebKit 18.4 gives the numbers of Chromium on Linux, and on Windows it is 4.1% and 1.3% off. A plain canvas in the same browser shows such errors too, so the cause is the browser.
- **Wrong results** each run compares the same painted pixels with a wrong opacity, offset, width, feather or shape size, and each must break a limit. An opacity 3 points off gives 6.8 levels or more. A shape 1 px off is wrong by 50% or more on an edge pixel. The 2 px arrow leaves out the opacity, since its pen covers no pixel block whole.
- **WebKit on Windows** Hue at 60% is 17 levels off there, on main too. CI runs WebKit on Linux, where the blend modes pass. Safari on a Mac has not been measured.

### Text layers

The check adds a two-line text in bold italic, and then changes its words, moves
it back from the right edge, turns it, narrows it, changes its opacity and blend, duplicates
it and paints on it. That is 11 steps on translucent layers.

- **History** each step matches on Undo and Redo, and the whole history again in both directions.
- **Reopening** after each step the project is saved and opened. The picture, the file saved again and the next move are the same. The words stay editable until the brush turns them into pixels.
- **First text** its shape equals the same words drawn by a plain canvas.
- **WebKit on Windows** it smooths each color channel of a letter on its own, so color can pass alpha. Neither `getImageData` nor a PNG can hold that, and 615 of 12,000 pixels changed after reopening. A probe finds this and skips the reopening there. Only Playwright ships WebKit for Windows. Safari on a Mac has not been measured.

## Acceptance and verification

- `node scripts/paint-browser-exact-raster.mjs <engine>` passes in `chromium`, `firefox` and `webkit` against the compiled build with a zero tolerance.
- The Chromium, Firefox and WebKit cold restart jobs run the same check on main. The three-mode job stays without it, since that job already uses about 9 of its 10 minutes.
- Unit tests, type check, lint and the engine bundle budget pass.
- Physical devices, staging and independent review stay open under W11 and W13.

## Implementation checklist

- [x] X01: a gesture and a full redraw give the same pixels. Depends on: none. Paths: `src/paint/engine/layer-compositor.ts`, compositor tests. Acceptance: the Redo rows above are exact in 3 engines. State: implemented, main checks pending. Evidence: 21 steps match with zero tolerance in Chromium 134, Firefox 135 and WebKit 18.4 on Windows.
- [x] X02: a saved project reopens with the same pixels. Depends on: the W04 claim on `project-*.ts`. Paths: `project-format.ts`, `project-commands.ts`, `project-retained-png.ts`, `raster-transform-storage.ts`, `project-save.ts`. Acceptance: the save row is exact in 3 engines, and an edit during a save stays unsaved. State: implemented, main checks pending. Evidence: `paint-browser-exact-raster.mjs` and `paint-browser-cold-restart.mjs` pass in Chromium 134, Firefox 135 and WebKit 18.4 on Windows on 2026-12-24. A rotated layer in WebKit stays open, see "Design and decisions".
- [x] X03: the exact check runs in CI in 3 engines. Depends on: X01. Paths: `scripts/paint-browser-exact-*.mjs`, `paint-browser.yml`, `paint-firefox-recovery.yml`. Acceptance: the check fails on the baseline and passes after X01. State: implemented, main checks pending. Evidence: the baseline audit above and the X01 runs.
- [x] X04: tool, soft selection and blend results match an independent calculation. Depends on: X03. Paths: `scripts/paint-browser-exact-*.mjs`. Acceptance: expected values come from the compositing formulas, not from the browser. State: implemented for Chromium, main checks pending. Evidence: `paint-browser-exact-calculated.mjs` passes 3 runs of 3 in Chromium 159 on Linux on 2026-12-24. See "Calculated pixels". Firefox and WebKit are open.
- [x] X05: repeated transforms keep the original pixels. Depends on: X03. Paths: `scripts/paint-browser-exact-*.mjs`, transform modules when a gap appears. Acceptance: many small moves equal one move, and a resize or rotation after others samples the original raster once. State: implemented for Chromium, main checks pending. Evidence: `paint-browser-exact-transforms.mjs` passes with zero tolerance, 3 runs of 3 in Chromium 159 on Linux on 2026-12-24. 10 moves of 1 px equal one of 10 px. A block moved past the edge, or shrunk from 40 x 30 to 10 x 10 px, comes back whole. Turns, a move and a resize equal one draw of the original with the product of their matrices. No gap appeared, so no transform module changed. With the retained original removed from a copy of the built editor, the check fails. Firefox and WebKit are open.
- [x] X06: repeated transforms keep the original pixels in Firefox and WebKit. Depends on: X05. Paths: `scripts/paint-browser-exact-*.mjs`. Acceptance: `paint-browser-exact-transforms.mjs` runs in the Firefox and WebKit cold restart jobs with zero tolerance. A step an engine can't repeat is detected by a probe and named in the log. State: implemented, main checks pending. Evidence: the check passes with zero tolerance in Firefox 135 and WebKit 18.4 in a [branch run](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/51568211095) on 2026-12-24. No step needed a probe.
- [x] X07: tool, soft selection and blend results match the formulas in Firefox and WebKit. Depends on: X04. Paths: `scripts/paint-browser-exact-*.mjs`. Acceptance: the limits are measured in each engine, with the reason for each one that is wider than Chromium's. A wrong opacity, soft edge or mask still fails there. State: implemented, main checks pending. Evidence: the same [branch run](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/51568211095) passes in Chromium 134, Firefox 135 and WebKit 18.4 with the Chromium limits. Only the input allowance of Firefox is wider, see "Calculated pixels".
- [x] X08: the soft edge of a selection has the same width in each browser. Depends on: none. Paths: `src/paint/engine/mask-feather.ts`. Acceptance: the blur that Paint uses without canvas filters follows a Gaussian of the chosen Feather, as canvas `blur()` does. State: implemented, main checks pending. Evidence: `mask-feather-spread.test.ts` fails before the change and passes after it for a Feather of 2 to 32 px. In the pinned WebKit 18.4, the largest error of Clear in a soft selection fell from 9.7 to 2.9 levels in a [measuring run](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/51567495249). Found while measuring X07.
- [x] X09: the pencil, the shapes and the Clone stamp match calculated pixels in 3 engines. Depends on: X04, X07. Paths: `scripts/paint-browser-exact-*.mjs`. State: verified. Merged in [#2808](https://github.com/workbench-soft/workbench-soft.github.io/pull/2808). The 3 cold restart jobs pass on [main](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/51745447801) on 2026-12-25. Evidence: the check passes in Chromium 134, Firefox 135 and WebKit 18.4 on Linux in a [branch run](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/51741948017) on 2026-12-25, without the ellipse outline. With it, the check fails before X10 and passes after it on Windows in Chromium and Firefox. WebKit on Windows passes with the blend modes left out, see "Calculated pixels". Acceptance:
  - X09a: the pencil at 2 sizes, 1 of them above its 3 px cap, matches a round stroke of that width.
  - X09b: the line, the arrow, and the filled and outlined rectangle and ellipse match the share of each pixel that their geometry covers.
  - X09c: the Clone stamp matches the original pixels at the sampled offset, with a transparent area past the edge of the layer and with a stroke that crosses its own source.
  - X09d: each run also compares the painted pixels with a wrong opacity, offset, width or shape size, and fails unless each one breaks the limit.
  - X09e: the limits are measured in Chromium, Firefox and WebKit, with the reason for each one wider than the limit of the other tools.
- [x] X10: the outline of an ellipse has no pale spots. Depends on: none. Paths: `src/paint/engine/drawing-paths.ts`. Acceptance: each pixel that lies whole inside the line has the full color in 3 engines. State: verified. Merged in [#2827](https://github.com/workbench-soft/workbench-soft.github.io/pull/2827). The 3 cold restart jobs pass on [main](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/51745447801) on 2026-12-25. Evidence: a new case of `drawing-paths.test.ts` fails before the change and passes after it. On the compiled build, the largest error inside a 6 px outline at 50% opacity fell from 19.4 to 1.7 levels in Chromium 134. Firefox 135 is 2.3 levels off and WebKit 18.4 on Windows 1.4. Found while measuring X09.
- [x] X11: text layers keep exact pixels through Undo, Redo, save and reopen. Depends on: X02, X03. Paths: `scripts/paint-browser-exact-text*.mjs`. Acceptance: 11 text steps match with zero tolerance in 3 engines. State: implemented, main checks pending. Evidence: Chromium 134, Firefox 135 and WebKit 18.4 pass on Linux on 2026-12-25, in the Playwright 1.51.1 image. For WebKit on Windows see "Text layers".

## Continuation

- Updated: 2026-12-25. Baseline: `workbench-soft.github.io` at `eb45f833`.
- Active ownership: none.
- Next: physical devices, under W11 and W13.
- Blockers: none.

## Changes

### 2026-12-25 X09

- The pencil, 7 shapes and 2 Clone stamp strokes are compared with calculated pixels in 3 engines. The check found the pale spots of X10.

### 2026-12-25 X09 plan

- The pencil, shapes and Clone stamp get the calculated comparison that the brush, eraser and fill have. The browser draws a shape with its own edge smoothing, so its expected edge is the exact area a shape covers in a pixel. The check stays in the raster step of the cold restart jobs.

### 2026-12-25 X10

- Paint drew the outline of an ellipse as 256 short lines. Chromium and Firefox leave pale spots where some of those lines meet. On 340 random ellipses in Chromium, 148 had spots, and the palest pixel kept 65% of the color. The browser's own ellipse had none, so the outline uses it. A filled ellipse has no such spots and stays as it was.

### 2026-12-24 X06 and X07

- Repeated transforms, blend modes and tools are checked against calculated pixels in Firefox and WebKit too. The first measurements were off because of the test's own input and pointer steps, not the editor. The one editor defect became X08.

### 2026-12-24 X08

- WebKit 18.4 has no canvas blur, so Paint blurs the mask itself with 3 box passes. Each had the full radius, which spread a Feather of 8 px like 8.5 px and one of 2 px like 2.4 px. The last 2 passes are now 1 px smaller. At a Feather of 8 px, the calculated error of a soft square falls from 9.9 to 3.3 levels. A Feather of 1 px stays rough at up to 20 levels, since a box can't be narrower than a pixel.

### 2026-12-24 X06 and X07 plan

- Split the open Firefox and WebKit part of X04 and X05 into X06 and X07.

### 2026-12-24 X05

- Repeated moves, turns and resizes are checked against the original raster in Chromium. No editor code changed.

### 2026-12-24 X04

- Blend modes, brush, eraser, fill and Clear are compared with calculated pixels in Chromium. No editor code changed.

### 2026-12-24 X02

- A saved project uses the exact PNG writer of autosave. Saving is now asynchronous and marks only the captured state as saved.

### 2026-12-23 W03 audit

- Audited P05 to P07 in the compiled editor in 3 engines and planned X01 to X05. The Jira project was not reachable from this session, so no ticket key exists.
