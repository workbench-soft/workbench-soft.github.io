# Kinetic private delivery mission drafts (W12 / P04, C04, S02)

Open **Campaign → Custom**. Create a private delivery mission from an editable,
stopped workshop; its connections become part of the reference. Choose a delivery payload, locked starting
parts, destination, title, description and optional hint. The remaining parts
become the reference solution and determine the initial part inventory.

**Export private draft** saves a version-1 JSON file containing both the mission
and its reference solution. Keep that file private; it is not a player share link.

**Reopen private mission draft** accepts a previously exported file, even without
an editable live workshop. The authoring panel restores the title, description,
hint, destination, target and starting-part selection. Review or change them,
validate again, and export the updated draft. The original file and workshop
remain unchanged. Closing returns keyboard focus to the launch control.

The import is local: it never creates a room, sends the reference to a server,
grants progress, or publishes content. It rejects files above 256 KiB, malformed
JSON, unsupported versions and altered budgets, goals, IDs or extra properties.
The importer rebuilds the original part order and verifies the entire document
against the existing authoring rules before opening. Failed imports can be retried.

**Validate reference locally** runs a bounded physics check on the starting scene
and reference. A reopened draft is not automatically marked solved. Local
validation is not server verification, and a valid private draft may still be
unsolved. Later sections cover connections, objectives, publication, sharing
and moderation.

**Export player challenge file** reruns local validation and, only if the reference
solves a nontrivial starting scene, saves a separate versioned player-preview
file. It contains the starting scene, delivery target, inventory, budget, title,
description, engine version and tick limit. The private solution and optional
hint are excluded by default. Review the title and description before sharing.
Cancellation, invalid drafts and unsuccessful validation never export a player
file. This preview format is not a server publication receipt, share link or
source of campaign progress.

## Play a local challenge

Use **Campaign → Custom → Open player challenge or saved attempt** and select the exported
player JSON (not the private author file). The importer checks the engine and
schema versions, bounds, fixed starting parts, delivery goal and exact inventory.
The player sees the mission and a scene preview, adds available parts by X/Y
coordinates and rotation, edits or removes those parts, then selects **Test
construction**. The same physics solver checks the real delivery goal within
900 ticks; the test is cancellable and leaves the construction editable.
Starting parts cannot be moved or removed and inventory limits are enforced by
the shared rules, not just by disabled buttons. A trivial starting scene is
rejected. The player never needs the author's reference. This is a numeric,
local preview, not the full canvas editor, server-authoritative publication
or shared room.

## Save and resume player attempts

Select **Save attempt checkpoint** to store the challenge and added parts on
this device. Each save creates an independent snapshot (up to 32, with no silent
eviction), so another tab cannot overwrite it. The **Saved attempts on this
device** list in Custom opens a checkpoint even without the original file.
Restore validates the engine, mission schema, locked scene and inventory again.
A damaged or incompatible checkpoint can be removed without affecting others.

Manual checkpoints are independent of automatic recovery. Every accepted
construction edit queues an automatic local save. The status reports when the
write is committed; failed writes can be retried without losing the editable
construction. Open **Automatic recoveries on this device** to recover after
closing or reloading. A resumed attempt starts a new recovery on its first edit,
so independent tabs never overwrite each other. The separate recovery library
holds up to 32 sessions; remove older recoveries when full. Neither library
silently evicts data. Local test outcomes are not persisted as victory receipts:
run the restored construction again. Browser data deletion removes local
checkpoints and recoveries. Device sync is not included.

**Export attempt file** saves the same challenge and construction in a separate
versioned JSON. Open it using the player file picker on this or another device.
Import validates the engine, schema, part budget, locked IDs and available types;
no victory, credit or reference solution is stored. Test the restored construction
again. This file also works when browser checkpoint storage is unavailable.

## Server publication groundwork (not exposed)

The internal Worker verifier accepts only a canonical private draft and a
separate player attempt for the exact same mission. It reconstructs the public
challenge from the draft, checks locked parts and inventory, and independently
replays the submitted player construction. Trivial or unsolved submissions
produce no stored revision. The content-addressed revision covers engine,
starting scene, goal, stock and player-facing text. The server-generated
reference and tick count are stored separately in one atomic write; existing
revisions are immutable and exact retries cannot overwrite them. Internal
storage is bounded to 32 revisions per owner namespace and one active
verification per store instance. The owner HTTP boundary is wired but disabled in production. Public listing,
sharing and publication UI remain release prerequisites.

### Authenticated owner API (disabled by default)

The existing profile Worker routes `POST /games/profile/kinetic/custom-submit`
and `custom-read` to the authenticated owner's Durable Object only when both
`PROFILE_API_ENABLED` and `CUSTOM_PUBLICATION_ENABLED` are enabled. Both remain
zero in deployment configuration. Requests require an exact same-origin POST,
a valid current profile session, and an explicit expected profile ID. Submit
accepts `{expectedProfileId, submission}` (the existing draft/attempt envelope);
read accepts `{expectedProfileId, revisionId}`. The server bounds streamed
JSON to 256 KiB for submission and 1 KiB for reads, serializes access against
session changes, and reserves one verification per profile per 30 seconds
before running physics. This cooldown survives reconstruction and applies to
failed attempts. Only the solution-free revision is returned, never its stored
reference. Cross-profile reads, malformed payloads, forged wins and stale
sessions are rejected. There is no public listing or sharing endpoint yet.

### Author verification panel

When both server gates are enabled and the current guest profile is authenticated,
Campaign → Custom displays a collapsed **Verify and save a private mission
revision** section. Export the private draft, play its matching challenge, and
export the player attempt. Select both files, then explicitly choose **Verify
and save to my profile**. The client rejects mismatched revisions before upload;
the server independently checks the construction and stores a private revision.
A successful response shows the exact verified revision ID. No reference is sent
to a public route. Availability is probed with only the expected profile ID;
when disabled, no upload controls appear. Files are not changed by a failed or
cancelled submission. Stopping the wait cannot guarantee the server stopped,
so retry after the cooldown. This workflow is not a public share link.

### Player share capabilities (gated transport)

When both existing release flags are enabled, an authenticated owner may call
`custom-share` or `custom-revoke-share` with the expected profile ID and exact
verified revision ID. Issuing a new code replaces the previous code for that
revision; it expires after seven days. Only a hash of the random 256-bit secret
is stored. At most one active player code per revision is retained. Revocation
never modifies the immutable mission. A guest uses a bounded same-origin JSON
POST to `custom-shared-read` with the code; the server returns only the verified
player challenge, not the private reference, hint or profile data. Codes are
bearer capabilities: anyone with a valid code can read that revision, and
revocation cannot erase a previously downloaded challenge. No code is placed
in a query string. Both flags remain disabled. Link-generation and guest
launch UI, viewer/editor modes, remix attribution and community moderation
are still required before full P04 acceptance.

### Share-link UI

