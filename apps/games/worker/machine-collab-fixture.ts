import type { EditEnvelope } from '../src/shared/machine-edit-envelope.ts';
import type { Part } from '../src/shared/machine.ts';
import { historyEnvelope } from './machine-history-fixture.ts';
import type { MachineRoomSession } from './machine-room-session.ts';

export const actors = (n: number) => Array.from({ length: n }, () => crypto.randomUUID());
export const ball = (id: string, x = 100): Part => ({ id, kind: 'ball', x, y: 100, a: 0 });
export function move(session: MachineRoomSession, id: string, x: number): EditEnvelope {
  const base = session.record.design.parts.find((part) => part.id === id)!;
  return historyEnvelope(session, { t: 'edit', base, part: { ...base, x } });
}
