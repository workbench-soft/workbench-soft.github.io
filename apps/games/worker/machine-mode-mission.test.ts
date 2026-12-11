import { describe, expect, it } from 'vitest';
import { put, startedRoom } from './machine-mode-fixture.ts';

const parts = (room: { session: { record: { design: { parts: { id: string }[] } } } }) =>
  room.session.record.design.parts.map((p) => p.id);

// A mission change replaces the shared blueprint, so a running round refuses it.
describe('mission changes during a mode round', () => {
  for (const mode of ['turns', 'roles'])
    it(`keeps the ${mode} blueprint, level and turn when a player loads a mission`, async () => {
      const room = await startedRoom(mode, 2);
      const [host, guest] = room.clients;
      await room.send(host, { ...put('built'), turnId: 1 });
      const before = await room.state();
      await room.send(guest, { t: 'level', level: 0 });
      const control = room.session.controls.revision;
      const transport = { t: 'transport-command', v: 1, expectedRev: room.session.record.rev };
      const op = { op: { t: 'level', level: 0 }, expectedControlRev: control, commandId: crypto.randomUUID() };
      await room.send(host, { ...transport, ...op });
      expect(room.session.record.level).toBe(-1);
      expect(parts(room)).toContain('built');
      expect((await room.state()).turn).toEqual(before.turn);
      expect(room.last(guest, 'mode-notice')).toEqual({ t: 'mode-notice', code: 'phase' });
      expect(room.last(host, 'mode-notice')).toEqual({ t: 'mode-notice', code: 'phase' });
    });
});
