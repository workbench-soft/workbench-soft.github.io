import { isCommandId } from '../shared/machine-edit-envelope.ts';
import { parseRunCommand } from '../shared/machine-run-control-envelope.ts';
import type { RunCommand } from '../shared/machine-run-control-command.ts';

export type PendingRun = { schemaVersion: 1; room: string; actor: string; createdAt: number; command: RunCommand };
export const runOutboxKey = (room: string, actor: string) => JSON.stringify([room, actor]);

export function decodePendingRun(value: unknown): PendingRun | undefined {
  if (value === undefined) return;
  const r = value as PendingRun;
  if (
    !r ||
    r.schemaVersion !== 1 ||
    typeof r.room !== 'string' ||
    !r.room ||
    r.room.length > 128 ||
    !isCommandId(r.actor) ||
    !Number.isSafeInteger(r.createdAt) ||
    r.createdAt < 0
  )
    throw Error('Invalid saved run command');
  const command = parseRunCommand(r.command);
  if (!command) throw Error('Invalid saved run operation');
  return { schemaVersion: 1, room: r.room, actor: r.actor, createdAt: r.createdAt, command };
}