In the gated author panel, open **Manage player sharing**, select the verified
revision (or enter a previously saved revision ID), and generate or replace a
player link. Copy the read-only link; revocation invalidates its server access.
The recipient opens the dedicated Kinetic shared-mission page, explicitly
chooses **Open player mission**, then uses the regular local construction and
checkpoint tools. No account is required. The capability travels in the link
fragment, is removed from the address bar, and is sent only in a same-origin
POST without profile cookies. The page has no index or referrer metadata
exposing the capability. Keep the original link for later visits. Production
sharing remains disabled until release gates pass. Viewer and editor share
modes, remix attribution and moderation remain pending.

### Your verified private missions

When private publication is enabled, open **Your verified private missions** in
Campaign → Custom and choose **Load saved revisions**. The library shows up to
32 authenticated-owner revisions, newest first, by title and a short immutable
revision ID, with description and part budget. Select one to download its
solution-free challenge or manage its player link without entering an ID. Refresh
to discover newly saved revisions. Listing uses a bounded same-origin
`custom-list` POST containing only the expected profile ID, and the server
revalidates the stored revision digest before returning summaries. The list
contains no reference solution, hint, access code or token hash. It remains
private and inaccessible when the release gates are disabled.

### Viewer access

Choose **Viewer — inspect only** or **Player — build and test locally** in
**Manage mission sharing**. Each mode has its own seven-day capability; rotating
or revoking one leaves the other intact. Existing player links retain their
permissions. A viewer opens the read-only scene, goal, inventory and locked
parts without construction or checkpoint controls. The role comes from the
server's stored capability, not a URL parameter. Both modes expose only the
solution-free challenge. Viewer mode controls this application's experience;
it cannot prevent recipients from independently copying information they can
read. Editor mode and attributed remixing are not enabled yet. All sharing
remains behind the existing disabled release flags.

### Editor access and private remixes

Choose **Editor — create a private remix** to grant a separate seven-day link.
Like player access, it exposes only the solution-free challenge. The recipient
builds their own construction, then chooses **Create private remix draft** to
edit the title, description, hint, destination and locked starting parts. The
new reference contains only the recipient's added parts; no original private
reference or hint is copied. Export the draft and independently solve the new
player challenge before submitting it for verification. The original revision
is immutable. A source revision ID is preserved in the private draft, player
challenge and resulting content digest. This is a source attribution claim,
not cryptographic proof of authorship or permission for independently imported
files; the editor link supplies the exact digest-checked parent ID. A recipient
can edit only their local copy, never the original owner's published revision.
All remote sharing and publication remain gated. Community moderation and
broader sandbox authoring remain pending.

### Community moderation foundation (internal only)

A separate bounded review store is implemented before any public directory route
is exposed. A trusted caller submits an existing verified owner revision for
explicit review; ordinary private verification does not list a mission. The
review store saves a digest-checked, solution-free snapshot atomically with its
pending entry. It rejects public text containing markup, hidden formatting,
URLs or email-like addresses. Structural filtering is not content moderation:
a trusted reviewer must approve the exact revision before the catalog exposes
it. Approved listings contain only the opaque listing ID, immutable revision,
plain text, part budget, part kinds and tick limit. A new report from a distinct
authenticated reporter quarantines the listing until review; report reasons
are fixed categories and reporter IDs are hashed per listing. Owner withdrawal
removes public access and cannot be overridden by approval. Reports never alter
the owner's private revision or reference. Limits are 64 entries, eight per
owner and 16 distinct reporters per listing. Entries are not silently evicted.
This is an internal storage and state-machine layer, not a deployed moderation
service. Moderator authentication, reporter admission/abuse safeguards, retention,
public browser and owner opt-in transport must be completed before enabling it.

### Gated community transport

The community service uses a reserved Durable Object name in the existing
profile namespace, inaccessible as a normal profile ID. Three flags must be
explicitly enabled: `PROFILE_API_ENABLED`, `CUSTOM_PUBLICATION_ENABLED` and
`COMMUNITY_API_ENABLED`. All are disabled by default. Same-origin JSON POSTs
under `/games/profile/kinetic/community-*` are bounded and no-store. Listing and
reading expose only approved snapshots. Owner-list, submit, withdraw and report
require a current authenticated profile and matching expected profile ID. The
router fetches the verified revision from the authenticated owner's object,
never trusting a client-supplied revision. Review and decide additionally require
an explicitly configured `COMMUNITY_MODERATOR_PROFILE_ID` and a live session
for that exact profile; no moderator is configured by default. A decision is
conditional on the reviewed report count, so a new report invalidates stale
approval. The moderator receives only listing metadata and report categories.
No credentials are forwarded to the catalog. This does not yet provide a
moderator UI, production abuse admission or retention policy; keep gates off.

### Community mission browser

When the three community release gates are enabled, **Campaign → Custom →
Community missions** loads the bounded approved catalog without sending profile
cookies. Search by title, description or part name, filter by part category,
part-budget complexity and duration, and sort by submission order, title,
budget or tick limit. Current custom delivery missions all have a 15-second
simulation limit; the budget is a complexity proxy, not a measured difficulty
rating. Opening a listing checks the immutable revision digest and displayed
summary again before launching the local player. Signed-in profiles can report
using a fixed safety reason. A recorded report removes the listing from the
local browser pending moderation; refresh retrieves the latest approved list.
After building at least one part, **Create private remix draft** forks the
listing into a private draft attributed to its digest-checked revision, as an
editor link does. The community revision stays unchanged.
Disabled transport renders no community controls. No private reference or
profile credentials are returned in public responses. Owner opt-in UI,
moderator review UI, retention/abuse acceptance and production verification
remain required before release.

### Owner publication controls

In **Your verified private missions**, load and select a revision, then open
**Publish to community**. Check its current status before any write. If it has
not been submitted, review the exact public title and description and explicitly
confirm consent. Submission requests review of only that immutable verified
revision, not a draft or reference. The panel shows pending, approved, flagged,
rejected and withdrawn states; refresh to discover moderator changes. A
separate confirmation is required to withdraw the listing. Withdrawal never
deletes the private revision and cannot recall downloaded challenges. A failed
or uncertain write requires a fresh status check before another write. The
community service remains disabled by default, and unavailable or signed-out
sessions cannot publish through these controls.

### Community moderator review

An authenticated, configured moderator can open **Community moderation** under
Campaign → Custom. Unauthorized or disabled review access does not display the
panel. The bounded queue shows pending and reported revisions. Inspect a
listing to load its exact digest-checked mission, starting scene, objective,
stock, public text and report categories (never reporter identities or private
reference solutions). Confirm that the content has been reviewed before
approving or rejecting it. The conditional decision includes the reviewed
state and report count: withdrawal, a concurrent decision or a new report
invalidates the old review. Approval revalidates the stored snapshot on the
server. Errors require refreshing the queue before another decision. The
moderator ID remains configured server-side and all release gates remain off.

### Report admission and burst limits

