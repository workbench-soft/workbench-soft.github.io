# Paint authorized room integration

This documents the authenticated foundation for delivery-sequence step 6 after [#780](https://github.com/workbench-soft/workbench-soft.github.io/pull/780): the existing editor adapter, private assets and a persistent client outbox. [Versioned editing and recovery](paint-versioned-collaboration.md) extends these boundaries to structural tools, editable objects, immutable results and logical compaction. The [delivery register](paint-delivery-spec.md) remains authoritative for exact validation and release status.

The v1 foundation was merged and deployed in [#802](https://github.com/workbench-soft/workbench-soft.github.io/pull/802). The delivery register records its exact public revision and successful PR, deployment and browser runs. New sharing requests v2 explicitly; existing v1 records retain their original schema and safe tool boundary.

## User flow

The compiled public and local editor install the same Share, Join and Shared recovery controls. Local projects remain local until the user submits Share with upload consent. Opening the Share dialog only inspects dimensions, layer count and upload size. Its one-use preview identifies the exact document revision: changing the artwork invalidates consent and requires another preview. Hidden layers, editable text and retained original rasters are included in v2 sharing, with explicit consent for off-canvas original pixels. The initial v1-only milestone rejected those objects; v2 preserves them without implicit flattening.

Before changing the displayed project, Paint checkpoints the user's current local work through the existing project-recovery boundary. A shared attachment suspends that local document and its undo history. Leaving restores them. The shared document has a separate cache and never replaces a local project's recovery identity.

An owner can create separate editor or viewer invitations, copy a freshly created invitation, list active members and unused invitations, change non-owner roles, or revoke them. An invitation is single-use; expiry of an unused invitation and expiry of its resulting membership are distinct. Revoking a redeemed invitation does not revoke its member. The member control provides that action.

An incoming invitation uses only the fixed Paint page and a fragment. Capture removes the fragment and any query from browser history before validating or redeeming it. Unexpected fields, duplicate fields, credentials in a query, and an alternative service URL are rejected. A direct valid invitation joins as the neutral display identity “Guest”; it does not upload the local document. Manually joining accepts an explicit display name and color.

The Share dialog displays a fixed error message for each failure class. API error bodies, tokens and server internals never become user-facing error text. Local cache access is exclusive for an open room: a second tab must close the first attachment before using its cached record. This lease is held before creation/join persistence, throughout pending writes, and until the session has drained on exit.

## Boundaries and ownership

| Boundary                                    | Responsibility                                                                                                                                                                                     |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `install-shared-rooms.ts`                   | One installation per document, lazy coordinator, invitation capture, optional cached resume, unregister/dispose on teardown.                                                                       |
| `room-coordinator.ts` and `room-actions.ts` | User command serialization, local recovery preparation, exclusive cache lease, room attachment, owner actions and fixed UI state. Independent owner list requests can run concurrently.            |
| `room-project*.ts` and `room-load*.ts`      | Persist credentials before network, idempotent create/join/initialize, validate canonical Yjs data, reconstruct exact queued updates and authorize/verify immutable bases.                         |
| `room-session*.ts`                          | Authorized HTTP state and ticket acquisition, WebSocket framing, ordered outbox, persistent receipts, connection/expiry handling and durable status.                                               |
| `editor-connection.ts`                      | Real Canvas commands, remote dirty-region projection, shared history, role enforcement and local-document suspension/restoration.                                                                  |
| `presence-controller.ts`                    | Validated, throttled transient cursors/selections/strokes and participant metadata; no saved document or history writes.                                                                           |
| `apps/paint`                                | Server-side role/capability/origin enforcement, private assets, complete document validation, durable room state and receipts. See its [protocol and operations runbook](../apps/paint/README.md). |

The production service origin is compiled and fixed to `https://paint-sync.workbench-soft.com`. There is no user-supplied provider URL. Browser integration tests explicitly inject a loopback API into the trusted coordinator factory and run the real Worker through Miniflare; they do not replace authorization, persistence or Yjs delivery with a test relay.

## Durable and local state

Each local `StoredRoom` holds its credential, authorized member, immutable asset cache, merged document, ordered pending updates, and a separate confirmed canonical document. These are private IndexedDB records, not observable toolbar state. The capability is never placed in a URL, project export, presence update or participant list.

Before any completed local Yjs update can be sent, Paint atomically persists the merged document and its pending operation with a stable UUID. Only one queued operation is in flight. A matching server ACK removes that UUID through another completed local transaction. An unknown ACK is ignored; an idempotent retry can return an older original ACK revision without moving the client's known revision backwards.

The server validates an isolated candidate, writes canonical state and the operation receipt atomically, and confirms durable storage before broadcasting or acknowledging. A connected socket, provider sync event or successful local save is not server durability. The header shows durability only when authorized synchronization is complete, the local cache has finished writing, no edits remain pending, and no access/storage/commit error exists.

On reconnect, fresh authorization and the current server document precede replay. Reconstruction starts with that canonical document and the exact persisted FIFO. It does not bless arbitrary cached bytes because an outbox happens to be empty. Missing Yjs dependencies, unknown document structure, regressed revisions or changed immutable bases prevent attachment or freeze an existing attachment.

Interrupted HTTP bodies remain retryable network failures. Malformed complete data and failed integrity checks do not. Private assets require matching SHA-256, dimensions and byte count both in local cache and on download; unverified bytes cannot become a rendering base.

## Offline and rejected-edit recovery

| Situation                                                                                 | Behavior                                                                                                                                      |
| ----------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Connection lost during an authorized editing session                                      | Completed supported edits continue into the local outbox; presence is cleared. The status remains offline/unconfirmed.                        |
| Reload offline with an initialized, unexpired membership and valid confirmed state/assets | Reconstruct confirmed canonical state plus pending FIFO and permit supported editing. No invented server receipt or durable status is issued. |
| Network returns                                                                           | Obtain fresh server authorization and state before sending any pending operation.                                                             |
| Membership expires offline, is revoked, or becomes read-only with pending edits           | Freeze editing and retain the queue. Do not replay under a changed capability or silently remove pending work.                                |
| Storage write or canonical validation fails                                               | Pause the session; preserve the last recoverable document and require explicit recovery/export.                                               |
| User chooses cached recovery                                                              | Open a read-only export copy without network requests or cache mutation. It cannot resume uploading.                                          |
| User chooses forget                                                                       | Delete the selected local record and its cached assets after explicit confirmation. This does not delete the remote room.                     |

Rejected records cannot use ordinary reconnect/resume. A separately authorized new room is a separate, explicit sharing action. Export remains available while editing is blocked. Active sessions are disposed in independent cleanup stages, so a failing listener or storage write cannot prevent socket/listener teardown or local restoration.

## Layer controls and history

Existing-layer rename, opacity, blend, visibility, lock and order now use shared metadata commands. Layer IDs, unaffected Canvas objects and keyed sidebar rows stay stable. Opacity previews settle into one history entry. A remote lock or hide cancels a held drawing gesture before canonical metadata is applied; unrelated metadata changes wait until the gesture completes.

Raster and metadata commands share one chronological undo/redo interface. Raster history uses local-origin Yjs undo. Metadata uses guarded compensating field edits: an undo restores a property only while its current revision still belongs to that local command. An intervening peer change, including an equal-value write, invalidates the guard. Undo cannot delete required metadata fields or resurrect a losing concurrent reorder.

History is scoped to the current attachment. Reopening a cached project preserves artwork and its outbox, but starts a new undo history. The v1 storage checkpoint folds the server log without rebuilding Yjs identities. V2 adds explicitly confirmed generation checkpoints that verify and preserve artwork while reclaiming logical history; they reset shared undo and retain a previous version for recovery. Neither version serializes a browser UndoManager.

## Presence

Awareness carries bounded display identity, cursor, active tool, selection and a live stroke preview. It is throttled to at most 20 updates per second, with terminal clearing allowed promptly. Remote previews render in an engine-owned Canvas overlay using the same document-to-viewport transform as the artwork. They do not cause per-pointer React rendering.

The server supplies member authority; a presence payload cannot promote its sender. Viewers can share a cursor without publishing a stroke. Disconnect, leave, hidden document, pointer cancellation, role loss and disposal clear transient state. Peer count and stroke point count are bounded. None of this data enters Yjs artwork, private base assets, saved project exports or undo history.

## Verification and remaining acceptance

Direct client tests cover consent revision capture, fixed-origin invitation parsing/cleanup, body interruption classification, exclusive tab leases, guarded mixed history, private asset integrity, cached reconstruction, expiry/revocation, persist-before-send, duplicate ACKs, FIFO replay, and late asynchronous teardown. The existing browser suite covers real editor layer controls, held gestures, pixel convergence, stable rows/canvases, participant rendering and overlay coordinates through pan/zoom. The Share/Join/management/recovery component browser suite also checks keyboard focus, narrow layouts and axe results.

The service tests use actual local workerd, SQLite Durable Objects, R2 emulation and WebSockets, including complete runtime restarts. A dedicated authenticated browser journey connects real editor contexts to that service. Local results, exact PR/CI revisions and actual deployed results must be recorded separately in the delivery register; a configured domain is not proof of deployment.

The deployed #802 milestone also passed a synthetic production journey through the shipped editor and service: consent/share/join, private-asset denial, durable peer edits, author-local Undo/Redo, full-canvas fill, offline replay, viewer restrictions, active revocation and exact restoration in a fresh viewer after all earlier clients closed. This used independent Chromium contexts and removed its test artwork afterward. It does not claim physical-device acceptance or a forced production service restart.

The v1 safe boundary still rejects post-initialization layer membership, base identity and dimensions changes. V2 connects layer creation/deletion/merge, text/import, clone/selection transforms, AI/upscale results and canvas resizing through immutable assets and guarded document generations. Large updates and accumulated history can still hit explicit service limits. See the [v2 contract](../apps/paint/V2.md) for compaction, retention and old-generation recovery, and the delivery register for the versioned release evidence. Physical-device acceptance remains separately tracked.
