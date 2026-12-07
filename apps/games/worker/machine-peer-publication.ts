import type { RunControlView } from '../src/shared/machine-run-control-command.ts';

export type PublishedRoomCursor = { rev: number; run: RunControlView };

// Only authoritative state/control publications stamp the socket. Physics
// frames do not cause any additional attachment writes.
export function publishedRoomCursor(value: unknown): PublishedRoomCursor | undefined {
  if (!value || typeof value !== 'object') return;
  const msg = value as { t?: string; rev?: number; runControl?: RunControlView };
  if ((msg.t === 'state' || msg.t === 'run-state') && msg.rev !== undefined && msg.runControl)
    return { rev: msg.rev, run: { ...msg.runControl } };
}

export function samePublication(a: PublishedRoomCursor | undefined, b: PublishedRoomCursor) {
  return (
    !!a &&
    a.rev === b.rev &&
    a.run.controlRev === b.run.controlRev &&
    a.run.runId === b.run.runId &&
    a.run.tick === b.run.tick &&
    a.run.elapsedMs === b.run.elapsedMs &&
    a.run.speed === b.run.speed &&
    a.run.phase === b.run.phase
  );
}
