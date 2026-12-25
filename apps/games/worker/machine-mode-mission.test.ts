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

describe('mission switches that bypassed the round lock', () => {
  it('refuses a snapshot restore mid-round with a snapshot result', async () => {
    const room = await startedRoom('turns', 2);
    const [host] = room.clients;
    const commandId = crypto.randomUUID();
    const restore = { t: 'room-snapshot', v: 1, op: 'restore', id: 'other', expectedRev: room.session.record.rev };
    await room.send(host, { ...restore, commandId, turnId: 1 });
    expect(room.last(host, 'room-snapshot-result')).toMatchObject({ commandId, ok: false, reason: 'forbidden' });
    expect(room.last(host, 'mode-notice')).toEqual({ t: 'mode-notice', code: 'phase' });
  });

  it('tells a competitor that a level change is locked', async () => {
    const room = await startedRoom('competition', 2);
    const [, guest] = room.clients;
    await room.send(guest, { t: 'level', level: 0 });
    expect(room.session.record.level).toBe(-1);
    expect(room.last(guest, 'mode-notice')).toEqual({ t: 'mode-notice', code: 'competition-locked' });
  });
});

describe('mission of the next round', () => {
  it('lets only the host pick it in the lobby, and the round starts on it', async () => {
    const room = await startedRoom('turns', 2);
    const [host, guest] = room.clients;
    await room.send(host, { t: 'mode-end' });
    await room.send(host, { t: 'level', level: 0 });
    expect(room.session.record.level).toBe(-1);
    await room.send(host, { t: 'mode-round', rematch: false });
    await room.send(guest, { t: 'level', level: 0 });
    expect(room.session.record.level).toBe(-1);
    await room.send(host, { t: 'level', level: 0 });
    await room.send(guest, { t: 'mode-ready', ready: true });
    await room.send(host, { t: 'mode-start' });
    expect(room.session.record.level).toBe(0);
    expect(await room.state()).toMatchObject({ phase: 'playing', level: 0, seed: 'level:0' });
  });
});
