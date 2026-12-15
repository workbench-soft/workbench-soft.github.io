# Paint R02/R08 — Liquify dirty bounds

Extends the [P26 retouch specification](paint-retouch.md). A Liquify dab MUST
return the smallest rectangle enclosing changed displacement entries, not the
entire brush footprint. A no-op MUST return null. The inverse mapping and
selection coverage MUST remain unchanged; reconstruction MUST include cleared
entries in the dirty rectangle. Preview writes and touched commit tiles MUST
use these bounds. Commit still compares original and warped RGBA bytes.

A large brush over a one-pixel selection must update only that preview pixel
and touch only its containing 64-pixel commit tile. The regression also covers
clipped canvas edges, reconstruction and an empty field. This is an internal
kernel/session optimisation; it does not expose Liquify in the palette or
claim portrait, physical-device or production acceptance.
