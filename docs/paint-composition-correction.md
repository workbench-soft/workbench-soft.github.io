# Paint P25: whole-composition rendering foundation

This checkpoint implements the post-composition renderer for the mandatory whole
visible composition target. The source for the adjustment is the already blended
visible layer stack, including each layer's own correction stack. It is not a
loop applying one recipe to every layer independently.

The renderer validates an ordered correction stack and document dimensions,
stages an independent result, uses the existing bounded 65,536-pixel region
scheduler, and checks a caller-supplied document revision guard before and
between tiles. Disabled records avoid pixel reads. The source layer canvases,
blend modes, alpha, history and current display are not modified.

This is an engine foundation, not a user-facing composition adjustment release.
It is intentionally not connected to the editor or generated optional renderer
yet: document-level history, project/recovery serialization, preview target
selection, export parity, and authorized shared editing must use the same
document adjustment state before Apply is exposed. Do not emulate a composition
correction by baking a merged raster or changing every individual layer.

The regression tests exercise the render ordering, correction of the resulting
RGBA, disabled records, invalid dimensions and stale-target cancellation. The
test surface is a controlled compositor fixture; browser blend-mode fidelity,
real-device timing and production acceptance remain open.
