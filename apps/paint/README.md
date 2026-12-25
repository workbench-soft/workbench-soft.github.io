# Authenticated Paint rooms

This Worker is the private service for the existing Paint editor. It does not serve another editor or activate public sharing by itself. The fixed API origin is `https://paint-sync.workbench-soft.com`, and the editor remains at `https://workbench-soft.com/paint/`.

`src/protocol.ts` is the shared, data-only HTTP/socket contract. Existing rooms and default creation use the version 1 Yjs metadata/layers/raster schema. Explicit `documentVersion:2` creation enables immutable result assets, retained editable objects, guarded layer lifecycle and durable epoch generations; see [the version 2 contract](V2.md). There is no automatic migration. Membership is server state and cannot appear inside a client Yjs document.

The pure capability policy and its tests are reconciled from [PR #527](https://github.com/workbench-soft/workbench-soft.github.io/pull/527) into `worker/capability.ts`. The service uses that policy for bearer authorization and invitation redemption; the Durable Object adds atomic issuance, expiry, active revocation and room scoping. The old unmerged server module is not a second deployed authorization path.

## Run and verify

```sh
mise x -- pnpm install --frozen-lockfile
mise run check
mise x -- pnpm build
mise x -- pnpm exec wrangler deploy --dry-run --outdir dist/deploy
mise x -- pnpm dev
```

Local service development listens on port 8791. The configured local editor origin is exactly `http://127.0.0.1:47825`, matching `workbench-soft/workspace`'s `scripts/paint-local-lifecycle.ts` and its host-checked server. Tests explicitly configure their own loopback origin. Production also allows exactly `https://workbench-soft.com`. Missing, null, unlisted and malformed origins are rejected. The client has no provider URL picker.

`test/service.test.mjs` runs the built Worker in workerd through Miniflare, with real SQLite-backed Durable Objects, private R2 emulation and network WebSockets. It disposes the entire runtime and starts a new one with the same persisted resources. These are service tests, not an in-memory Yjs relay. They do not replace a deployed service test or independent physical devices. The Node WebSocket fixture uses a bounded close timeout because the Miniflare network bridge can retain the TCP half-close after workerd has completed the policy close.

Verified locally: independent authenticated sockets, role bypass attempts, consumed tickets, active revocation/expiry, offline Yjs merges, duplicate receipt recovery, full runtime restart, default 960×600 full-canvas fill, a 3.9 MB raster update through actual SQLite persistence, and a full 32 MB asset through R2. The runtime keeps the same local network origin across restart. Provisioning tests cover private-bucket reuse/creation and fail-closed public access or missing permissions. Deployment, custom-domain reachability, production R2 permissions and physical two-device sharing remain separate release checks; the configured production URL alone is not evidence of deployment.

## HTTP protocol

All paths below start with `/v1`. JSON requests use `Content-Type: application/json`. After creation/join, private requests send `Authorization: Bearer <member capability>`. Capabilities never belong in a path or query string. Errors are `{v:1,error:<fixed reason>}` with an appropriate HTTP status.

| Route                                | Authorization and behavior                                                                                                                                                                                                                                                  |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `POST /rooms`                        | Explicit upload consent belongs before this call. Client first persists a crypto-random 32-hex room ID and 64-hex owner capability, then sends `{v:1,room,token,name}`. Reservation is atomic; the same room/capability retries safely. Conflicting credentials return 409. |
| `GET /rooms/:room/session`           | Returns room identity, authorized `{id,role,expiresAt}`, initialized flag, document version and current durable revision.                                                                                                                                                   |
| `PUT /rooms/:room/assets/:sha256`    | Owner/editor only. Raw `application/vnd.paint.rgba` bytes, integer `X-Paint-Width`/`X-Paint-Height`. Exact byte length, dimensions, quota and SHA-256 are checked before publication. Same hash cannot acquire different dimensions within a room.                          |
| `GET /rooms/:room/assets/:sha256`    | Active authorized members only. Private streaming response with dimensions and hash ETag; client verifies the hash before rendering. No public R2 URL exists.                                                                                                               |
| `DELETE /rooms/:room/assets/:sha256` | Owner only, unreferenced staged assets only. Assets once referenced by accepted history remain pinned.                                                                                                                                                                      |
| `POST /rooms/:room/initialize`       | Owner sends `{v:1,id:<UUIDv4>,update:<base64 Yjs>}` after assets. Server validates all referenced assets and the complete document, then durably commits revision 1 before ACK.                                                                                             |
| `GET /rooms/:room/state`             | Active members receive a complete authorized snapshot with revision, document version and current participants. Uninitialized reservations return 409.                                                                                                                      |
| `POST /rooms/:room/invites`          | Owner sends `{role,expiresInSeconds?}`, with role `editor` or `viewer`. Integer lifetime 1–604800 seconds, default 86400. Returns `{id,role,expiresAt,token}` once. Invitations are single use.                                                                             |
| `POST /rooms/:room/join`             | `{invite,token}` exchanges an invitation for a new client-generated 64-hex member capability. Persist it before the request. Consumption and membership issuance commit atomically; same-member retry is safe.                                                              |
| `GET /rooms/:room/invites`           | Owner gets unexpired invitation metadata, never tokens/hashes.                                                                                                                                                                                                              |
| `DELETE /rooms/:room/invites/:id`    | Owner revokes an unused invitation.                                                                                                                                                                                                                                         |
| `GET /rooms/:room/members`           | Owner gets active member metadata, never capabilities/hashes.                                                                                                                                                                                                               |
| `PATCH /rooms/:room/members/:id`     | Owner changes a non-owner role/expiry with `{role,expiresAt}`; maximum future expiry 30 days. Current sockets close and must obtain fresh authority.                                                                                                                        |
| `DELETE /rooms/:room/members/:id`    | Owner revokes a non-owner and all active sockets/tickets.                                                                                                                                                                                                                   |
| `POST /rooms/:room/tickets`          | Active member obtains `{v:1,ticket,expiresAt}` for one socket, bound to this room, origin and member. Lifetime at most 30 seconds.                                                                                                                                          |
| `POST /rooms/:room/commits`          | The same commit envelope as the socket, useful for retry/fallback; identical authorization and persistent rate limits.                                                                                                                                                      |
| `POST /rooms/:room/checkpoint`       | Owner supplies `{v:1,id,expectedRevision}`. Folds the bounded update log without changing Yjs identities or replacing the document.                                                                                                                                         |
| `DELETE /rooms/:room`                | Explicit owner action with `{expectedRevision}`. Immediately denies access and schedules private asset deletion. Room IDs remain tombstoned.                                                                                                                                |

Owners initially expire after 365 days; joined members after 30 days. Every read/write/ticket checks current expiry, including established sockets. Membership is never inferred from document content, an invitation, a room ID or awareness.

An unused invitation expires independently of the membership it may issue. Revoking an invitation does not revoke a member who already redeemed it; use the member endpoint for that. Owner capability renewal/transfer is not part of this version, so retain an authorized backup and move to a newly owned room before owner expiry. Expiry denies access; it does not silently delete initialized artwork. Browser-local copies may remain after access is revoked and cannot be remotely erased. The client must stop uploading and preserve unsent work for explicit local recovery.

## WebSocket protocol

Open `/v1/rooms/:room/socket` with subprotocols `['paint.v1', 'ticket.' + ticket]`. The server durably consumes the origin-bound ticket before accepting and selects only `paint.v1`. No authorization material is echoed in the selected protocol or logged.

The first frame is the `State` defined in `src/protocol.ts`, including the authorized member role and complete Yjs snapshot. This service deliberately uses a versioned authenticated envelope, rather than the unauthenticated y-websocket framing.

- Commit: `{v:1,type:'commit',id:<UUIDv4>,update:<base64 Yjs>,expectedRevision?}`.
- Success: `{v:1,type:'ack',id,revision,durable:true}`. Match the operation ID before removing a local pending item. A provider connected/synced event is not an ACK.
- Broadcast after persistence: `{v:1,type:'update',id,revision,update,durable:true}`.
- Rejection: `{v:1,type:'reject',id,reason,revision}`. Preserve the rejected local update for export/recovery. Never silently retry a rejected edit as a new operation.
- Presence: `{v:1,type:'presence',presence}` uses the shared `PaintPresence` schema, or null to clear. The server validates positions and tool/identity fields, then adds the authoritative member. It limits movement updates while allowing terminal clearing. Presence is ephemeral and excluded from persisted artwork.
- Leave: `{v:1,type:'leave',memberId}`.
- Authorization loss: `{v:1,type:'access-denied',reason}` precedes policy close 4403. Freeze editing immediately, preserve pending local edits and require an explicit authorized recovery. A slow close handshake must not keep an editor writable.

The server accepts concurrent raster operations and independent existing-layer property/order changes. Version 1 rejects post-initialization dimensions, layer membership and immutable base-asset changes. Those require an explicit new generation/revision contract before corresponding editing tools can be enabled.

## Persistence and quotas

Each room is one SQLite-backed Durable Object. All room reads and mutations share one serialized queue. A candidate Yjs document is isolated from canonical memory; complete merged validation, asset reference checks and bounded quotas run before persistence. Invalid or unresolved Yjs dependencies never enter canonical state. Publication and ACK follow a confirmed atomic storage transaction and explicit storage synchronization.

The append log folds into a full Yjs snapshot at 64 updates or 4 MiB. Snapshots use bounded 64 KiB storage chunks. Checkpoints retain Yjs causal identities and deletion sets; they are not an epoch reset or a serialized client UndoManager. Accepted member/operation-ID fingerprints and original ACK revisions survive checkpoint/restart. The service does not discard receipts or rewrite offline updates to make room.

`limits` documents the version 1 budgets: 8 million canvas pixels, 32 million total layer pixels, 32 layers, 4 MiB per ordinary update, 8 MiB encoded document, 6 MiB visible raster patches, 8192 raster operations, 16384 durable receipts, 64 members, 32 sockets and 128 million bytes of private assets per room. Large immutable RGBA assets stream up to 32 million bytes each. Larger v1 raster operations receive explicit recoverable rejection; version 2 uses typed private result assets for larger outputs and has separately documented retention/staging budgets. The client must not claim all 8-million-pixel edits fit a raster message.

Creation and HTTP ingress have persistent IP-scoped quotas. Commits have persistent member-scoped operation and byte limits, shared by HTTP and sockets; reconnecting cannot reset them. Hashes of source addresses are retained only for the rate window, not request bodies or capabilities. WebSocket presence uses separate bounded rates.

JSON bodies are bounded and read before entering the room mutation queue, with a 15-second deadline. An unfinished unauthenticated join cannot block authorized room activity. Authorized RGBA uploads use a fixed-length stream and a 60-second deadline; a failed or interrupted upload is never indexed as an available asset.

Uninitialized reservations and unreferenced uploads expire after 24 hours. Cleanup removes authorization/index references before deleting objects, and collects orphaned uploads whose R2 write succeeded before a room-record failure. Pinned assets remain for history; automatic cleanup never guesses that an offline undo can no longer reference them. Initialized artwork is not silently expired or compacted into a different project.

## V3 staging

| Purpose                                                 | Client build flags                                 | Isolated Worker bindings                      |
| ------------------------------------------------------- | -------------------------------------------------- | --------------------------------------------- |
| Join and reopen invited V3 rooms, retaining V2 creation | `PUBLIC_PAINT_ENABLE_V3=true`                      | Existing V3 room and authenticated membership |
| Create V3 rooms in a test build                         | Also set `PUBLIC_PAINT_CREATE_V3_ROOMS=true`       | `PAINT_ENABLE_V3=true`                        |
| Exercise V3 checkpoints, resize and restore             | Also set `PUBLIC_PAINT_ENABLE_V3_GENERATIONS=true` | `PAINT_ENABLE_V3_GENERATIONS=true`            |

The authenticated local browser harness configures its own isolated Worker
with both bindings. It can join from a V3-compatible editor with V2 creation
and from a test creator with V3 creation enabled. These settings do not belong
in the production build until the acceptance and physical-device gates pass.
Use the [physical-device staging guide](../../docs/paint-v3-physical-staging.md)
to run a compiled candidate and its isolated Worker over trusted HTTPS.

## Deployment and operations

`.github/workflows/paint-service.yml` tests, builds and validates the bundle before main deployment. Deployment also requires the separate authenticated-browser job, which builds the real editor and runs independent browser contexts against the persistent local Workers service. Workflow inputs include the consumed client, public Paint, browser helpers and build/toolchain files, so changes to either side exercise this journey. It uses the repository's existing `CLOUDFLARE_ACCOUNT_ID` variable and `CLOUDFLARE_API_TOKEN` secret only in the provisioning/deployment step. Dependency installation receives neither credential. Provisioning is idempotent and verifies that the named R2 bucket has neither public r2.dev access nor an enabled custom domain. A missing permission or disabled R2 fails explicitly; it does not produce a misleading green deployment.

The Worker has no workers.dev or preview URL. Its custom domain, Durable Object migration and private bucket binding are checked into `wrangler.jsonc`. Before deployment, the workflow compares every service input with current main. A newer service change supersedes the run; an unrelated site or documentation change cannot silently suppress the service release. `/health` reports the deployed release SHA; the workflow verifies the exact checked revision after deployment. The release probe retries transient transport, HTTP and stale-release responses for up to 24 attempts, with a five-second request timeout and 2.5-second interval. Failure reports the expected revision and observed validated release SHAs or error categories; arbitrary response bodies are never logged. Invocation request logs are disabled and query strings are redacted. No code logs capabilities, tickets, invitation URLs, payloads or asset bytes.

Use Cloudflare Worker error/request metrics and Durable Object storage usage for operational monitoring. Investigate fixed error codes `storage-unavailable`, `asset-integrity`, `document-quota`, `receipt-quota-export-required` and rate-limit responses; do not enable request-body/header logging for diagnosis.

### Back up and restore a room

`scripts/room-backup.mjs` saves one room to a folder and restores it into a new room. It needs Node and the installed packages, and it uses only the public service API. Run it in `apps/paint`:

```sh
node scripts/room-backup.mjs backup --room <id> --folder <new folder>
node scripts/room-backup.mjs verify --folder <backup>
node scripts/room-backup.mjs restore --folder <backup> --key-file <new file>
```

- **Key** put the key of any room member in `PAINT_ROOM_TOKEN` for a backup. The tool doesn't print it or save it. Don't put it on the command line.
- **Folder** `room.json` holds the full document with its history, and `assets/` holds each picture and mask. Every file is checked against its SHA-256 name.
- **Restore** the tool reserves a new room, uploads, initializes, reads the room back and compares size, layers, pixels and corrections. The old room stays as it is.
- **Key file** it holds the new owner key and an editor link that works for 7 days. Both are secrets.
- **What changes** a version 2 or 3 room starts without its edit history and deleted layers, and the new owner becomes the author. A version 1 room keeps its strokes. Members and invitations don't come back.
- **Version 3** a service with the version 3 gate closed refuses the restore. The backup stays readable.
- **Other service** `--service` takes a loopback address for a drill, with `--editor` for an origin that it allows.

The drill runs in `test/room-backup.test.mjs` for each room version, and in the authenticated browser suite, which opens the restored room in the editor. Both use the local Worker only. No schedule makes backups. SQLite-backed Durable Objects also have point-in-time recovery, but it doesn't cover the private pictures in R2, so don't restore SQLite alone. A checkpoint folds a log and is not a backup. See [Cloudflare SQLite storage and PITR](https://developers.cloudflare.com/durable-objects/api/sqlite-storage-api/) and [R2 private bucket access](https://developers.cloudflare.com/r2/buckets/public-buckets/).

Rollback the Worker code to a checked compatible release without deleting the namespace, changing the v1 migration, clearing R2, or downgrading stored schema. Disable new sharing in the client if the service is unhealthy; leave local projects usable and preserve pending shared copies. Verify actual authenticated multi-user editing, all-client closure, service restart, private assets and a fresh client against the deployed release before declaring end-to-end collaboration complete.