Community report writes are serialized with the catalog and persist a bounded
rolling admission ledger in the same atomic storage write as quarantine. A
profile can submit at most three new reports across listings in ten minutes;
the catalog admits at most 16 new reports in that window across all profiles.
Duplicate reports, unavailable listings and per-listing capacity denials do
not consume this quota. The ledger stores at most 16 domain-separated hashed
profile pseudonyms and timestamps, never raw profile IDs, session tokens, IP
addresses or free-text reports. Expired events are ignored and removed on the
next accepted report; physical idle-time deletion is not yet implemented.
Storage failure leaves both the listing and admission ledger unchanged, and a
corrupt ledger or backwards clock fails closed. These limits constrain rapid
quarantine abuse, including across object restarts and concurrent requests.
They do not establish distinct human identities or eliminate distributed
profile-creation abuse. Retention, upstream admission, operational moderation
and real release acceptance remain required; keep the release flags disabled.

### Community retention and scheduled cleanup

Rejected and withdrawn listings remain hidden immediately. Their community
snapshot, listing metadata and attached report history expire 30 days after
retirement; the author's private verified revision is not touched. After
expiry a deliberate resubmission receives a new listing ID and needs fresh
moderator approval. Legacy terminal records without a timestamp begin the
30-day retention window at first maintenance. Live, pending and quarantined
listings are not silently evicted or approved. A reserved catalog Durable
Object alarm removes expired snapshots even with no user traffic or disabled
release flags. The serialized cleanup deletes terminal snapshots before
removing their index entries, so failed writes are safely retryable and no
active listing is exposed or orphaned. The temporary report-admission ledger
also expires via the alarm after its ten-minute rolling window. Storage and
alarm failures leave writes unaccepted or retryable; the service does not
claim that backups or downloaded copies are erased. Full profile deletion,
upstream identity admission, operational moderation and production acceptance
remain separate release gates.

### Guest profile creation admission

Before allocating a new profile Durable Object, the Worker reserves a slot
in a separate fixed-name admission object. Creation requires the trusted
Cloudflare ingress address and a configured 32-byte random hexadecimal
`PROFILE_CREATION_ADMISSION_SECRET` Worker secret; missing configuration fails
closed. The Worker HMACs the normalized address (IPv6 /64) with that secret.
Only the keyed pseudonym reaches admission storage. At most four creations
per source and 32 total are reserved in a rolling hour; a denied reservation
never allocates a profile object. Reservations persist across restarts, and
an alarm removes expired pseudonyms even without new traffic. A failed later
profile creation still spends its reservation, preventing retry abuse.
Existing profile read, transfer, redemption and sign-out are unaffected.
The global cap is a conservative initial deployment ceiling, not proof of
human identity; distributed traffic can exhaust it and shared networks may
share a quota. The secret must be provisioned securely before enabling the
profile service. No secret is checked into source control. Production flags
remain disabled pending acceptance, upstream traffic protection, and privacy
review. This admission only bounds new profiles, not all profile requests.

### Request admission and stalled-stream protection

Custom mission, community and profile-creation JSON readers enforce a total
10-second request-body deadline as well as their byte limits. Client aborts
cancel reads; cancellation does not wait for an uncooperative producer. Owner
uploads are read before entering the profile queue, and live authentication
still occurs inside the queue before processing. Only one guest share read
can occupy or wait in an owner's queue at a time; an owner request can follow
that guest, and further guests receive a retryable busy response until the
owner operation finishes. These controls limit per-object queue and stream
abuse; they do not provide global admission for arbitrary guessed profile IDs.
All existing release flags stay disabled pending operational acceptance.

### Unlink a workshop from a guest profile

An authorized editor or owner can open **Guest profile and device transfer →
Unlink this workshop**, confirm, and stop the current participant's future
credit deliveries to the signed-in profile. The same-origin unlink endpoint
requires both active room membership and profile credentials plus the expected
profile ID; it cannot unlink another participant or another profile. Repeated
unlink requests are harmless when no link exists. Local workshop achievements
and already delivered profile achievements are retained. A transfer already
in flight may finish; unlink cannot recall it. Newly established links have a
unique durable link ID, so even relinking to the same profile cannot let an old
acknowledgement mark newly earned credit as delivered. Legacy links remain
readable. The profile API release flag stays off; this is not yet complete
profile erasure or cross-room deletion.

### Profile mutation body admission

Transfer redemption and profile mutation requests now share the bounded JSON
reader. Malformed, oversized, aborted and timed-out bodies cannot silently
become an empty mutation request. Transfer issuance and other-device
revocation require the expected profile ID; ordinary sign-out may still clear
an expired session. Existing signed-in requests continue to authenticate at
the destination object. This is an input-admission repair, not profile deletion
or protection against distributed requests to guessed profile IDs.

### Isolated local mission verification (C04)

Local author reference checks, player-file export verification and player
attempt simulation run in a dedicated module Web Worker rather than the UI
thread. Each job uses the existing canonical mission decoders and the same
bounded 900-tick solver as the server. Only a small outcome (solved with
integer ticks, trivial, unsolved, or error) returns to the UI; export still
projects the canonical draft without its private solution or hint. Cancel or
close terminates the job, and a 30-second local deadline also terminates it.
Worker startup or execution errors are shown without falling back to blocking
UI-thread physics. No local result is a server publication receipt. This
isolation does not yet implement the C04 bounded alternative-search planner.

### Profile-local erasure boundary (not yet exposed)

The ordinary profile object now supports an internal erasure primitive. Under
the profile queue, it authenticates the initiating session and commits a durable
revocation marker before attempting physical deletion. Every old device session,
transfer, share capability, verified credit and immutable mission is denied as
soon as that marker exists, even when deletion fails. Cleanup enumerates the
isolated profile's keys in bounded deletion batches, removes old and unindexed
records, and retries via its alarm; the minimal marker remains to prevent ID
reuse and late credit restoration. Reserved catalog and admission objects never
run this cleanup. A terminal internal 410 credit response drops the matching
room delivery link without removing room achievements; a stale reply cannot
remove a replacement link. A nonpending room link still requires explicit
cross-room cleanup. This primitive is deliberately not exposed to a browser:
community erasure, distributed link cleanup and a resumable authenticated
orchestration must be implemented first. All feature gates remain disabled.

### Bounded nearby solution search (C04)

For small delivery scenes (at most 12 starting parts) with one placed
platform, ramp or supported track, the player can explicitly choose
**Search nearby support positions**. The module worker tests at most eight
positions on a 24-unit neighborhood, at the same angle and with the same
part, skipping out-of-world or mechanically invalid candidates. It checks
the starting scene once and uses the same authoritative 900-tick solver
for each candidate; no reference solution, private hint or additional stock
is read. The first solved alternative is reported as coordinates and ticks.
The original construction and checkpoints are not changed. Use Edit to
try the suggested position. No match is not proof of unsolvability. The
existing cancellation and 30-second job deadline also apply. This is a
limited geometric search, not a general planner or publication receipt.

### Community profile erasure (internal)

