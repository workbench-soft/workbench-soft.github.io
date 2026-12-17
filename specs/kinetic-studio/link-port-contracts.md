# W02 — Link endpoint identity

The v1 endpoint projection derives stable `{ partId, portId }` references
from existing blueprint links without adding persisted fields.

- Wire: signal-out to signal-in.
- Gear or belt: axle to axle. The Motor wheel exposes a belt axle and can drive
  a compatible separated pulley when connected. An unlinked Motor wheel
  retains its existing independent rotation.
- Rope: rope-anchor to rope-load.
- Hoist: hoistLeft or hoistRight to rope-load.
- Spring: spring-anchor for dedicated suspension anchors, spring for
  other body centres.

Legacy reversed ropes and springs retain their stored orientation.
Hoist and wire directions are explicit. Invalid or missing endpoint
capabilities do not resolve. The projection preserves link IDs and the
order of resolved links, and returns unresolved IDs separately.

This is identity resolution, not permission to run a blueprint. Geometry,
fan-in, joint cycles, link budgets and other cross-link constraints are
still checked by their owning domain rules. Generic spring port presence
does not override editor routing or fixed-body restrictions.

The projection does not change blueprint storage or replay versions.
Future port-level goal evidence and explicit endpoint serialization can
build on these references.
