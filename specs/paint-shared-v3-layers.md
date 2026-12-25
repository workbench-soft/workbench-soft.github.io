# Paint V3 rooms: layers, results and history

Plan for C01 to C08 of [the remaining work](paint-remaining-work.md). Ticket WBS-34.

## One-pager

- **Problem** a V3 room accepts a brush stroke or a color correction. It refuses
  each layer edit, import, text, move and AI result that a V2 room accepts.
- **Outcome** a third durable command, the layer edit, gives V3 rooms the V2
  layer tools. The Worker checks it again without trust in the client.
- **Production** V3 creation and reservation stay off. V1 and V2 don't change.
- **Next** the first unchecked C item in the remaining work.

## Current behavior and baseline

- Baseline `a84b7055`. A V3 commit is one correction or one raster patch.
- `room-v3-editor-commands.ts` returns no `layers` or `document` commands, so
  the editor says "Shared layer controls are unavailable."
- `raster-append-v3.ts` refuses each changed layer field in the Worker.

## Design

**One command.** A layer edit is one Yjs delta, one request ID and one revision.
The editor uses the `layers` and `document` ports that V2 rooms already have.

**Draft version 3.** The outbox stores the exact delta next to its base, as it
does for version 1 (correction) and version 2 (raster patch). An older client
refuses to open a version 3 draft and keeps the draft in storage.

**Shared admission.** `document-v3-layer-transition.ts` compares the document
before and after by Yjs item identity. The client runs it before the draft is
saved. The Worker runs it again on its own copy. It refuses:

- a viewer, or a revision other than the current one;
- a changed header, epoch, base asset, author or object of an existing layer;
- a removed or rewritten raster operation;
- a rewrite of a field with its old value;
- more than one kind of layer edit in one request.

**Locked layers.** A locked layer keeps its name, opacity, blend, pixels and
place in the document until it is unlocked. Lock, visibility and order stay
editable, since a locked layer has to be unlocked and moved past.

**Receipt.** The outbox entry ends when the saved server state contains the
clock range of the delta. A later peer edit of the same field can't hide it.

**Undo and Redo.** The journal keeps up to 32 layer steps in a store of its own.
Each step holds the old value, the new value and the identity of each field.

- A step is ready when each of its fields still has the identity it left.
- An Undo writes the old values as a new layer edit, so peers and the Worker see
  an ordinary command.
- Undo picks the newest ready step of layer, raster and correction history. A
  new edit clears Redo in the 3 histories.

## Slices

- **C01** one layer's name, opacity, blend, visibility or lock, or an order
  change. An order change can renumber the other layers in the same request.
- **C02** one added layer, one deleted layer, or a merge that adds one and
  deletes 2. An added layer belongs to its author and can bring its correction.
  Delete is a tombstone, so Undo restores the same layer and its operations.
- **C07** a raster step stays ready while no later peer operation touches its
  pixels. The exact pixel check before an inverse stays. It ships before C03,
  because a text or move result needs the same overlap rule.
- **C03, C04, C05** one result operation, alone or with one added layer. Undo
  replays the layer up to that operation and appends the earlier pixels as a new
  result. The operation list stays append only.
  - The operation ID is the request ID. The target is live, visible and unlocked.
  - The client crops a result to the pixels that change, so a room keeps fewer
    bytes. Redo names the stored pixels again and uploads no file.
  - A result step is ready while no peer operation follows it on its layer. An
    own stroke under an applied result waits for that result.
  - A peer change during an Inpaint preview or a Smart select ends it with a
    message. A result made from old pixels is not saved.
  - Upscale changes the canvas size, so it keeps its new generation.
- **C06** the presence lists of the sender, the validator and the tools gain the
  retouch tools together. An older peer drops the whole sample, as it does today.
  - The preview is a path in the author's color. It is not a render of the tool.
  - The service removes the stroke of a viewer.
- **C08** a script exports a room through the service API and restores it into a
  new room. The drill runs against the local Worker only.
  - The folder keeps the exact document. The new room gets a flattened one,
    since the service takes no history and no other author at the start.
  - The tool compares what the service returns with the backup.

## Acceptance and verification

- **Unit** `mise x -- pnpm vitest run --dir src/paint/collaboration` and
  `mise run check` in `apps/paint`.
- **Browser** `scripts/paint-browser-authenticated.mjs` with an owner, an editor
  and a viewer against the local Worker.
- **Each edit** one durable operation, exact peer pixels and layers, author-local
  Undo and Redo, viewer and locked-layer refusal, and one replay after a lost
  request.

## Continuation

- Updated: 2026-12-25. Baseline: `a84b7055`.
- Active ownership: claim `paint-rooms-v3` on the feature queue.
- Progress and evidence sit in the C lines of the remaining work.
