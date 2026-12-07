# Kinetic W07: atomic selection actions

This U03/P03 slice adds Copy and Paste and integrates them with the deployed
atomic group Delete and Duplicate actions. A group action changes the design once, with a single room
revision and a single author-history entry. Local projects use the same domain
rules and commit the entire action in one IndexedDB transaction.

## Interaction defaults

| Action    | Result                                                                                        |
| --------- | --------------------------------------------------------------------------------------------- |
| Copy      | Copies the selected parts in their saved design positions and all internal connections.       |
| Duplicate | Inserts fresh identities, moving the group up to 24 px right and down within world bounds.    |
| Paste     | Inserts fresh identities with the selection's visual bounds centred in the visible workbench. |
| Delete    | Removes the selected parts and every connection incident to them.                             |

Copy never includes connections to unselected parts. The selection summary and
copy/duplicate feedback report those omissions. Internal connection order,
direction, named ports, mechanical settings and stored rest lengths survive.
Paste allocates each new part and connection UUID once before submission.
Group Duplicate retains the deployed `duplicate-parts` contract: the client
allocates part identities and the authoritative commit allocates internal-link
identities. Receipt replay preserves the original committed copies in both paths.

Duplicate and Paste preserve relative positions. If the whole selection does
not fit inside the world or the remaining part/connection inventory, the whole
action is refused. Group Duplicate bounds its common translation at a world
edge. Members are never clamped individually, and no partial
fragment is inserted. The placement origin accounts for the open compact
panel and transport so a pasted selection starts in the visible workbench.

New parts are selected after the authoritative room snapshot and receipt have
settled in durable command storage. Local projects wait for their transaction
and displayed revision. Changing the selection, actor or project during that
wait prevents the completion handler from replacing the user's newer selection.
Delete relies on the ordinary selection reconciliation after the saved design
arrives. A storage failure cannot announce a successful selection change.

## Keyboard, touch and clipboard

The scene's Ctrl/Cmd+C, Ctrl/Cmd+V and Ctrl/Cmd+D shortcuts invoke the same
actions as the buttons. Delete and Backspace remove the selected editable parts.
Native input, textarea and editable-field shortcuts keep their usual meaning;
the existing shortcut preference disables scene shortcuts. The selection panel
provides native buttons, visible focus, explanatory disabled states and polite
status feedback. Every action has a touch target of at least 44 CSS pixels.

The browser Clipboard API is used directly from the user action. If permission
is denied or the API is unavailable, the inline **Copy or paste selection text**
disclosure offers a labelled field, Select text and Paste text. Nothing is
silently copied to an in-memory clipboard that would disappear on reload.
Copy remains available for viewers and disconnected users with a valid saved
selection; it does not mutate the workshop.

An asynchronous Paste captures the room/project, actor, revision, phase,
selection generation, connection and view. If the context changes before the
clipboard read completes, it cancels with feedback and asks the user to invoke
Paste again. A completed Copy says when it copied the earlier selection.
Clipboard permission failures do not create or send any edit command.

## Format and admission

The clipboard format is a bounded UTF-8 JSON document:

```json
{
  "format": "kinetic-fragment",
  "schemaVersion": 1,
  "catalogVersion": 1,
  "design": { "parts": [], "links": [] }
}
```

The empty arrays above show the shape; an actual fragment needs at least one
part. The maximum is 240 parts, 240 internal links and 128 KiB of UTF-8 text.
Unknown schema/catalog versions, invalid identities, non-finite values,
unknown physical fields, missing endpoints and unsupported connections are
rejected. Unknown physical data is never silently discarded. Clipboard decode
does not grant permission to insert: the domain checks the current mission and
remaining inventory again at action time and at the authoritative commit.

The version-1 edit envelope preserves `group-actions` and adds the advertised
`edit-fragments` capability. Deployed group commands and their receipt
fingerprints remain compatible:

| Edit              | Capability       | Payload                                                   | Author-history label |
| ----------------- | ---------------- | --------------------------------------------------------- | -------------------- |
| `delete-parts`    | `group-actions`  | Complete canonical `bases` for every selected part        | Delete selection     |
| `duplicate-parts` | `group-actions`  | Exact bases, fresh part IDs and one common translation    | Duplicate selection  |
| `insert-fragment` | `edit-fragments` | A canonical `fragment` with fresh globally distinct UUIDs | Insert selection     |

Deletion compares every original part with the current design before changing
anything. Insertion validates every part and link, cumulative budgets, ports,
direction and mechanical connection rules before committing either array.
Existing unfinished drafts remain editable; a fragment need not make the whole
workshop immediately runnable. A stored hoist side is validated explicitly, so
copying one internal hoist connection cannot switch it to the other side. The
same stored-link admission helper preserves reversed ropes and welds in both
clipboard insertion and author-history restoration.

Ordinary command size limits are unchanged. Only valid, explicitly recognized
bulk envelopes can use the existing larger message allowance. Authentication,
Edit phase, exact revision and rate limits apply. Raw bulk messages never fall
back to the legacy command path. An older room lacking the capability explains
why the controls are unavailable.

## Recovery and history

The outbox persists an immutable envelope before network transmission. Reload,
reconnect and a lost acknowledgement recover the same command ID, generated
entity IDs, insertion order and expected revision. A replay can recover the
existing receipt even after the room has advanced or changed phase. A second
tab's pending edit is recovered without overwriting it or falsely confirming
the unstaged selection action.

Rejected bulk actions are retained for review. Recovery never rebases them or
generates replacement identities automatically; the user reviews the current
design and explicitly chooses the action again. Undo/Redo is one step for the
whole action and uses the existing per-author, revision-safe journal. Peer
changes to overlapping entities permanently invalidate the affected reversal,
including change-away/change-back cases. Unrelated peer edits remain intact.

Local projects preserve the previous complete revision until the transaction
commits. A conflicting edit is recovered as a separate project when possible;
storage/capacity failures retain an exportable attempt. Their saved revision
history remains the local recovery mechanism, distinct from room author-history
commands. The local editor does not advertise room capabilities or contact a
room to perform selection edits.

## Verification and measured cost

PR #811 is merged and verified as release `881da56d3f39ead568f0b4f9a8b598a532807bc2`.
The [release report](../../../specs/kinetic-studio/evidence/w07-fragments-881da56d.json)
records final-head CI, the actual deployment, matching-source production checks,
downloaded artifact hashes, reviewed screenshots and the parsed 100-part export.

The automated checks cover canonical clipboard decoding, fresh identities,
internal/external links, exact stored properties, aggregate admission, stale
bases, phase/authentication, transactional failure, restart/receipt replay,
history restoration, async clipboard cancellation and local persistence.

Browser acceptance uses real public controls, real clipboard access for normal
copy/paste, downloaded export bytes, actual room snapshots and native keyboard
or touch input. The only injected faults affect the Clipboard API or WebSocket
transport. It includes equivalent connected 30-part keyboard/touch builds and
a connected 100-part save/export/restore/group-copy/Undo/Redo workflow.

`node scripts/kinetic-fragment-profile.ts` measures extraction, parsing,
remapping and admission for 30, 100 and 240 connected parts, after warmup and
with 200 samples per phase. Release evidence records the results, entry-bundle
delta, browser latency, checks, exact deployed source and visual review. Local
Node measurements are not a claim about physical-device input latency.

The broader W07 scope still requires its remaining layout/rotation/endpoint,
library and simulation tools and manual device/accessibility acceptance. This
guide documents the selection-action slice and does not close those gates.
