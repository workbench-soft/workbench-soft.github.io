# Paint P25: negotiated v3 membership lifecycle

The room coordinator can route explicitly versioned invitations and saved
memberships to the [v3 editor](paint-shared-correction-editor.md), while
retaining the legacy room coordinator. The browser rollout requires
`PUBLIC_PAINT_ENABLE_V3=true` at build time to join or reopen V3 rooms.
New shares still create V2 rooms. Only a build that also sets
`PUBLIC_PAINT_CREATE_V3_ROOMS=true` opts into V3 creation. Version management
requires `PUBLIC_PAINT_ENABLE_V3_GENERATIONS=true` separately. See the
[staging configuration](../apps/paint/README.md#v3-staging). The independent
Worker `PAINT_ENABLE_V3` reservation gate remains off by default.

Creation stages the artwork, private assets, room credential and initial
request in IndexedDB before reserving a room. The reserved owner becomes
the author of the initial raster and correction entries. The exact
owner-bound initialization bytes and request ID are saved before upload
and commit. Reopening retries this same request after a lost response.
Staged assets are removed only after the editor has saved a canonical
checkpoint. The initializer accepts layer and composition correction
recipes, including deduplicated mask assets. The version-aware GUI
sharing preview includes ordered adjustments and selection masks in v3.
See [corrected artwork capture](paint-shared-correction-source.md).

V3 invitation URLs carry an explicit version marker. Redemption persists
the member token before contacting the Worker; a hashed invitation key
and exclusive lease prevent concurrent local redemption. A successful
join removes the raw invitation secret from the local membership.
Version negotiation cannot accidentally redeem a legacy invitation in
the v3 flow or a v3 invitation in the legacy flow.

Saved V3 memberships can be listed, resumed, opened as a read-only cached
projection and forgotten through the existing room controls. Startup chooses
the most recently active V2 or V3 membership for the configured service origin.
V3 records without the activity marker remain eligible for one backward-
compatible restore; an explicit Leave persists an inactive marker and prevents
automatic reopening. URL invitations take precedence over saved rooms.

A healthy V3 membership resumes online through the existing exact request,
receipt and outbox reconciliation. If a saved rejection, expiry, pending
generation draft or recoverable network/access/generation/commit failure is
present, startup opens the exact cached projection read-only instead. A pending
generation candidate is kept separate from its original base and is never
automatically retried or discarded. Recovery does not connect to the Worker.
Expired cached membership metadata is accepted only for this local read-only
path, not for live session admission. Cache and journal identities include
service origin, room and member. Local deletion does not revoke remote
membership.

## Verification

[CI 47801901674](https://github.com/workbench-soft/workbench-soft.github.io/actions/runs/47801901674)
passed all 1,721 Paint tests in 400 suites, Astro and strict editor
TypeScript, lint, changed-source formatting, module boundaries and the
opted-in Paint production build. The isolated Worker passed checks,
integration tests, build and Wrangler deployment dry run. The membership
tests use real Yjs and IndexedDB semantics with controlled service and
editor fixtures; Worker negotiation, initial correction stacks, private
mask retention and duplicate initialization receipts are exercised
separately in the real Worker test runtime. These checks are not live
multi-browser acceptance.

## Remaining release gates

[Transient presence](paint-shared-correction-presence.md) reuses the authenticated
room channel. Combine raster and correction history and synchronized raster tools;
complete stroke previews, generation transitions and conflict presentation.
The V3 startup path now restores the newest active membership and falls back
to read-only local recovery when a live resume cannot safely complete. Test
independent browsers and physical devices against the live service.
Do not enable production reservations until those gates pass.