An erased profile's owned listings are made terminal before their snapshots
are deleted, then removed from the catalog index. Other authors' missions are
unchanged. Reporter pseudonyms on other listings are replaced by fresh random
values, retaining only anonymous categorical safety evidence and report counts;
this does not lift a quarantine or silently approve a mission. The erased
profile's rolling report quota pseudonym is removed. Interrupted cleanup is
idempotent and can resume from the durable pending profile record. A read-only
internal status check runs within the serialized catalog submit/report operation,
so an earlier authorized request cannot restore erased data after cleanup.
The status check never enters the profile mutation queue, avoiding a circular
wait while erasure holds that queue. Only a durable erasure marker authorizes
the internal catalog purge; cleanup continues even if community feature flags
are switched off. The profile-local erasure primitive records the pending
community identity in the same write as revocation and clears it only after
catalog cleanup is confirmed. This remains internal, not a public deletion
control. Cross-room nonpending links and end-to-end deletion acceptance remain.

### Configurable simulation duration (P04/C04)

Custom mission authors can select a duration from one to fifteen whole
simulation seconds. All reference, player, nearby-search and server
publication checks enforce the chosen fixed-tick deadline; community filters
and mission descriptions show the same duration. Worker replies outside the
selected deadline are rejected. This is simulation time, not wall-clock or
editing time. Existing drafts omit the optional maxTicks field for the default
900 ticks, preserving their canonical representation and published revision
hashes. Shorter durations are included in the immutable revision and survive
private import, export, remix and checkpoints. The existing resource ceiling
remains 900 ticks, and no publication gate has been changed.

### Optional construction area (P04/C04)

Authors can restrict added part centres to an inclusive rectangular region
in workshop coordinates. Enable the restriction in the draft, then edit the
four bounds. The initial suggestion encloses the captured workshop with a
small margin. Locked starting parts and motion during simulation are not
restricted; the rule concerns placement, not a physical wall. Reference
validation, player edits, imported attempts, nearby search and authoritative
publication share the same boundary check. Player and viewer previews show
the region and its coordinates; player fields use the matching limits.
The unrestricted default is omitted from both draft and player files, so
legacy revision IDs are unchanged. Restricted areas are included in the
immutable revision and preserved through private import, recovery and remix.
Connection budgets and additional objectives remain separate work.

### Independent part stock and placement budget (P04/C04)

The private draft editor can now offer alternative part types and set a
total number of added parts independently of the available inventory.
By default the stock and budget still match the captured reference.
Each available type has a positive whole count, no greater than the
total placement budget; aggregate stock can exceed the budget but cannot
exceed the 240-part resource ceiling. Locked parts do not consume the
placement budget, and locked parts plus that budget cannot exceed the
workshop limit. Both limits apply to the author reference, player edits,
file imports and server replay. The add control is unavailable once
the overall budget is exhausted, even if other types remain. Imported
drafts and private remixes preserve the selected rules; unchanged default
rules retain their original canonical shape and revision digest. Connection
stock and additional objectives remain separate work.

When community gates are disabled, the same-origin catalog availability probe
returns only a non-cacheable disabled marker, without contacting the catalog.
The browser hides community controls; all other disabled actions remain closed.

### Additional objectives (P04/C04)

Open **Additional objectives** in the private draft editor to add up to
three more goals beside the primary delivery. Each one is either **Deliver a
payload** to a destination or **Knock over a part** that starts upright. Each
objective uses a different loose starting part, which becomes locked. All
objectives must hold at the same simulation tick, so the reference, player
tests, nearby search and server replay use one shared win rule. Player,
viewer, community and moderator previews list and draw every objective.
Drafts without extra objectives keep their original canonical shape and
revision IDs. Forged player files with reordered, moved, duplicated or
unsupported objectives are rejected. Labels ship in all nine app languages.

### Author-shared hint and solution (P04/C04)

**Player help** in the draft sets what players may reveal: nothing (default),
the hint, or the hint and the full reference solution. The choice is part of
the private draft and of the immutable revision, so drafts without it keep
their revision IDs. Players see **Show the author’s hint** and **Load the
author’s solution** only when shared, and open them when they choose. The
shared solution carries player part IDs and loads like a construction. Server
publication replays a shared solution and rejects the revision when it fails
the mission. Decoding rejects forged help: empty hints, foreign part IDs or
more parts than the budget.

### Versions of your own revisions (P04/S02)

In **Your verified private missions**, select a revision and open its private
draft file to start a new version. The draft names the selected revision as
`previousRevisionId`, which becomes part of the new immutable revision.
Publication rejects a version whose earlier revision the same profile does not
own. The library shows **Replaces your earlier revision** with its title and
short ID. Earlier revisions, their links and community listings stay
unchanged; drafts without a version link keep their revision IDs.

### Connection budgets (P04/C04)

A captured workshop may now hold connections: wires, gears and belts, ropes
and hoists, springs, rigid joints and air hoses. Each captured connection
becomes part of the reference solution, stored in capture order as
`solutionWires` endpoint pairs on the generated part IDs. The draft sets a
budget per connection kind (`wires`, `transmissions`, `ropes`, `springs`,
`welds`, `hoses` on the level, as campaign levels do). By default each budget
equals what the reference uses. The author may raise any of them up to the
240 ceiling. A kind without a budget allows no connections.

A file never states a connection's type. One shared builder,
`machine-custom-connections.ts`, rebuilds each link from its endpoints with
the campaign connection rules, then checks the per-kind budgets. Rope,
spring and joint lengths follow the part positions. A draft
whose rebuilt type differs from the captured one is rejected. Reference
validation, player tests, imported attempts, remixes and server publication
all use that builder. Nearby search stays limited to attempts without
connections.

Players see the remaining budget per kind. **Connect parts** picks two parts,
starting or added, and adds the connection the rules allow. Each connection
can be removed, and removing a part removes its connections. Attempts,
checkpoints, recovery, the author-shared solution and private remixes carry
connections as `wires` endpoint pairs. `verifyCustomPublication` replays the
author attempt and a shared solution with their connections and keeps them
in the reference proof.

Drafts, player files, attempts and revisions without connections omit every
new field, so their canonical shape and revision IDs are unchanged. New
messages ship in all nine app languages.

### Workshop profile erasure boundary (internal)

An internal room-only POST can remove every pending or already delivered
link for a revoked profile, without touching local earned credits, other
members' links, or workshop history. The room mutation queue serializes
cleanup with link changes and delayed delivery acknowledgements. A read-only
profile status check must confirm a durable erasure marker before cleanup;
missing or active profiles are denied, and transient failures are retryable.
Repeated successful cleanup makes no further writes. The public Worker does
not expose this route. Distributed room discovery, migration of historical
links, and resumable profile-driven orchestration are still required before
exposing deletion; orchestration must not hold the profile mutation queue
while waiting for a room. Existing release flags remain disabled.

### Durable workshop discovery for profile erasure

Before a new workshop link is committed, the room's authenticated link
request records its canonical Durable Object name in the profile's
serialized mutation queue. The profile stores one durable key per room;
repeat registrations are idempotent, and public/private room names cannot
collide. A failed registration denies the link rather than creating an
untracked association. Registration is conservative: failed links and
subsequent unlinks can leave a discovery key until profile erasure.
Revoked profiles cannot register new rooms. This is a forward-only
discovery boundary, not the deletion feature: historical inactive links
still need migration and the profile cleanup must consume the registry
outside the profile mutation queue before exposing public deletion.

