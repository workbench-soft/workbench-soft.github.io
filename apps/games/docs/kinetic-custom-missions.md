# Kinetic private delivery mission drafts (W12 / P04, C04, S02)

Open **Campaign → Custom**. Create a private delivery mission from an editable,
stopped, connection-free workshop. Choose a delivery payload, locked starting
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
unsolved. Connections, additional objective types, a full player editor,
server-side publication validation, immutable revisions, share permissions and
community moderation remain future W12 work.

**Export player challenge file** reruns local validation and, only if the reference
solves a nontrivial starting scene, saves a separate versioned player-preview
file. It contains the starting scene, delivery target, inventory, budget, title,
description, engine version and tick limit. The private solution and optional
hint are excluded by default. Review the title and description before sharing.
Cancellation, invalid drafts and unsuccessful validation never export a player
file. This preview format does not yet have a player import screen or server
publication receipt; it is not a share link and does not award progress.
