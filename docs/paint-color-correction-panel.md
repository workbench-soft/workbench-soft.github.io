# Paint P25 correction panel

This React panel implements the draft-side controls for P25.1–P25.5. Its editor
session contract accepts a target name, a bounded original layer preview, a
versioned initial recipe and apply/cancel callbacks. The editor must own full
resolution rendering, authorization, revision checks and durable persistence
before the panel is mounted in the editor. No production trigger is exposed by
this slice, and it must not be reported as a usable editor feature yet.

The panel uses the same validated recipes and deterministic renderer as the
engine. Manual numeric inputs, native keyboard-operable sliders, lock controls
and resets cover light, color and strength. Curves expose numeric control points
and a graph; levels, eight HSL bands and four grading zones expose numeric
equivalents. Auto uses the actual captured original preview, changes ordinary
settings, preserves locked basic values and advanced manual adjustments, and
shows exact signed before/after differences independently of later manual
changes. Split comparison uses the actual renderer, with a reusable output
buffer, animation-frame coalescing and a 512 × 512 preview pixel budget.

All panel labels and status messages have nine language variants. The modal
uses the existing Radix dialog focus model. Apply accepts a validated recipe,
is guarded against duplicate submission, and reports failure without replacing
the underlying source in the panel. Cancel never invokes apply. Static markup
and model tests cover labels, native controls, localization, input admission,
lock preservation and pixel equivalence. Per-interaction real browser and
accessibility checks remain required after the editor port is connected.

Next: connect the editor-owned local layer contract to project and history
storage, then expose the real entry point, add worker preview/scopes and
white-balance picking, integrate selection and composition targets, and connect
shared collaboration. Full-resolution and physical-device quality/performance
gates remain open.