### Resumable profile-driven workshop cleanup (internal)

Revocation atomically records the pending workshop cleanup identity.
The cleanup alarm runs outside the authoritative profile mutation queue,
so in-flight room authorization cannot deadlock with a profile waiting
for room cleanup. At most eight registered rooms are processed per batch;
a discovery key is removed only after that room confirms durable cleanup.
Unconfirmed rooms are retried, including after object restart. Physical
profile deletion waits until every registered room has confirmed cleanup.
The revocation marker remains after all private data is removed.
This orchestration covers recorded rooms only; legacy inactive links
still require an inventory/migration before public deletion is enabled.

### Authenticated profile deletion request (gated)

The same-origin POST deletion action requires the active profile cookie,
an exact expected profile identity and explicit confirmation. It returns
202 only after durable revocation and retry scheduling succeed, and clears
the initiating browser's profile cookie. Every device and pending transfer
is revoked immediately; distributed data cleanup continues by alarm.
An accepted request is not a claim that physical deletion is complete.
The active profile response advertises deletion capability only when both
the profile API and independent PROFILE_ERASURE_ENABLED flags are enabled.
The new gate defaults to 0 until historical link migration or absence has
been verified, the user confirmation UI is ready, and release acceptance
passes. No existing release gate is enabled by this implementation.

The guest profile panel displays a deletion control only when the server
advertises the capability. It explains irreversible profile removal and
preservation of shared workshop history, requires a checked confirmation,
supports cancellation, and announces acceptance without claiming cleanup
has completed. Keyboard focus enters the confirmation and returns on
cancellation; after acceptance the profile section remains reachable.

### Production profile inventory (rollout evidence)

The Kinetic profile inventory workflow performs read-only Cloudflare API
queries on main, using the existing deployment credential only during
the inventory step. It checks the profile API configuration is disabled,
identifies the production MachineProfile namespace and walks its object
inventory. Only aggregate counts appear in logs; no identifiers, binding
values or credentials are printed. Nonzero stored objects, incomplete
pagination, ambiguity or API errors fail the audit. The audit makes no
changes to live storage and does not enable any flag.

A zero count is evidence about existing profile storage, not a standalone
proof of historical room-link absence. Cross-check the complete version
and deployment history for the period before room registration, including
any out-of-band deployments or storage resets. If this cannot be verified,
migrate existing room associations before enabling deletion. Keep the
profile and deletion flags disabled until the release gates pass.

### Historical production gate audit

The same inventory workflow now inspects Cloudflare Worker versions and
deployments back through a baseline before 2026-12-07 00:00 UTC, earlier
than the first profile API commit. It checks contiguous version numbers,
each deployed version (including rollbacks and traffic splits), and the
profile binding configuration. Versions without the profile binding and
flag predate the feature; versions with either must explicitly disable
the profile API. A changed latest version or deployment, missing baseline,
unexpected binding, incomplete history or failed request prevents a pass.
Storage counts are rechecked after the history audit.

The workflow uses only the documented read-only Worker versions and
deployments APIs and logs aggregate counts, not version IDs, authors,
binding values or credentials. Cloudflare version retention and any
untracked external storage resets limit this evidence; no feature flag
is changed automatically. Release and acceptance checks still apply.

### Isolated Worker deletion acceptance

The dedicated Kinetic profile erasure acceptance workflow builds and
starts a local Worker with temporary Durable Object storage and a
synthetic creation-admission fixture. Only this loopback process has
profile and deletion flags enabled. The test creates two profiles,
a second device, a pending transfer and two private workshops.
Both old workshop links must have acknowledged credit before deletion.
The test checks consent and origin failures over HTTP, then uses a mobile
Chromium browser with the original disposable session to exercise keyboard
confirmation, cancellation, reset consent, one real deletion request, cookie
clearing, focus restoration, a native 24px checkbox with a 44px label target,
confirmation panel reflow, 44px profile disclosure targets and the supported
automated WCAG 2.2 AA checks.
It verifies both devices and the transfer are revoked, then waits for the real
cleanup alarm. Both workshops must accept a replacement profile without
an explicit unlink, and the local/shared credit responses must remain
unchanged. The unrelated profile stays active. Temporary storage is
discarded; no production user or credential is used. The destructive browser
scenario is restricted to the same fixed loopback origin as the HTTP checks.

### Verified profile erasure rollout evidence

The historical audit [47935174846](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47935174846)
on 2026-12-07 UTC found zero profile objects, including zero stored
objects, before and after auditing 47 Worker versions and 47 deployments.
All inspected versions with profile bindings explicitly disabled the API.
The isolated real-Worker acceptance
[47935073216](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47935073216)
on source `f2d3bfa2` passed its build, two settled workshop link removals,
two device revocations, outstanding transfer rejection and unchanged
workshop credit responses. This is local acceptance, not live release
evidence. The dedicated workflow also runs strict Games types, lint and
focused profile regression tests. Its concurrency is configured not to cancel
an in-progress acceptance; a cancelled run can be retried for the same source.

The rerun of [47979217799](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47979217799)
on source `c5bd030a` passed formatting, lint, strict types, 67 focused tests,
build and real mobile browser confirmation, including automated WCAG 2.2 AA
checks, cancellation, focus restoration and cookie clearing. It also passed
the original alarm-driven unlink and revocation assertions. The earlier
production transport run [47970747299](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47970747299)
passed on `b7420acd`, not the current candidate. Production activation remains
gated on cumulative checks, exact-source release acceptance and profile
abuse/admission rollout requirements.

### Bounded workshop associations (S02)

An ordinary profile can record up to 256 distinct workshop identities.
The registry checks the existing key first, then performs a bounded prefix
scan before admitting a new identity. Existing registrations continue
to work at capacity; a new registration returns HTTP 429 and cannot create
an untracked room link. No previous association is evicted. Public and
private room namespaces count separately.

The cap includes conservative reservations made before a failed room write
and identities that were later unlinked. Keeping those identities until
erasure avoids losing the ability to clean up after an interrupted link.
This is a lifetime discovery bound, not a limit of 256 simultaneous rooms.
The client explains capacity failures without claiming an existing link
was removed. Cleanup still confirms each stored room, including any older
registry exceeding the new cap, before physical profile deletion.

### Bounded final profile purge (S02)

Once community and workshop cleanup are confirmed, each erasure alarm
reads at most 129 profile storage entries and deletes at most 128.
One extra entry allows for the permanent revocation marker, which is
never deleted. A durable retry alarm is scheduled before each physical
deletion. Old unindexed data is removed in successive batches, including
after interrupted writes or object restarts. All sessions and transfer
credentials remain revoked throughout; the deletion acknowledgement does
not promise an immediate physical purge.

### Privacy notice (S02)

