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
pixels. A text layer, an active selection or a shared room blocks this effect.

The controls use the existing Paint panel and modal styling, range fields,
and status messages. Preview updates and Apply each expose their own state.

## Acceptance

- A high-frequency photo stays sharp inside the band and softens away from it.
- Position, width and angle move the band in the preview and applied output.
- Transparent pixels stay transparent. Cancel leaves history unchanged.
- Undo and Redo restore the matching pixels. Shared rooms stay read-only for
  this effect.

## Changes

### 2026-12-14

Add the Tilt Shift effect with a live preview and a single undoable apply.
