# Paint P25: authenticated v3 presence

The negotiated v3 socket now uses the existing authenticated room
awareness channel for transient participant names, cursors, active
tools and selection outlines. The editor attaches the same presence
controller used by legacy rooms, with the member's stored display
identity and the currently admitted canvas bounds. Presence never
grants write access or enters the durable journal.

Only socket state replaces the participant snapshot; ordinary HTTP
refreshes for correction receipts do not reset live peer presence.
Disconnect and access revocation clear remote presence, reconnect
republishes the local sample, and leaving disposes the participant
store and engine subscription. Offline read-only recovery does not
attach presence. Invalid/out-of-bounds samples are rejected; outbound
frames use the existing byte and buffer limits.

[Guarded raster gestures](paint-shared-raster-gestures.md) are now integrated.
Peers see a stroke while it is drawn, for the drawing and the retouch
tools. A retouch stroke shows as a path in its author's color, and the
real pixels come when the stroke ends. The preview is not saved. The
service takes the stroke out of a viewer's sample. A service that does
not know a tool refuses the sample, and the room stays connected.
The existing controller coalesces local motion at 50 ms intervals
and clears transient geometry when the document becomes hidden.

Session regressions cover socket admission, malformed coordinates,
leave, disconnect/reconnect, revocation and journal exclusion.
The coordinator regression covers participant-store attachment and
cleanup including cached recovery. Live multi-device verification,
generation transitions and conflict UX
remain mandatory before enabling production v3 reservations.