The Games privacy policy now distinguishes persistent Kinetic workshops
from the short-lived party-game rooms. English and Russian sections
explain local projects, server workshop records, optional guest profiles,
device transfer, deletion scope, retained shared history, community
visibility and anonymous safety evidence. The native privacy link is
available in Help and before guest-profile creation; it opens a separate
tab without sending the workshop URL as a referrer. Feature-dependent
behavior is described conditionally. This documents implemented behavior,
not a legal or store-compliance certification.

### Profile ingress rate protection (S02)

Enabled profile, workshop link/unlink, private publication and community
requests must pass two Worker rate-limit bindings before resolving any
caller-selected Durable Object. The initial limits are 120 requests per
source network and 600 across the service per Cloudflare location per minute.
The source key is a domain-separated HMAC of the trusted ingress network
(IPv6 /64), using the existing creation-admission secret. Raw addresses,
profile IDs and credentials are not rate-limit keys. Source denial does not
spend the shared location allowance. Missing configuration or binding
failure returns 503; throttling returns 429 with Retry-After. Disabled
availability probes and unrelated workshop traffic remain unaffected.

These are approximate, location-local limits, not a strict global quota or
protection against all distributed abuse. The durable four-per-source and
32-global creations per hour remain independent and authoritative. Shared
networks can share a limit; monitor denials before adjusting ceilings.
See [Cloudflare rate limiting](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/).
The isolated acceptance [47980861412](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47980861412)
on `ef0de551` passed 70 focused tests, strict types, lint, build and real
local Worker throttling alongside browser deletion and alarm cleanup.
The production secret, operational privacy review and release activation
remain gated; this change does not enable any profile or community flag.

### Provisioning the admission secret

The serialized Games deployment checks production binding metadata before
upload. If the admission secret is missing, both live profile flags must
be explicitly disabled. The runner generates a 32-byte random key in a
private temporary file and passes it to Wrangler's single code-and-secret
deployment. Existing secret bindings are preserved, never rotated by CI.
The file is removed even on failure; no value is printed or committed.
A post-deploy metadata check requires the secret and both rate-limit
bindings before the normal exact-source live transport smoke runs.
This checks presence and type, not the value of an existing secret.
Production activation is a separate reviewed flag change.

The English and Russian privacy notices also explain the retained revocation
marker, loss of access, keyed network pseudonyms, one-hour creation
reservations and one-minute request-rate windows. This does not assert a
Cloudflare log-retention duration or certify platform/legal compliance.

### External guest profile deletion resource

