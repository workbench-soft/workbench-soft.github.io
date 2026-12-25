# Paint on an Android phone

The check opens a built Paint in one tab of Chrome on a phone on USB. It sends
strokes through Android's own input. The phone loads the page from this PC over
the cable.

## Run it

Unlock the phone, leave it alone for 3 minutes and build Paint first:

```powershell
$env:PAINT_BROWSER_DIST = '1'
$env:PAINT_BROWSER_ROOT = 'dist-paint'
$env:PAINT_BROWSER_TOOLS = '<folder with playwright and axe-core>'
mise x -- node scripts/paint-android-check.mjs
```

- **Your tabs** the check connects to its own tab only and closes it at the end.
- **Another app in front** stops the check before the next touch.
- **A hand on the glass** is counted by the touch sensor, and a failed check
  names it. The check keeps the number of touches, not their place.
- **One part** `PAINT_ANDROID_STEPS=strokes,speed` runs only those parts. The
  parts are `strokes`, `recovery`, `access`, `speed` and `upscale`.
- **Record** `PAINT_ANDROID_EVIDENCE=<file>` saves the numbers as JSON.

## Result (2026-12-25)

Pixel 11 Pro XL, Android 17, Chrome 159, main `48dcd83f` with the heading fix
below. All parts passed in one run.

- **Strokes** a finger arrives as `touch` and a stylus event as `pen`. Undo
  restores each pixel. 2 fingers zoom and leave the picture alone.
- **Recovery** the picture, Undo and Redo come back after a reload, a killed tab
  and a stroke without connection. With a full storage Paint says "Local
  autosave failed. Save a project file to keep your work."
- **Accessibility** 7 views pass the axe rules. Each target is at least 44 px,
  and the page doesn't scroll sideways.
- **Upscale** 320×240 to 1280×960 px runs on the phone's graphics chip in 14.8 s.
  The first run took 17.4 s with the model download over the cable.

A finger draws 5 strokes on a 4000×2000 photo. The delay runs from Android's
event to the painted frame:

| Run                     | Delay, median | Delay, 95% | Frame, median | Frame, 95% |
| ----------------------- | ------------- | ---------- | ------------- | ---------- |
| Fresh tab               | 11.7 ms       | 15.4 ms    | 8.3 ms        | 16.7 ms    |
| After the other 3 parts | 11.8 ms       | 85.8 ms    | 8.4 ms        | 41.8 ms    |

The second run had other checks at work on the PC and the phone. The cause of
its slow frames is unknown.

## What the check found

- **Heading** the editor had no main heading for a screen reader. The name in
  the header is one now.
- **Undo at 8 megapixels** goes back 3 steps. The history holds 96 MiB, as in the
  [endurance check](paint-editor-endurance.md).

## Not covered

- **Real stylus** Android's own command makes the pen event. No pen touched the
  glass, so pressure and palm contact are open.
- **Full storage** the page gets the browser's own error for each write. The
  phone's storage was not filled.
- **Screen reader, iPhone and other phones** were not tried.
