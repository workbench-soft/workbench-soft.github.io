# W02/PRG-S01 — Durable room round record

Normative scope: PRG01 of [10-persistent-progress](10-persistent-progress.md),
the shared server state of [09-multiplayer-modes](09-multiplayer-modes.md),
issues #380 and #399. W02 owns this contract; W09 owns mode behaviour and
W10 owns local adapters. The record adds to `room-v1`; it does not replace it.

## Record

`room-round-v1` is one Durable Object key written in the same `put` as
`room-v1`. It holds the PRG01 metadata that `room-v1` lacked:

- `schemaVersion: 1`, a stable random `roomId` and the `mode`:
  `free-coop`, `specialized-coop`, `turn-coop` or `competition`.
- `roundId` (random), a positive `round` number and `status`: `lobby`,
  `active`, `won` or `ended`.
- `level`: the numeric level ID, its V2 `seed` or `null`, and the versioned
  mission identity (mission revision and solver version) or `null` for the
  sandbox.
- `start`: the immutable starting blueprint of the round.
- `attempts`, `lastRunId`, the first validated `result` (run ID, tick, part
  count, revision, time) and `milestones` (`createdAt`, `firstRunAt`,
  `wonAt`, `endedAt`).
- `policy`: optional turn and round time limits in seconds.
- Mode state: `specializations` (participant to `mechanic`, `electrician`,
  `operator`), `turn` (order, active participant, `turnId`, deadline or
  remaining time) and `competitors` (per participant revision, attempts,
  result and finished flag). Each holds at most 12 participants.

A free cooperative round carries no mode state. A specialized round needs
`specializations`, a turn round needs `turn` and a competition needs
`competitors`. Other combinations are invalid.

## Migration and recovery

A room without `room-round-v1` gets a free cooperative round derived from
`room-v1`: the current level, its level blueprint as `start`, `won` mapped
to status `won` and `migratedFrom: 'room-v1'`. Attempts and earlier
milestones are unknown and start at zero or `null`. Existing rooms stay free
cooperation, as 09 requires. An invalid stored round is kept under
`room-round-invalid-backup` and replaced by a derived round, so a bad record
can't block the room. A rollback build that changed the level without the
round gets a new derived round for that level on the next load.

## Transitions

- A level change starts a new round: new `roundId`, `round + 1`, new level
  identity and `start`, zero attempts.
- A new run ID counts one attempt and sets `firstRunAt` once.
- The first committed victory sets `status: won`, `result` and `wonAt`.
  Later edits keep the round result; a new round needs a level change or an
  explicit `startRound`.
- `startRound` is the explicit new round for a mode change. It is refused
  while a round is `active` with attempts unless the caller ends it first,
  and it validates the mode state for the roster.

## Protocol

The `state` frame gains `mode`, `roundId`, `round` and `roundStatus`.
Clients that don't read them are unaffected. PRG02 clients can drop frames
whose `roundId` differs from the round they joined.

## Durable manifest

`machine-room-durable-manifest.ts` maps each PRG01 field to the durable key
that holds it. A test fails if a PRG01 field has no key, so a new field must
name its storage before it ships.