The public [Kinetic guest profile deletion page](https://games.workbench-soft.com/games/kinetic-profile/)
provides a direct route to the existing authenticated deletion control without
joining a workshop, creating a new profile or reinstalling an app. A user
can use an existing browser session or a one-time code from an authorized
device. Lost-access requests have a contact path; never send credentials by
email. Both privacy notices link to this page. Isolated acceptance exercises
transfer, confirmation, revocation and mobile accessibility without any
workshop requests. The profile flags still control availability.

Platform review (2026-12-08): [Google Play account deletion requirements](https://support.google.com/googleplay/android-developer/answer/13327111)
require an in-app path and external deletion resource when account creation
is offered; [Apple guideline 5.1.1(v)](https://developer.apple.com/go/?id=ar-ad-support)
also applies to guest accounts. The native in-app flow, Play Console Data
safety/deletion URL and any applicable store review remain separate release
evidence. Do not claim store compliance or enable a native account flow
solely on the basis of this web page.

### First live profile activation smoke

The serialized deployment checks paired declarations in the reviewed config
and compares explicit live profile and erasure flags before and after upload.
Before first activation it requires the existing secret and rate bindings,
waits for successful isolated acceptance on the exact main push commit
(up to five minutes), and reruns the read-only historical inventory under
the deployment lock. A failed, cancelled or unavailable acceptance blocks
upload. If the gate times out, rerun the failed Games job after acceptance
passes. The GitHub token is scoped to read Actions metadata. On the first transition
from disabled to enabled, it verifies the exact deployed release and signed-out
availability, creates one disposable guest profile, issues a second device and
an unused transfer, requests deletion and checks both devices and the transfer
are revoked. It never accepts a caller-supplied profile identity or credential,
creates no workshops, prints no credentials and attempts cleanup on failure
before acknowledgement. The revocation marker remains as for any deletion.
Normal deployments do not create profiles. An explicit main Games workflow
dispatch with verify_profile_activation can repeat this bounded check if needed.
A failed smoke fails the release; it is not proof of physical cleanup, and a
network failure before receipt of a credential can leave a disposable profile.
The isolated external deletion scenario also exercises the same revocation
routine with a separate synthetic source. Isolated acceptance remains
authoritative for alarm-driven cleanup. Do not
activate flags until isolated acceptance and applicable release gates pass.

Release verification requires both canonical pages to match the exact build
commit before creating the disposable profile. A previously stamped page may
be retried for up to 30 seconds per page while static deployment propagates;
missing stamps, wrong content types, HTTP errors or missing scripts still fail
immediately. Persistent mismatches fail with the page path and observed build
identity. No cache-busting alternate page or weakened source check is used.

### Web-only activation boundary

The Android and iOS Capacitor bundles use a local origin, so they keep the
profile credential in the Keystore or Keychain through the SecureStorage plugin
and send it as a bearer token over native HTTP. Without that plugin the profile
client returns disabled availability and makes no network request. The
isolated acceptance runs the compiled external deletion page with a simulated
native bridge that lacks the plugin and verifies that no profile request or
sign-in control appears. This is not
physical-device or store acceptance. Web activation does not enable native
account creation by itself; native secure identity ships in the app build, and
store Data safety/deletion URL review remains separate work. The public browser deletion page is available
independently of the installed app. Community and publication flags stay off.
The Games deploy also requires site lint as well as the Games/Edge checks.

### Verified browser activation

The checked-in `kinetic-profile-production.json` requests browser guest
profiles and erasure together. `wrangler.jsonc` retains disabled local defaults
so general browser tests and local development never need the production
admission secret. The guarded deployment validates both files and applies
only the two reviewed profile flag overrides to Wrangler. `mise run deploy`
uses the same guarded script; first activation requires the main CI context.
Do not deploy directly with Wrangler, which would restore local defaults.
After activation, ordinary guarded deploys reject an enabled-to-disabled
profile transition before upload and verify the existing admission bindings
before every enabled deployment. Roll forward with a deletion-compatible
release; do not restore an old Worker version or local flags to recover from
an incident. Any emergency shutdown that would remove deletion access requires
a separately reviewed recovery and deletion-access procedure.
The configuration alone is not evidence of activation: Games must pass the
cumulative checks and site lint, exact-source isolated acceptance and the
fresh historical inventory before upload. The live smoke must then verify
both canonical pages, signed-out availability and revocation of one disposable
profile. Community publishing remains disabled.
If acceptance or inventory fails, do not bypass the gate. If upload succeeds
but verification fails, investigate the actual deployed state and preserve
access to deletion for any profiles already created; do not assume rollback
or claim a successful release. Record exact run evidence after verification.

On 2026-12-08, [Games deployment 47989652625](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47989652625)
verified the first enabled web release (`36821dcfc42095e75bcbe0bf7976b8ebe54388c2`),
following [exact-source acceptance 47989652572](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47989652572).
Guest profile creation and authenticated deletion are available in the web
version. The historical inventory found no stored profiles before activation;
production revocation of two devices and an unused transfer passed. The
isolated test verified removal of two workshop associations, retained credits,
real throttling and native isolation. The live deletion resource, canonical
release and 2/4/12-peer room recovery passed. This is browser rollout evidence,
not a native app or store compliance claim.

### Isolated private publication acceptance

The Kinetic private mission acceptance workflow starts a fresh local Worker
with private publication and profile erasure enabled but community disabled.
Two disposable owner identities exercise server replay, the owner-only library,
all three guest share modes, an independently verified attributed remix,
capability rotation and revocation, and author erasure without removing the
recipient's private revision. The test checks canonical solution-free replies,
cross-owner and cross-origin rejection, and disabled community availability.
It never reads production credentials or changes production flags. This HTTP
acceptance complements focused UI tests; it does not replace end-to-end
browser interaction or authorize a production publication rollout.

The same disposable workflow also drives the compiled mobile browser UI in
separate author and recipient contexts: create a guest profile, upload a
matching draft and attempt, verify the canonical revision and load the owner
library, generate viewer/player/editor links, solve locally as a player,
create an attributed private remix as an editor, and reject rotated and
revoked links. The test checks the fragment is removed, guest access sends
no profile credentials, the private hint is absent, and automated WCAG 2.2
AA and reflow checks pass. All publication flags remain unchanged in production.

Private publication and saved-revision summaries and both share disclosure
buttons use a 44px minimum touch target and visible keyboard focus. Sharing
buttons explicitly announce expanded/collapsed state and preserve the selected
mode while closed. Opening a disclosure does not generate or revoke a link.
The isolated mobile browser acceptance checks all four targets, opens sharing
with a touch tap, then closes and reopens it with focused Space/Enter activation.
It checks the expanded state and visible Access mode, including after its WCAG
2.2 AA scan. Failures report only disclosure, focus and visibility metadata,
not capability links or profile credentials. Focused CI also exercises the
publication form and saved-revision library, and tests select the disclosure,
issue and revoke actions by name rather than position.

Header mission-picker typography and mobile label hiding are scoped to
`#mission-selector` so they never hide labelled fields in the nested Campaign
dialog. Mobile acceptance explicitly requires visible upload, saved revision
and sharing controls; the general campaign smoke also exercises the generated
mission form on mobile.

Opening another capability link in the same tab is a same-document fragment
navigation. The page consumes and removes the new fragment, cancels any stale
read, returns to the masked access form and requires explicit activation again.
An earlier viewer, player or editor session does not grant access to the new
link. Navigation is registered before the access form is painted. Invalid
fragments are cleared without a request, both on initial load and after
same-document navigation. Browser acceptance
checks the new code has been captured before activating each role or revoked
link, including same-tab navigation without an HTTP navigation response.

The shared-mission page also provides 44px minimum disclosure targets and
visible focus for its locked-starting-parts summary. The browser acceptance
checks the real target height and explicit opening before any share request.

### Guarded private publication deployment

The isolated acceptance on `95bc713d8080f9e182ac16cd303a91333fd2357a`
([48002303143](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48002303143))
passed 110 focused tests across 44 files, formatting, lint, strict types,
build, HTTP and mobile Chromium acceptance. The
[Games release](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48002303159)
verified the exact deployed source and 2/4/12-peer transport. Both publication
flags were disabled in that release.

The reviewed production configuration explicitly controls private publication
while leaving community disabled. Local defaults remain disabled. A first
private activation requires already enabled profile creation and deletion,
existing admission bindings and successful private mission acceptance on the
exact main push. Routine deployments cannot silently disable existing private
missions or enable the community catalog. After deployment the runner verifies
both flags and read-only anonymous owner, malformed share and disabled catalog
responses without sending credentials or creating data. The shared mission page
is stamped and checked against the same release as the main and deletion pages.
This prepares the release guard; the flags stay disabled until a separate
bounded live publication/revocation acceptance and rollout review are ready.

### First private publication activation smoke

The deployment runner verifies the exact release marker and canonical pages
before checking private publication boundaries. On the first activation only,
it exercises one newly created disposable guest profile using a fixed synthetic
mission, verifies canonical owner and guest payloads, issues viewer, player
and editor links, rotates the player link, revokes the viewer link and confirms
all links fail after profile deletion. The profile is deleted in a finally
block even if an intermediate assertion fails. No existing profile credentials
are accepted or printed, and no creation retry is attempted. The same lifecycle
runs against the disposable loopback Worker in CI; failure-path tests verify
cleanup and bounded profile creation. Community remains disabled. This change
prepares activation but does not enable the production publication flag.

### Reviewed private publication activation

The disabled guarded release `9a4edd7740f6ee8249c3ce3c4fc7d1252175dd4e`
passed [private acceptance 48009743766](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48009743766)
and [Games deployment 48009743723](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48009743723).
The Worker confirmed both publication flags disabled, active profiles and
admission bindings, the exact release, canonical pages and live 2/4/12-peer
recovery. The separately reviewed activation enables only private publication.
The reviewed config's `PRIVATE_PUBLICATION_ACTIVATION_PENDING` marker is not a
Worker binding. While pending, each candidate requires exact-source isolated
acceptance and one disposable live lifecycle, including when an interrupted
previous deploy already enabled the flag. The acceptance workflow covers Games
changes so a superseding commit can satisfy the same exact-source gate. Clear
the marker only after recorded successful live activation evidence; routine
verified deployments do not create synthetic profiles. Community remains off.

### Verified private publication rollout

On `d332ab5d42b780a56de9818e4ff40a7669207803`,
[private acceptance 48010681408](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48010681408)
passed formatting, lint, strict types, 122 focused tests in 48 files, build,
HTTP and mobile browser acceptance, and the disposable profile lifecycle.
[Games 48010681491](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/48010681491)
passed all 3,800 tests in 742 files, site lint, Edge checks, build and deploy.
Its serialized deployment confirmed the exact-source acceptance gate and
Worker version `6ef814af-7699-4d5f-bedc-fafacf69b992` with private publication
and profiles enabled and community disabled. One newly issued disposable
profile published a verified private revision, read all three share roles,
rotated and revoked links, then erased the profile; all issued links were
subsequently denied. Exact canonical pages, assets and live 2/4/12-peer
transport also passed. The pending marker is now cleared; routine deployments
retain the enabled private service without creating a synthetic profile.
Community remains disabled. This is scoped web publication evidence, not
verification of all W12 requirements or native publication support.

### Isolated community moderation acceptance

The community acceptance workflow uses fresh local Wrangler storage and four
synthetic guest profiles. A first local Worker creates the moderator without
moderation access. It then restarts on the same disposable storage with that
profile's opaque ID configured as moderator; the credential stays in a
private temporary fixture. Two distinct authors publish immutable revisions
and explicitly opt in. The real HTTP route verifies anonymous and cross-owner
denials, pending privacy, conditional review, approval, public canonical
payloads, report quarantine, duplicate reports, stale decisions, erased
reporter denial and preserved categorical review evidence. It also waits for
alarm-driven removal of an erased author's approved listing, confirms the
other author's revision remains available and tests owner withdrawal.
No live community service is enabled or contacted. Retention internals remain
covered by focused unit tests; browser interaction and operational moderation
acceptance remain separate before community activation.

### Mobile browser community acceptance

A second fresh local Worker store runs four isolated 390-by-844 touch
Chromium contexts: author, moderator, signed-out player and reporter. It
uses the actual campaign dialog and verified revision form, checks consent
before public submission, inspects the pending immutable revision, approves
it, filters the catalog, solves the public challenge locally without a
profile credential, reports it using a signed-in guest, confirms quarantine,
reviews the categorical concern and withdraws the approved listing with
explicit confirmation. Automated WCAG 2.2 AA and overflow checks exercise
these interactive states; physical-device testing and production operational
moderator configuration remain separate. No production community flag changes.

### Moderator operational readiness (community remains disabled)

Before granting production moderation authority, the service owner must select
an accountable reviewer with a dedicated, active guest profile on a trusted
device. Do not use a disposable acceptance profile, shared account or anyone's
existing profile without their consent. Obtain only the opaque 32-character
profile ID from the authenticated profile read; do not export cookies, bearer
tokens or transfer codes to configuration, issue comments or CI logs. The
moderator binding authorizes that identity only and must never be supplied by
public clients. A subsequent activation must follow "Reviewed community
activation" below: the owner confirms moderator readiness while community is
still off, and the deploy checks anonymous denial against the live catalog.
The deployment policy accepts community activation only through that reviewed
marker; these instructions alone do not authorize a flag change or production
grant.

For replacement or suspected compromise, remove the prior moderator binding
before assigning the replacement and keep review decisions unavailable while
unconfigured. Verify that the previous moderator's still-valid ordinary
profile cannot read or decide reviews, the replacement sees the existing
pending or flagged immutable revision and the public catalog remains unchanged.
Revoke other devices and unused transfers from the selected profile. If the
moderator profile is erased, its review authority must fail closed even with a
stale configured ID. Reassign only after independent owner approval. Preserve
existing submissions, erasure and withdrawal paths; do not purge the catalog or
create a new catalog to perform rotation.

The isolated rotation acceptance restarts the same disposable Worker with no
moderator and then a replacement identity, verifies the preserved quarantined
revision, denies old and revoked sessions and outstanding transfers, and
confirms erasing the replacement does not erase an unrelated author's approved
mission. No live moderator is created or configured by the test.

### Disabled-state moderator readiness

After explicit owner approval, provide the opaque ID of a dedicated, active
guest profile using the GitHub Actions secret
`KINETIC_COMMUNITY_MODERATOR_PROFILE_ID`. Never put cookies or transfer
codes in CI. The guarded deployment accepts a valid ID only with profile
creation/deletion and private publication enabled, checks the resulting
binding and logs only whether it is configured. Removing the selection
and redeploying must remove the binding. Community remains off.

On the Games origin, open the browser console on the dedicated signed-in
device to obtain the authenticated profile ID (no credential export):

```js
const profileId = (
  await (
    await fetch('/games/profile/kinetic/read', {
      method: 'POST',
      credentials: 'same-origin',
      cache: 'no-store',
    })
  ).json()
).profileId;
console.log(profileId);
```

After provisioning and a successful guarded deploy, use that same device:

```js
const readiness = await fetch('/games/profile/kinetic/community-moderator-ready', {
  method: 'POST',
  credentials: 'same-origin',
  cache: 'no-store',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ expectedProfileId: profileId }),
});
console.log(readiness.status, await readiness.json());
```

Only the selected identity with a live session receives 200 and
`{"ready":true}`. Anonymous, wrong-profile, revoked and erased sessions
are denied. The endpoint returns no identity or catalog data, uses existing
ingress admission and grants no moderation authority while community is
disabled. It closes when community is enabled. The isolated readiness
scenario verifies the catalog and review actions stay disabled. Actual
operator selection, readiness confirmation and reviewed activation remain
separate. The current production config selects no moderator.

### Reviewed community activation

The checked-in `kinetic-profile-production.json` keeps
`COMMUNITY_API_ENABLED` and `COMMUNITY_ACTIVATION_PENDING` at `"0"`, and local
`wrangler.jsonc` defaults stay disabled. The deploy script plans the community
flag in `scripts/kinetic-community-deploy-policy.ts` and passes that planned
value to Wrangler. Like the private publication marker,
`COMMUNITY_ACTIVATION_PENDING` is a reviewed config field, not a Worker binding.

Since 2026-12-12 the owner keeps community off and players see no profile,
publication or community screens, per `specs/kinetic-device-only-progress.md`.
`?profiles=1` shows them for acceptance runs. To switch community on later:

1. **Moderator** the owner sets the GitHub Actions secret
   `KINETIC_COMMUNITY_MODERATOR_PROFILE_ID`, deploys with community still off
   and confirms `{"ready":true}` from "Disabled-state moderator readiness".
2. **One reviewed PR** sets both `"COMMUNITY_API_ENABLED": "1"` and
   `"COMMUNITY_ACTIVATION_PENDING": "1"` in `kinetic-profile-production.json`.
   That change triggers `kinetic-community-acceptance.yml` on the merge commit.
3. **Deploy checks** before Wrangler runs, the deploy refuses the change unless
   live profiles, deletion and private publication are already enabled in both
   the config and the deployed bindings, the moderator secret holds a valid
   profile ID and the marker is set. It then waits for a successful
   `kinetic-community-acceptance.yml` push run on the exact `GITHUB_SHA`.
4. **After deploy** the runner checks that the deployed community flag and
   moderator binding match the plan. Without cookies and without writes, it
   reads the anonymous `community-list` catalog (bounded, unique summaries
   with no private fields), expects 403 `Profile access denied` from anonymous
   `community-review`, `community-decide` and `community-submit`, and expects
   404 from `community-moderator-ready`, which closes once community is on. It
   logs one `KINETIC_COMMUNITY_DEPLOYMENT` line with the release, the states,
   the listing count and no identities.
5. **Follow-up PR** clears the marker to `"0"` once that deploy has passed.
   While the marker stays `"1"`, each deploy repeats the exact-source gate.

The kill switch is a PR that sets `"COMMUNITY_API_ENABLED": "0"` with the
marker at `"0"`. The community policy accepts it at any time, even when its own prerequisites have
since failed, and then checks the disabled `{"disabled":true}` marker and the
moderator readiness route as before. A deploy that removes the moderator
secret while community stays on is refused. Disabling community does not
purge the catalog, submissions or erasure paths.
