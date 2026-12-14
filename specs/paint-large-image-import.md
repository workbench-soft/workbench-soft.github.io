# Paint: full-resolution image import up to 500 megapixels

Status: required; full-resolution large-image editing is not implemented yet.
The import feedback slice does not raise the existing Canvas 2D admission limit.

## Contract

- Accept supported image files with positive, integral dimensions and at most
  500,000,000 pixels, inclusive, in portrait, landscape, square and very narrow
  panorama layouts. Do not impose the old 8192-pixel per-axis policy. Validate
  the actual format header and safe pixel count before decoding or allocation.
  Distinguish format, resource and storage errors from the pixel limit.
- Apply the same pipeline to Open, drag/drop and import as layer. Preserve
  original dimensions, alpha, orientation, color information and source bytes
  where supported; no silent resize or quality reduction. Retain the original
  document and history until a complete replacement or layer is committed.
- Show an accessible nonmodal loader immediately, before expensive work, and
  keep it visible through decode, tiling, persistence and application. Use
  indeterminate progress when work units are unknown, real completed units
  when known, and a reduced-motion text alternative. Support cancellation,
  retry, error cleanup and superseded-import ownership without stale results.
- Keep navigation, zoom, pan, scrolling, cancellation and responsive layouts
  interactive during import. Do not allow conflicting document mutation to
  corrupt the transaction. No expensive synchronous raster pass on the UI thread.

## Architecture and implementation slices

1. Add a validated header/format admission boundary with an inclusive 500 MP
   limit and a capability-aware decoder. Reject malformed, truncated and
   decompression-bomb inputs before allocating. Decoder paths must use bounded
   strips or tiles; a full-resolution HTMLImageElement, ImageData, WebGL texture
   or browser canvas is not a valid universal fallback.
2. Introduce one sparse tiled raster storage contract with logical dimensions,
   immutable source identity, tile coordinates, alpha and dirty bounds.
   Start with 512-pixel tiles and a measured device-adaptive working-set budget.
   Spill cold tiles and source data into browser-local persistent storage;
   handle insufficient quota without damaging the current document.
3. Decode, orient and color-convert in a worker; transfer bounded buffers and
   build a progressive multiresolution preview. Prioritize visible tiles and
   cancel stale requests. No second durable raster source of truth in React.
4. Replace document-sized display, overlay, mask, selection and snapshot
   allocations with viewport-sized projections and tile-backed operations.
   Maintain original-pixel coordinates for edits, hit tests, zoom and transforms.
   Support full-resolution layer imports, undo/redo, recovery and project reload.
5. Implement tiled compositing, tools, effects and streaming full-resolution
   export; preserve output pixels and metadata without assembling the entire
   document into one browser canvas. Keep old project formats readable.
6. Integrate shared-room asset admission, storage, patches and protocol limits
   separately. Until that path passes parity tests, distinguish shared-room
   capability restrictions from local imports and never silently downscale.
7. Remove the old 8 MP/8192-side admission only when the tiled path passes the
   corresponding feature gates. Update the public catalogs and guides when
   the verified capability actually ships.

## Acceptance

- Real PNG/JPEG/WebP fixtures as supported by their format: 8 MP, 24 MP, 48 MP,
  100 MP, 200 MP, 500 MP; 25,000 × 20,000, 20,000 × 25,000 and long panoramas.
  Exactly 500,000,000 pixels are admitted; 500,000,001 are rejected before
  decoding. Format-native dimension restrictions are reported separately.
- Verify all import entry points, first visible feedback before heavy work,
  cancellation at each stage, repeated import, stale worker replies, storage
  failure, corrupted files, transparent edges, orientation and exact source
  pixel readback at corners, tile boundaries and representative interiors.
- Measure peak resident memory, worker buffer count, storage growth, time to
  first preview, frame intervals and main-thread long tasks on desktop and
  constrained devices; target no import-related UI task over 50 ms.
- Verify pan, zoom, cancel and responsive reflow at 320, 390, 768 and 1280 CSS
  pixels, portrait/landscape, keyboard, screen reader and reduced motion.
- Exercise actual editing, layers, transforms, undo/redo, reload and
  full-resolution export with deterministic pixel and dimension assertions.
  Report browser/OS, actual memory budget and device limitations.
- Require passing main checks, actual hosted browser endurance, and a deployed
  production smoke test before marking the capability delivered.
