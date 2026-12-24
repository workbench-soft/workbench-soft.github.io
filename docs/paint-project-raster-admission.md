# Project and recovery PNG admission

This P10.2/P04.3 slice checks encoded project images before allowing the browser
to decode them or allocating the snapshot's layer canvases. It covers portable
version-one project files and PNG Blobs read from existing recovery records.

## Loading boundary

Project metadata and retained-original geometry are validated first. Every
layer PNG and retained original in a snapshot then passes the same typed
admission helper. Only after all images in that snapshot pass does layer
allocation begin. Retained originals use their own stored dimensions, including
legacy records that inherit the document dimensions.

The helper checks the PNG signature, first IHDR chunk, header checksum, legal
header fields and exact expected dimensions. The existing 8,192-pixel side and
8,000,000-pixel image limits also apply. Each encoded image is limited to 64 MiB,
which leaves room above the 32,000,000 raw RGBA bytes of the largest supported
image. Oversized input is rejected before reading a Blob or decoding base64.
Blob inspection reads only the 33-byte header; portable data URLs decode only
that header. Incorrect dimensions fail before scanning the payload. Valid data
URLs retain strict encoding checks in 128 KiB chunks, yielding after a 6 ms work
budget so large images keep the interface responsive.

Admission results are cached only for the current open operation, keyed by exact
immutable PNG bytes and expected dimensions. Its pixel map scopes the weakly
held cache across current, baseline and undo/redo snapshots. Rejected checks are
evicted, replacement checks retain ownership, and untrusted pixel IDs never
authorize different bytes. Retained-original restore shares the same admission.

Admission does not decode pixels or replace the browser's PNG decoder. The
browser still validates the remaining compressed image, and the existing
natural-dimension check remains after decoding. Temporary recovery object URLs
are released on both success and failure. The direct retained-source restore
entry point applies admission before decoding an uncached source as well.

## Compatibility and failure behavior

The project version, IndexedDB schema, persistent layer identities, original
raster metadata and copy-on-write history representation are unchanged.
Valid existing project and recovery images remain readable. Cached recovery
pixel identities do not bypass image admission for an incoming snapshot.

A recovery record with intact current artwork opens even if its baseline or an
older Undo or Redo raster is rejected. The readable steps continue as a new
project and the damaged record stays unchanged
([W04.3](../specs/paint-project-recovery.md)).

A rejected file or current recovery raster never reaches document replacement. The
current artwork and its Undo/Redo history remain available. Opening announces
its loading state through the existing live status bar, repeated failures remain
announceable, and declining discard confirmation reports cancellation. Keyboard
focus stays on the initiating control. This boundary is separate from the
project lifecycle work in #776 and does not change sharing,
model downloads, text placement, viewport behavior or accessibility ownership.

## Verification

Direct tests cover valid headers, malformed/truncated input, encoded-byte and
dimension limits, legacy retained dimensions, early rejection before image or
canvas allocation, cached identities and native decoder cleanup. Browser
regressions exercise actual project import, Recent recovery, retained-original
roundtrips and preservation of artwork, layer identity and Undo/Redo.

