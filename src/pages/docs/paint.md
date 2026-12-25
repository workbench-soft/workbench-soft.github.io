---
layout: ../../layouts/Guide.astro
title: Paint Studio guide
description: Draw, retouch and export images with Workbench Paint, including editable layers and local AI-assisted fill.
---

[Open Workbench Paint](/paint/).

## Draw and retouch

Open an image or start with a blank canvas. Choose the brush, pencil, eraser, line, rectangle, ellipse or arrow, then adjust the contextual properties. Use the clone stamp to copy pixels: hold Alt (Option on Mac) and click the source, then paint at the destination. The source ring follows the offset as you paint; feathering softens the copied edges.

Hold Shift for eight-direction strokes, 45-degree lines, squares or circles. Hold Ctrl (Command on Mac) to draw shapes around their center. Use the Text tool (T) to type multiline text, set its font, size, color, opacity, bold and italic.

## Retouch

The Retouch group holds Smudge, Spot healing, Healing brush, Clone stamp, Smoothing, Dodge and Burn. Each one sets its stroke with Size, Strength and Feather. Strength 0% leaves the image unchanged.

- **Spot healing** tap or paint over a small blemish, and Paint fills it from the area around it.
- **Healing brush and Clone stamp** press Set anchor and tap the source, or hold Alt (Option on Mac) and click it. Then paint over the spot to fix. Aligned keeps the distance to the source from one Healing brush stroke to the next.
- **Smudge, Smoothing, Dodge and Burn** drag to blend colors, soften fine texture, lighten or darken. Range limits Dodge and Burn to shadows, midtones or highlights.

Every stroke is one Undo step. The tools work with a mouse, a pen or a finger, and the buttons take Tab, Enter and Space.

## Select and transform

Select a rectangle or ellipse, or use the magic wand and smart foreground/background selection to isolate a raster object by color. Adjust the selection with Replace, Add or Subtract; the wand also supports Shift-add and Alt-subtract. Lift selected pixels into a separate layer to move them independently. Drag the selected pixels to move them; drag a corner handle to resize. Shift keeps proportions and Ctrl/Command resizes around the center.

Smart selection is color-based, not semantic object recognition. Existing raster lettering is still pixels: use a new editable text layer for typing. Automatic OCR and custom-font identification are not available.

## Smart selection and keyboard shortcuts

Smart selection can recognize an object or select foreground pixels. After a successful selection, Paint activates Move automatically so you can drag the result straight away. An existing unlocked object layer is selected and made movable; a locked object stays selected with an instruction to unlock it first.

The **?** button at the lower-right opens a non-modal shortcut reference above the editor. It lists tool keys, editing commands, canvas navigation and selection modifiers, plus the current tool's modifier hints. Escape closes it and returns focus to the help button; clicking elsewhere dismisses it. The reference stays separate from the properties panel so it does not consume workspace height.

Paint follows the language of your browser: English, Russian, German, French, Spanish, Chinese, Japanese, Korean or Norwegian. This guide uses the English names.

The drawing area works from the keyboard. Focus it, then move the target with the arrow keys, by one pixel with Shift. Enter clicks, or starts and ends a drag. Escape cancels it.

## Work with layers

Use the layer stack to select the active layer, change its order, hide or lock it, adjust opacity and choose blending. Undo and redo restore editing history. Save a layered project when you want to reopen it and continue editing; an ordinary image export flattens the visible result.

The dashed outline around the drawing area and **Drop images onto canvas** in the status bar identify the drop target even when a project is already open or restored. On a fresh blank canvas, **Drop images here** is also visible. Click it or press Enter to choose a photo; Escape dismisses the hint. The viewport highlights during a file drag and clears on drop or leave. Starting to draw or importing an image hides the hint. Drop image files directly onto the drawing area. Choose **New layer** to keep your current artwork or **Replace all** to open the dropped image at its own dimensions. A blank white or transparent single-layer canvas opens the image immediately without asking. Cancel leaves the artwork unchanged. Each successful image drop adds an Undo/Redo step. A full replacement starts a new Recent project with the dropped filename and retains the previous artwork in history. With several images, Replace all opens the first and adds the others as layers. Local photos can be opened at their original size up to 50 megapixels and 16384 pixels per side on capable browsers, including Nikon D850 JPEGs (8256 × 5504). An indeterminate loading indicator is shown while opening a photo. Larger photos may require more browser memory. Nikon RAW (NEF) is not supported by this import path. Shared rooms retain their existing size limits and accept one image at a time as a new layer, subject to editing permissions.

## Tilt Shift

Select a visible, unlocked raster layer in a local project. Open **Tilt Shift** in the sidebar and adjust the blur and the sharp band in the preview. Choose **Apply** to update the layer. **Undo** restores the previous pixels. Clear any active selection before opening the effect.

## Liquify

Select a visible, unlocked raster layer in a local project and open **Liquify** in the Retouch group or in the sidebar. Choose **Push**, **Pucker (shrink)**, **Bloat (enlarge)** or **Reconstruct (restore)**, set the brush size, strength and soft edge, then drag on the preview. **Show original** compares the result with the layer. **Apply** updates the layer as one undo step, and **Cancel** leaves it unchanged.

