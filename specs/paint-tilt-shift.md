# Paint Tilt Shift

## One-pager

Tilt Shift simulates shallow depth of field on a visible, unlocked raster layer
in a local Paint project. A sharp band separates two areas of soft blur.

## Flow

1. Open **Tilt Shift** in the Paint sidebar.
2. Adjust blur, focus position, focus width and angle in the preview.
3. Apply the effect to the chosen layer or cancel to return to the artwork.
   **Undo** restores the previous pixels in one step.

## Design

The preview renders from a bounded copy. Apply renders into a new layer canvas
and commits only while the captured document and layer are current. Original
layer alpha is preserved. Existing color corrections render on top of the new
pixels. A text layer or an active selection blocks this effect. So does a shared
room, apart from a version 3 room, where Apply saves one layer result. Version 3
rooms are off in production.

The controls use the existing Paint panel and modal styling, range fields,
and status messages. Preview updates and Apply each expose their own state.

## Acceptance

- A high-frequency photo stays sharp inside the band and softens away from it.
- Position, width and angle move the band in the preview and applied output.
- Transparent pixels stay transparent. Cancel leaves history unchanged.
- Undo and Redo restore the matching pixels. Rooms before version 3 refuse this
  effect with a reason.

## Browser evidence

The [browser check](../scripts/paint-browser-tilt-shift.mjs) runs on main in the
[picture workflow](../.github/workflows/paint-pictures.yml). It opens a 480 x 320
crop of a [public domain photo of Yosemite](https://commons.wikimedia.org/wiki/File:Tunnel_view,_Yosemite.jpg)
by Ted Wakabayashi, with a clear strip and a half-clear strip added. The place
of the band is worked out from the settings, apart from Paint's own code.

| Blur | Position | Width | Angle | Fine detail left outside the band |
| ---- | -------- | ----- | ----- | --------------------------------- |
| 60   | 50       | 25    | 0     | 3.9%                              |
| 60   | 75       | 40    | 0     | 3.4%                              |
| 60   | 30       | 20    | 90    | 3.9%                              |
| 100  | 50       | 20    | 35    | 2.8%                              |

- **Sharp band** each byte inside it is unchanged, in the preview and after Apply.
- **Alpha** each pixel keeps its alpha.
- **History** Cancel changes no byte and adds no step. Apply is one step, and
  Undo and Redo are exact.
- **Refusals** a selection and a version 2 room each show their reason, and no
  write goes to the room.

Checked with Chromium 134 on Windows 11 on 2026-12-25. The 4 results look right
in my own look at them. Phones and other browsers aren't part of this check.

## Changes

### 2026-12-25

- Add the browser check. It found no defect.
- Save the effect in version 3 rooms, off in production.

### 2026-12-14

Add the Tilt Shift effect with a live preview and a single undoable apply.
