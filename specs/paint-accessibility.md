# Paint accessibility and mobile layout

Work record for W11 and requirement P21 of the
[Paint delivery specification](../docs/paint-delivery-spec.md). Issue
[#1482](https://github.com/workbench-soft/workbench-soft.github.io/issues/1482).

## One-pager

- **Problem** at 400% zoom the canvas is 0 px high and the tools can't be
  reached. 8 of the 10 canvas tools tried ignore the keyboard. Focus gets lost, field
  borders are too faint and forced colors hide the active tool.
- **Outcome** the editor works from the keyboard, at 400% zoom and in phone
  portrait and landscape, checked by browser scripts.
- **Current state** A01 to A09 are done.
- **Next** the checks that need a person.
- **Stays open** screen readers, real touch and stylus, and the manual WCAG 2.2
  AA sign-off need a person and devices.

## Scope and non-goals

- **In scope** what an automated browser can check: keyboard, focus, names,
  roles, status text, contrast, target size, reflow, forced colors, reduced
  motion and touch emulation. The color correction panel lines of P25.1, P25.3
  and P25.10 count too.
- **Out of scope** shared rooms in `src/paint/collaboration`, retouch options,
  the raster engine and recovery. Other sessions own those files.
- **Unchanged** pixels, history and file formats. The standalone page stays.

## Audit at `7051ad78`

Compiled editor in Chromium, with 12 states (the editor and its dialogs) at
1280x900, 640x450 (200%), 320x256 (400%), 390x844 and 844x390 with touch
emulation. Each gap below was reproduced.

### Gaps to close

- **Reflow** at 320x256 the page can't scroll. The canvas and the tool column
  are 0 px high, and 29 controls get focus while hidden (WCAG 1.4.10, 2.4.11).
- **Header** on both phone sizes it takes three rows, 160 px. In landscape that
  leaves 180 px of canvas. The design rules allow two rows.
- **Focus in scrolled dialogs** the dialog library focuses the first control
  without scrolling when Tab wraps. In Export, Upscale, Tilt Shift, Liquify and
  Color correction that control is off screen (2.4.11).
- **Lost focus** Undo, Redo, Move layer up and down, and Delete layer drop focus
  to the page when they disable themselves (2.4.3).
- **Contrast** field borders in the property panel are 1.55:1 against the panel.
  The canvas focus ring is 1.62:1 on a white image. Both need 3:1 (1.4.11).
- **Forced colors** the active tool and the active layer look like the others.
- **Touch size** with a coarse pointer, layer row buttons are 29x30, fields 34
  high, check rows 19, sliders 16 and tool buttons 43 wide. The design rules ask
  for 44.
- **Names and roles** the canvas area has a name and no role. The zoom button
  shows "84%" and is named "Actual size" (2.5.3). "Properties" and "Layers" look
  like headings without being ones (1.3.1).
- **Keyboard on the canvas** Fill, Eyedropper, Text, Magic wand, the shapes, the
  selections and the brushes do nothing from the keyboard. Only Smart select and
  Move do (2.1.1).
- **Status** Undo, Redo, zoom, layer order and selection commands change the
  image and announce no result.
- **Language** the palette is English only outside the Retouch group. Localized
  parts sit in an English page without a `lang` mark (3.1.2).

### Checked and sound

- axe reports no WCAG violation in the 12 states, apart from one target size
  failure that the 400% layout causes.
- Tab order follows the layout. Each focused control shows an indicator.
- Dialogs keep Tab inside, close on Escape and return focus to their button.
- With reduced motion no animation or transition runs in the 6 states tried.
- No state scrolls sideways at 320, 390, 640 or 844 px.

### Left for the coordinator

- **The rest of the editor text** about 55 labels, the tool guides and the status
  messages exist in English only. They need their own catalog slice.

## Tasks

- [x] A01: Reflow and header. Depends on: none. The page scrolls when the window
      is too short for the editor, with a usable canvas and tool strip. The
      header takes at most two rows on phones. Acceptance: at 320x256 each
      control can be reached and seen, and the canvas is at least 120 px high.
- [x] A02: Contrast and forced colors. Depends on: none. Field borders use the
      shared border token, the canvas ring has two tones, and pressed tools and
      the active layer show in forced colors. Acceptance: measured ratios of 3:1
      and a computed style difference.
- [x] A03: Touch targets. Depends on: A01. Each control of the editor and its
      dialogs is at least 44 px in both axes with a coarse pointer.
- [x] A04: Focus. Depends on: none. Dialogs scroll the focused control into view.
      A button that disables itself hands focus to its neighbor.
- [x] A05: Names, roles and headings. Depends on: none.
- [x] A06: Palette in nine languages with `lang` marks on localized parts.
      Depends on: A05. A test compares the catalogs, and checks that each
      visible label is part of its accessible name.
- [x] A07: Keyboard on the canvas. Depends on: A05. Arrow keys move a visible
      target, Enter clicks or starts and ends a drag, Escape cancels. It goes
      through the same path as the pointer, so pixels and history match.
      The stroke result takes priority over the cursor coordinates.
- [x] A08: Announce results of Undo, Redo, zoom, layer order and selection
      commands in nine languages. Depends on: A06.
      Undo and Redo take priority over autosave messages.
      Routine autosave stays visible. Failures and other recovery messages
      remain live announcements.
- [x] A09: Evidence. Depends on: A01 to A08. On 2026-12-25 the full browser suite
      passed in Chromium 134 on the compiled editor and on the standalone page,
      with the code of #2851. The guide names the keyboard and the languages.

## Decisions

- **Own checks** each interaction gets its own page and setup in
  `scripts/paint-browser-a11y-*.mjs`, run by `paint-browser-check.mjs`.
- **Design snapshot** pin `90568fb2` verifies. Newer source commits change the
  verifier and add an accordion, so this work needs no new pin.
- **Labels** results are browser emulation. They don't prove a device or a
  screen reader.

## Ownership

- Active ownership: `paint-spec-100` on the feature queue.

## Evidence

- **A01, 2026-12-24** `scripts/paint-browser-a11y-reflow.mjs` passes in Chromium
  134 on the compiled and the standalone editor. It covers 320x256, 480x180,
  640x450, 390x844 and 844x390. With the old styles it fails, since the canvas is
  0 px high at 320x256. At that size the header still takes four rows. The
  two-row limit is checked on the phone sizes only. The first version still took
  three rows at 360 px and with the wider fonts of Linux, where main failed. The
  labels now wrap inside their buttons, and the check covers 360x780.
- **A02, 2026-12-24** `scripts/paint-browser-a11y-contrast.mjs` and
  `scripts/paint-browser-a11y-forced-colors.mjs` pass in Chromium 134 on the
  compiled and the standalone editor. Each one fails with the old styles, where a
  field edge measures 1.55:1. The field check covers the property panel and the
  New, Export and Upscale dialogs. The standalone page has no New dialog.
- **A03, 2026-12-25** `scripts/paint-browser-a11y-touch.mjs` passes in Chromium
  134 on the compiled and the standalone editor at 390x844 and 844x390. It covers
  the editor with 13 dialogs in the compiled build and 4 in the standalone one,
  with each closed group opened. A checkbox counts
  with its label, since a tap on the label reaches it. Before the change it
  lists the layer buttons, sliders, fields and most of Color correction. Up to
  400 px the header shows the icon without the name, so it keeps two rows.
- **A04, 2026-12-25** `scripts/paint-browser-a11y-focus.mjs` passes in Chromium
  134 on the compiled editor. At 640x450 each dialog scrolls to the control that
  Tab reaches. Undo, Redo, Move layer up and down, and Delete layer hand keyboard
  focus to the nearest working button of their group. Before the change, Export
  hid its confirm button and Undo left the focus on the page. The standalone page
  keeps its old focus, since it goes away after W02.
- **A05, 2026-12-25** `scripts/paint-browser-a11y-names.mjs` passes in Chromium
  134 on the compiled and the standalone editor. Layers is a second level heading
  like the tool name, and Properties, Alignment and Selection sit one level below.
  The canvas area has the `application` role, since it handles its own keys.
  The zoom button is named "84%, actual size". Each other label was already part
  of its name.
- **A06, 2026-12-25** the palette is in the nine languages of `palette-copy*.ts`.
  `palette-copy.test.ts` compares the catalogs and found a Spanish label that was
  missing from its name. The palette, Color correction, Tilt Shift, Liquify and
  the localized retouch settings carry a `lang` mark. `verifyPaletteLanguage` passes
  in Chromium 134 for Russian, German, Japanese and a language Paint lacks. The
  rest of the page followed with U01 to U03.
- **A07, 2026-12-25** `src/paint/ui/install-canvas-keys.ts` sends the keys to the
  editor as pointer events. `verifyCanvasKeys` passes in Chromium 134: a brush
  stroke and a rectangle match the pixels of the same mouse path, each is one
  undo step, and Escape drops the drag. The other drag tools start and cancel,
  and Fill clicks once. Space with the arrows pans, as Move, Smart select and Hand
  keep their own keys. The compiled editor only: the standalone page still pans
  with the arrows.
- **A08, 2026-12-25** `verifySpokenResults` passes in Chromium 134 in English and
  Russian: Undo, Redo, Select all, Clear and Delete report in the status bar, and
  hidden live regions tell the zoom and the new place of a layer. The texts are in
  `result-copy.ts` in nine languages. A message without a translation is marked
  as English until U01. In a shared room Undo reports through the room status, so
  its text came with U03.
