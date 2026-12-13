import type { EditEnvelope } from '../shared/machine-edit-envelope.ts';
import { pendingEdit } from './outbox-recovery.ts';

export const room = 'a'.repeat(24);
export const actor = 'bbbbbbbb-bbbb-4bbb-bbbb-bbbbbbbbbbbb';
type Id = ReturnType<typeof crypto.randomUUID>;
export const ids = Array.from({ length: 40 }, (_, i): Id => `cccccccc-cccc-4ccc-cccc-${String(i).padStart(12, '0')}`);
export const put = (n: number) =>
  ({ t: 'put', part: { id: 'ball-' + n, kind: 'ball', x: 100 + n, y: 100, a: 0 } }) as const;

export function command(n: number, expectedRev: number): EditEnvelope {
  return { t: 'edit-command', v: 1, commandId: ids[n], expectedRev, edit: put(n) };
}

export const entry = (n: number, expectedRev = 5 + n) => pendingEdit(room, actor, command(n, expectedRev));
export const link = () => ({
  sent: [] as EditEnvelope[],
  resumes: [] as { pending: string[]; lastRev: number }[],
  send(value: EditEnvelope) {
    this.sent.push(value);
  },
  reconnect() {},
  resume(pending: string[], lastRev: number) {
    this.resumes.push({ pending, lastRev });
  },
});
