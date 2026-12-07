# Paint P25: share corrected artwork

The explicitly negotiated v3 coordinator requests a version-three
source preview and consumes that exact version-bound consent ticket.
The upload dialog reports the layer and composition adjustment count
(including disabled records), selection mask count and estimated raw
mask storage. The estimate is conservative: identical assets can
deduplicate during staging. It describes assets, not HTTP framing or
Yjs metadata.

Previewing reads only document metadata and canvas dimensions. It does
not read pixels, hash masks or upload content. Capture consumes the
ticket once, checks the document revision and negotiated format, and
snapshots original raster pixels and cloned validated correction
recipes. Existing feathered alpha coverage and record ordering survive
the initializer and projection. Corrected pixels are not baked. The
source capture path rejects correction metadata in both legacy room
formats, including direct legacy capture and generation calls.

The version-aware source orchestration loads on demand from the existing
optional shared-v3-editor runtime. Legacy capture and checkpoint paths
retain their semantics; async checkpoint capture still requires the
same active editor lease and hold. No collaboration transport or Yjs
runtime enters the startup editor bundle.

Production v3 flags remain off. This increment prepares corrected
artwork for an explicitly opted-in room; it does not enable synchronized
raster edits, combined history or generation transitions. Live service
and independent device acceptance remain release gates.

## Verification

[CI 47804122057](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47804122057)
passed 1,722 tests in 401 suites, strict TypeScript, Astro, lint,
formatting, generated bundle parity and the React build. The Chromium
scenario captured the actual local editor, checked the legacy refusal,
restored the original pixels, disabled adjustments and exact feather
mask, and confirmed no local artwork mutation. Startup measures 89,674
compressed bytes; the optional runtime measures 4,846 bytes.
The largest changed source module is 94 lines.