With the preview focused, the arrow keys move the brush and Shift moves it further. Space starts and ends a stroke, and Escape drops it. Plus, minus and zero zoom and fit the image. Liquify does not work in shared rooms yet.

## Color correction

In a local project, choose **Active layer / selection** (the default) or
**Whole visible composition** in the Color correction sidebar, then open the
panel. Layer correction requires a visible, unlocked layer. Composition
correction works on the blended visible artwork, including locked visible
layers, without modifying any source layer. Use Professional auto color correction for an editable
proposal or adjust exposure, light, color, curves, levels, HSL and grading
manually. While Auto analyzes, the same button becomes Cancel Auto analysis;
manual edits also cancel pending automatic changes. Auto shows its changed values
and switches the preview to After; if strength was zero, Auto restores 100%.
Auto can leave exposure unchanged to preserve deliberately bright or dark scenes.
Review the comparison and refine any suggested setting before applying it.
For backlit images, Auto can lift dark foreground shadows without raising the
bright background through global exposure. Auto can also reduce coherent warm,
cool, green or magenta casts, using sampled channel headroom to limit its color
adjustments.
The draft is active as soon as you open the panel. Compare Before and After or
set strength to zero to view the original. Apply saves an editable recipe;
Cancel leaves your artwork unchanged. Add, duplicate, reorder or remove
adjustments using the adjustment controls. Undo
and Redo restore both the artwork and its settings. Save a layered project
to retain the settings and original pixels. Image export includes the visible
corrections.

To deliberately turn saved adjustments into raster pixels, choose **Bake
adjustments** and confirm **Bake now**. Layer baking preserves the layer's
opacity and blend but rasterizes editable text. Composition baking combines
all layers into one raster layer and requires every layer to be visible and
unlocked. Undo restores the original editable layers and recipes.

Open White balance eyedropper to sample a neutral gray area on the original
preview, or enter its X and Y pixel coordinates and choose Sample neutral
gray. Open Scopes to compare preview-resolution histograms, waveform, RGB
parade, vectorscope and clipping before and after correction. Scopes and
sampling run locally without uploading the artwork. A selection can be used
for a layer adjustment, including feathered coverage. Whole-composition
adjustments ignore the selection. Color correction in shared rooms is not yet
available.

## Navigate the canvas

Pan from the empty workspace, with Space held, or with the middle mouse button. Zoom around the pointer with the wheel; use the wheel preference to choose zoom or pan. Fit and actual size return to useful views. On touch screens, use a two-finger pinch; the hand tool also supports arrow-key panning. Zoom changes the view, not the image resolution.

## Export

Use Export or Ctrl/Command+S to open the export dialog. Choose PNG, JPEG or WebP, enter the output dimensions or a preset, and keep the aspect ratio locked when desired. Choose quality for lossy formats and the appropriate background or transparency. JPEG does not preserve transparency. Save a layered project separately if you want to keep editing.

## Local inpainting and object removal

Select the unwanted region on an editable layer and choose Inpaint selection. Local repair (smooth, free) reconstructs smooth backgrounds; Local repair (texture, free) searches nearby texture and falls back to smooth repair when appropriate. Adjust edge blending for the selected area. Both options process pixels in the browser without image uploads, accounts or model downloads. They do not interpret text prompts or guarantee semantic reconstruction. Undo restores the original.

## AI upscaling

Choose AI upscale to enlarge the visible image. Select the Real-ESRGAN model appropriate to photographs, animation or general video imagery and the available 2× or 4× scale. The browser downloads the selected model on first use, then runs it locally in a worker, using WebGPU when supported and CPU otherwise. Large images may take time and memory.

Compare the result with Show original, save it as PNG, or explicitly choose Open as new image to replace the document with a flattened result. The original editable layers are not changed simply by generating or saving the preview. Neural upscaling can invent details; inspect the result before use.

## Saving and unsaved changes

Save project preserves the editable document and marks its current revision as saved. Image export does not replace the editable project or mark it saved. Opening or replacing an image, creating a new document, or leaving the page can warn about unsaved changes.

To continue after closing or reloading Paint, open **Recent files** in the toolbar and select your project. If local recovery was enabled, Paint opens the last recovery copy saved in that browser profile, including the edit history it captured. Download a project file with **Save project** to keep a separate copy or open the project in another browser.

Generate a before/after preview of the selected region first. Apply to commit the repair, or cancel (Escape) to keep the original and its history.

## Private Gemini generative fill (local launcher only)

Open the local Paint Studio launcher, select the region on an editable layer and open AI fill. Describe the replacement and submit. The tool sends cropped image context and a selection mask to the configured AI service, blends the generated result only inside the selected pixels, and records one undoable edit. Cancel if you no longer want the result; an old request cannot overwrite a changed document.

This feature needs an authenticated local runner with available quota. The public hosted editor does not have that runner access. Ordinary drawing and editing do not need AI. Avoid sending confidential images to the generation service without permission. The native floating-dialog fallback loads its drag adapter only when opened; if that optional module is unavailable, the dialog falls back to the native modal.