Local verification on Node 24.22.3 / pnpm 12.16.1 passed 2,332 tests in 351 files
after integration with current main (`ad6ab24`), alongside
repository lint/format, Astro and strict TypeScript checks, the 100-line module
gate, generated-runtime parity, and both production builds. The complete
browser/axe suite passed on Chromium 134.0.6998.35 in standalone, published React
and externally disconnected local React modes on the prior `119e2d9` integration.
After `ad6ab24`, the combined temporary-tool, admission and feedback regressions
pass in those same three modes; the final full hosted matrix is tracked in the PR.
Six rejected candidates never reached
native image decoding, and exact pixels, persistent layer keys, active selection
and both history directions survived each failure. Hosted checks and production
verification are recorded in [PR #833](https://github.com/workbench-soft/workbench-soft.github.io/pull/833);
physical-device acceptance and the rest of P10 remain open.

Operation-cache ownership, cooperative scheduling and real
keyboard/loading/error/cancellation regressions also pass. The compiled
keyboard test waits for React ownership and arms native file-chooser
interception before activating the button; trusted Enter and focus assertions
remain intact. The 375-pixel error layout was visually inspected and has no
horizontal overflow. No additional motion is introduced.
See [the reproducible performance measurements](paint-project-raster-performance.md)
for the measured tradeoffs and final release evidence in the delivery register.

### Failed recovery writes

A recovery write is durable only after its IndexedDB transaction completes. If a
write fails while another edit arrives, autosave makes a new debounced attempt
for the latest revision, active layer and Undo/Redo history. An unchanged failed
checkpoint keeps its error feedback and does not retry automatically. A manual
editable project export remains available.

The browser regression aborts a native write after its project put succeeds. It
compares the last durable draft and Recent metadata byte for byte, checks the
unsaved indicator and fallback export, and verifies exact pixels and Undo/Redo
after a subsequent checkpoint and reload. Deterministic controller tests model
quota rejection both with and without an intervening edit.

### Interrupted Recent deletion (P10.2)

The browser regression must abort a native IndexedDB deletion after the Recent
metadata request succeeds, verify that the original project and its metadata
remain unchanged, and leave an unrelated project untouched. The same dialog
must report the failed removal, retain the row, and allow an explicit retry.
A successful retry must remove both records atomically. The test uses isolated
synthetic projects and does not change the existing storage format or behavior.
[PR #1591](https://github.com/workbench-soft/workbench-soft.github.io/pull/1591)
passed the scenario in all three editor modes in
[hosted browser CI](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48483960147/job/148938123496).
[Pages deployment](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48483960081/job/148938946684)
also passed at `a054ccdb`.

### Native legacy recovery migration (P10.2)

The browser regression creates a version-one recovery draft directly through
native IndexedDB, without Recent metadata or saved history. It opens the draft
through Recent, checks the recovered artwork, edits it, undoes the edit and
waits for the durable checkpoint. The migrated record must retain the original
project ID, create its Recent metadata and store the redo entry. A reload must
recover the exact pixels and allow both Redo and Undo without changing identity.
This scenario supplements the existing native schema interoperability check.
[PR #1751](https://github.com/workbench-soft/workbench-soft.github.io/pull/1751)
passed in all three browser modes at revision `a2b76c96` in
[hosted browser CI](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48747844184/job/149855871598).
Firefox and WebKit offline restart jobs also passed. The subsequent format-only
[PR #1752](https://github.com/workbench-soft/workbench-soft.github.io/pull/1752)
unblocked the [Pages deployment](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48748293160/job/149858318055)
at `35281768`. Physical-device acceptance remains pending.

### Recent refresh failure after adoption (P10.2)

The browser scenario interrupts the real IndexedDB cursor transaction for the
Recent list after a saved project has been adopted. Opening must still succeed,
close the dialog, preserve the project identity and both history directions,
and show separate retry feedback. Reopening Recent must refresh the list and
exclude the active project. Distinct opaque pixel checkpoints exercise Undo and
Redo. This extends the direct tests from
[PR #975](https://github.com/workbench-soft/workbench-soft.github.io/pull/975)
without changing the runtime or storage schema. [PR #1753](https://github.com/workbench-soft/workbench-soft.github.io/pull/1753)
passed in all three editor modes in
[hosted browser CI](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48749450627/job/149861243623).

### Corrupt historical rasters (P10.2)

A native recovery record can contain a valid current image but an invalid
original, Undo or Redo snapshot. The browser regression must reject each
candidate before document replacement, keep the active project ID and exact
portable export unchanged, retain both history directions, and allow further
Undo and Redo. The failed candidate remains available in Recent for inspection.
The storage format and runtime remain unchanged. [PR #1887](https://github.com/workbench-soft/workbench-soft.github.io/pull/1887)
passed in all three modes in the [successor browser job](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48977296089/job/150641600450).

### Startup recovery scheduling (P10.1)

Opening IndexedDB establishes the local recovery capability independently of the
initial Recent list or automatic previous-draft restoration. If either secondary
operation rejects, report the existing recovery error and still schedule any
artwork created while startup was in progress. The autosave controller checks
readiness, preferences and dirty state, so this does not write a blank document
or override a paused or unavailable store. A database-open failure still skips
scheduling. Direct startup tests cover both secondary failures and the open
failure. The native regression delays delivery of the successful IndexedDB
open until a portable project has been edited and undone. It then aborts the
first Recent cursor and verifies that the pre-readiness edits, project ID,
baseline and both history directions are saved without further interaction
and recovered on reload. [PR #1916](https://github.com/workbench-soft/workbench-soft.github.io/pull/1916)
passed this scenario in all three modes in the [hosted browser job](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48982224900/job/150657504375).
Firefox and WebKit cold restart and the service check passed; Pages for that
revision was cancelled.

### Committed removal and secondary Recent refresh (P10.2)

After the deletion transaction commits, remove the confirmed row from Recent
immediately without a redundant database read. Reopening Recent independently
refreshes the remaining entries. A rejected refresh retains the cached list
without resurrecting the removed entry or reporting a failed removal. Older
list requests cannot reintroduce the deleted entry. The native browser regression
first aborts deletion, verifies exact preservation, then commits deletion on
retry and aborts the next read-only cursor when reopening Recent. It checks both deleted
records, unchanged unrelated records, truthful feedback and successful refresh.
Direct tests also cover cancellation, ordinary success and a stale list result.
No schema changes. [PR #1898](https://github.com/workbench-soft/workbench-soft.github.io/pull/1898)
and [AutoHeal #1913](https://github.com/workbench-soft/workbench-soft.github.io/pull/1913)
passed all three modes in the [hosted browser job](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48980813954/job/150653065339).
The Firefox and WebKit cold-restart jobs and endurance also passed; the
[service deployment](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48980813910/job/150653454114)
passed. Pages for that exact revision was cancelled; live site identity is
separate.

### Native Blob serialization fallback (P10.2)

The recovery writer retries the recognized IndexedDB Blob serialization
UnknownError with ArrayBuffer-backed PNGs. The browser regression injects
that error at the native project put boundary (not a replacement storage
implementation) after a durable Blob checkpoint. It requires a successful
buffer checkpoint under the same project ID, including the baseline, Undo,
Redo and retained original. Reload must restore exact pixels, both history
directions, retained source metadata and persistent layer identities. Other
storage errors still follow the existing failed-write path. [PR #1923](https://github.com/workbench-soft/workbench-soft.github.io/pull/1923)
passed in all three editor modes in the [hosted browser job](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48983862013/job/150662708070).
Firefox and WebKit cold restart passed. The shared Pages and service line
gates failed on an unrelated Kinetic source file, since corrected on main;
actual deployment of that revision remains unverified.

### Quota failure and independent manual recovery (P10.2)

After a durable checkpoint, the browser regression injects a persistent
QuotaExceededError at the native IndexedDB project put boundary. It checks
that the old records stay unchanged, that the dirty artwork remains editable,
and that cancelling a replacement after a failed forced save preserves both
history directions. An explicit portable project download is reopened in a
fresh browser context and compared for exact pixels and complete exported
metadata, including retained original raster and hidden editable text.
The fault is injected, not physical disk exhaustion. [PR #1932](https://github.com/workbench-soft/workbench-soft.github.io/pull/1932)
passed in all three modes in the [hosted browser job](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48988730961/job/150678127744),
plus Firefox and WebKit cold restart, [Pages deployment](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48988730956/job/150678701014)
and [service deployment](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48988730946/job/150678594844).

The shared formatting repair [#1931](https://github.com/workbench-soft/workbench-soft.github.io/pull/1931)
passed the [Pages deployment](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48987128604/job/150673703829),
[service deployment](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48987128609/job/150673598977)
and [browser suite](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48987128629)
on revision `9b571c7676ad63b9fb8d69d39ff5748dfd4581bf`.

### Recovery pause and resumption (P10.1a/P10.3/P21)

Recent explains that local recovery stays in this browser, that pausing
retains existing projects, and that new edits need a manual project save.
The native and React checkboxes reference the same visible description.
The browser regression pauses using the keyboard, reloads the last durable
checkpoint, verifies the preference and untouched stored records after
editing while paused, then resumes recovery and reloads the exact new
checkpoint and both history directions. [PR #1935](https://github.com/workbench-soft/workbench-soft.github.io/pull/1935)
passed the [three-mode browser regression](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48990665212/job/150684203886),
Firefox/WebKit cold restart, endurance and [service deployment](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48990665178/job/150684750697).
Pages was blocked by unrelated Kinetic formatting; [#1937](https://github.com/workbench-soft/workbench-soft.github.io/pull/1937) repairs the current formatter failure.

### Atomic companion-request failure (P10.2)

Await each draft and companion metadata request within the same native
transaction. A synchronous failure when submitting the second request can
no longer orphan a rejected first-request promise. A successful first request
is still not a durable checkpoint: the enclosing transaction must commit.
The unit regression covers write and delete request ordering and error
propagation. The editor regression injects a metadata quota error after the
native artwork request succeeds, checks rollback to the exact durable
records, and then saves and reloads subsequent edits with history intact.
The existing native transaction-abort scenario remains in the suite.
The [pinned generation job](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48992738067/job/150690795213)
passed seven focused tests, exact runtime parity, and reduced the standalone
engine from 89,996 to 89,984 gzip bytes (limit below 90,000). [PR #1938](https://github.com/workbench-soft/workbench-soft.github.io/pull/1938)
passed both native faults in [all three editor modes](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48992873901/job/150691223026),
Firefox/WebKit cold restart, endurance, [Pages deployment](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48992873882/job/150691847073)
and [service deployment](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48992873886/job/150691702418).

### Isolate Recent operation feedback (P10.2/P21)

Recent list failures and removal outcomes belong to the Recent live region,
not the active artwork's recovery status. The shared serialized operation
queue remains usable after rejection without reporting every operation as an
autosave failure; the autosave commit still reports its actual failures.
The unit tests cover a failed queued operation followed by a successful save,
and a genuine failed save followed by a successful retry. The browser
regression retains the active artwork's saved and paused statuses through
native deletion abort, synchronous companion-delete failure after the first
request succeeds, committed removal, and a failed then successful refresh.
It compares exact durable records and active pixels. The existing native
transaction-abort and post-commit refresh tests remain intact.
The [pinned generation job](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48996050791/job/150701385850)
passed three focused tests including engine parity; the standalone bundle
shrunk from 89,984 to 89,974 gzip bytes. [PR #1942](https://github.com/workbench-soft/workbench-soft.github.io/pull/1942)
passed the [three-mode browser matrix](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48996177020/job/150701800582),
Firefox/WebKit cold restart, endurance, [Pages deployment](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48996177046/job/150702392370)
and [service deployment](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48996177023/job/150702252370).

### Preference-aware recovery status (P10.1a/P21)

Restoring an existing durable checkpoint does not re-enable local autosave.
Normal startup hints and restored checkpoint feedback honor the current
preference; actual recovery and Recent refresh errors remain visible. The
existing three-mode pause regression checks the live status after restoring
a saved project, during paused edits, after resumption, and on startup
without a session checkpoint. The focused project-opening tests distinguish
preference-sensitive checkpoint feedback from real refresh failures.

The editor uses the same canonical project encoding, decoding, retained-PNG
cache, and recovery raster storage modules. Generated standalone modules
remain available to external callers; the bundle regression rejects a second
contributing copy of these modules in the bundled editor.

The [pinned generation and test job](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48999719882/job/150713282223)
passed 16 focused tests, including exact generated runtime parity, the
existing 90,000-byte gzip gate, and the strengthened canonical-input
assertions. Image import and layer addition now share the same retained
PNG cache as save, autosave and recovery decoding. The engine decreased
from 89,974 to 89,891 gzip bytes. [PR #1944](https://github.com/workbench-soft/workbench-soft.github.io/pull/1944)
passed the [three-mode browser matrix](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48999858294/job/150713731214),
Firefox/WebKit cold restart, endurance and [service deployment](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48999858331/job/150714248930).
The initial Pages lint failure was resolved by the [actual successor deployment](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49000310008/job/150715785666)
at revision `85dcfca37bf0bd0074fa872f45ba181de8714a95`.

### Local creation and secondary Recent reads (P10.2)

Opening a raster image or creating a blank image no longer treats a failed
Recent-list refresh as an autosave failure. The Recent view owns its list
retry message, while the active artwork retains its actual recovery status.
The new browser regression aborts the native Recent cursor during PNG import
and blank creation while autosave is paused. It compares the new artwork's
pixels, the previous durable checkpoint, and the restored prior artwork after
a successful Recent retry. The focused creation test preserves non-blocking
refresh and asserts that an unrelated list failure does not report an artwork
error. Actual autosave failure paths remain unchanged.

The [pinned generation and test job](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49005576527/job/150732245295)
passed all 11 focused tests, including generated runtime parity and the
unchanged engine size gate. Standalone engine gzip size decreased from
89,891 to 89,877 bytes. [PR #1949](https://github.com/workbench-soft/workbench-soft.github.io/pull/1949)
passed the [three-mode browser matrix](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49005703220/job/150732646880),
Firefox/WebKit cold restart, endurance and [service deployment](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49005703194/job/150733132280).
The initial Pages formatter failure was repaired on main; [actual successor deployment](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49008612428/job/150742812307)
at revision `07067bc4331dc3ec03b124cc761ed0588237f46b` passed.

### Obsolete autosave failures (P10.1/P10.2)

A failing in-flight write still returns failure to its caller. Its error
feedback belongs to the active artwork and only appears if that document
and enabled recovery preference are still current. An obsolete failure
cannot overwrite the deliberate pause notice or a replacement artwork's
status. Active autosave failures still provide manual-save guidance.
The focused race tests reject a pending write after pausing or replacing
the document and verify retry behavior. The browser regression pauses
recovery as the first native IndexedDB write request succeeds, then aborts
its transaction. It checks the prior durable checkpoint, paused notice,
current pixels, resumed recovery and both history directions after reload.

The [pinned generation and test job](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49008931601/job/150743101501)
passed all 12 focused tests, including generated runtime parity and the
existing engine size gate. Standalone engine gzip size is 89,896 bytes
(previously 89,877). [PR #1952](https://github.com/workbench-soft/workbench-soft.github.io/pull/1952)
passed the [three-mode browser matrix](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49009058940/job/150743512784),
Firefox/WebKit cold restart, endurance, [Pages deployment](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49009058881/job/150744258098)
and [service deployment](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49009058806/job/150743985034).

### Recent while browser recovery storage is unavailable (P10.2/P21)

Explicit Recent opens wait for pending recovery startup and report retry
feedback when storage is denied or unavailable rather than a false empty
list. Background list refreshes before storage readiness return immediately,
so adopting a local image or portable project cannot deadlock on startup.
The browser regression holds the actual IndexedDB open success notification,
opens Recent while pending, releases it, and restores an exact saved artwork.
It then injects a one-time native storage-open SecurityError, verifies the
Recent retry message, edits and manually exports a portable fallback,
checks the original durable records, reloads with storage restored, and opens
the exported fallback independently. The injected fault is not a physical
browser or device storage denial test.

The [pinned generation and test job](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49011282655/job/150750945077)
passed all 17 focused tests, including generated runtime parity and the
existing 90,000-byte size gate. Standalone engine gzip size is 89,946 bytes
(previously 89,896). [PR #1954](https://github.com/workbench-soft/workbench-soft.github.io/pull/1954)
passed the [three-mode browser matrix](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49011476745/job/150751563739),
Firefox/WebKit cold restart, endurance and [service deployment](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49011476541/job/150752073103).
The initial Pages formatting blocker was repaired in #1955; the [actual successor deployment](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49012588537/job/150755746948)
passed at revision `6f14323c8e5a998065c5b464707923535e1c6fcb`.

### Retry an unavailable recovery connection (P10.2)

Reopening Recent retries the recovery connection if it is unavailable.
Concurrent requests share the pending initialization, and reconnecting does
not reread preferences or automatically adopt an earlier project. A lost
connection invalidates its checkpoint so a stale in-memory checkpoint cannot
suppress protection or subsequent autosave. Successful reconnect clears the
obsolete failure status and schedules the active document, subject to its
current preference. The browser test retains the delayed-startup scenario,
then holds a native open denial across repeated Recent opens, edits and
exports a manual fallback, releases the denial, and reconnects without a
reload. It checks the prior durable records, current pixels, paused setting,
resumed checkpoint with both history directions, previous project restoration
and independent portable-file opening. Physical device denial remains a
separate acceptance gate.

The [pinned generation and test job](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49013137149/job/150756954125)
passed all 19 focused tests, including generated runtime parity and the
strict engine size gate. The first two candidates exceeded or reached the
limit; the final candidate clears the unavailable database handle and
reuses the existing error boundary. Standalone engine gzip size is 89,977
bytes (previously 89,946). [PR #1956](https://github.com/workbench-soft/workbench-soft.github.io/pull/1956)
passed the [three-mode browser matrix](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49013262024/job/150757361060),
Firefox/WebKit cold restart, endurance, [Pages deployment](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49013261994/job/150758060727)
and [service deployment](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49013262124/job/150757845097).

### Invalidated checkpoint lifetime (P10.1/P10.2)

Resetting the recovery checkpoint invalidates its in-flight operation, not
only the last stored revision. A queued operation from an obsolete lifetime
cannot encode, and an obsolete encoding or write completion cannot mark
current, clear unload protection or report misleading feedback. The retry
scheduler handles a new checkpoint lifetime even if the artwork has not
changed. Focused tests cover queued, encoding, resolved and rejected writes
across connection invalidation and reconnect. The browser regression closes
the real IndexedDB connection at native transaction completion and dispatches
a synthetic close notification before the application's completion handler.
It checks the failure notice, unload protection, exact durable data, same-page
reconnect and both history directions after reload. The injected close event
is not evidence of physical browser termination behavior.

The [pinned generation and test job](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49015303304/job/150763894593)
passed all 16 focused tests, including generated runtime parity and the
strict engine size gate. The first candidate reached 90,000 gzip bytes.
The bundle diagnostic identified duplicate text-metadata validation;
text editing, placement and project encoding now use the same canonical
validator. The bundle regression prevents the generated duplicate from
contributing. Standalone engine gzip size decreased from 89,977 to 89,869
bytes. [PR #1957](https://github.com/workbench-soft/workbench-soft.github.io/pull/1957)
passed the [three-mode browser matrix](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49015420972/job/150764293851),
Firefox/WebKit cold restart, endurance, [Pages deployment](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49015420955/job/150764902499)
and [service deployment](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49015420981/job/150764785540).

### Recovered artwork after its read connection closes (P10.2)

A successful read and decode may outlive the connection that supplied the
recovery record. Project adoption retains the decoded artwork, baseline,
identity and history, but only marks it durably checkpointed if that same
connection is still active. If the connection was replaced or closed, keep
unload protection and let recovery write the adopted document after reconnect.
The focused opening test checks adoption without a false saved notice. The
browser regression closes the actual IndexedDB connection at a project-read
transaction completion and injects its close notification; it checks the
adopted pixels, failure notice, unload guard, prior durable session pointer,
reconnection, exact checkpoint and both history directions after reload.
Physical termination acceptance remains separate from this injected fault.

The [pinned generation and test job](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49017434717/job/150770780481)
passed all eight focused tests, including generated runtime parity and the
strict engine size gate. Standalone engine gzip size is 89,896 bytes
(previously 89,869). [PR #1958](https://github.com/workbench-soft/workbench-soft.github.io/pull/1958)
passed the [three-mode browser matrix](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49017571321/job/150771216913),
Firefox/WebKit cold restart, [endurance](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49017571335/job/150771216677),
[Pages deployment](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49017571316/job/150771819747)
and [service deployment](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/49017571353/job/150771640644).
Direct production interaction and physical-device acceptance remain unverified.
