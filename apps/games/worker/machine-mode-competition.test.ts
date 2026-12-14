import { describe, expect, it } from 'vitest';
import { put, startedRoom, type ModeClient } from './machine-mode-fixture.ts';
import { campaignLevel, FIRST_CAMPAIGN } from '../src/shared/machine-campaign.ts';
import { levelBlueprint } from '../src/shared/machine-levels.ts';
import { EDIT_COMMAND, EDIT_PROTOCOL } from '../src/shared/machine-edit-envelope.ts';

const level = FIRST_CAMPAIGN;
const solution = campaignLevel(level).solution;
type Room = Awaited<ReturnType<typeof startedRoom>>;

async function settle(room: Pick<Room, 'state'>) {
  for (let i = 0; i < 400; i++) {
    if (!(await room.state()).competition?.pending.length) return;
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
  throw new Error('Evaluation did not finish');
}
const build = async (room: Room, client: ModeClient, shift = 0) => {
  for (const part of solution) await room.send(client, { t: 'put', part: { ...part, x: part.x + shift } });
};
const competition = async (count: number) => startedRoom('competition', count, {}, levelBlueprint(level), level);

describe('N08 competition through the room', () => {
  it('ranks separate worlds by server evaluation and ignores forged scores', async () => {
    const room = await competition(3);
    const [a, b, c] = room.clients;
    const shared = JSON.stringify(room.session.record.design);
    await build(room, a);
    await build(room, b, 20);
    await room.send(b, { t: 'delete', id: solution[0].id });
    await room.send(b, { t: 'put', part: { ...solution[0], x: solution[0].x + 20 } });
    for (const client of room.clients) await room.send(client, { t: 'comp-attempt', won: true, parts: 0, ticks: 1 });
    await settle(room);
    for (const client of room.clients) await room.send(client, { t: 'comp-finish' });
    const state = await room.state();
    expect(state.phase).toBe('finished');
    const best = (id: string) => state.competition?.competitors.find((x) => x.participantId === id)?.best;
    expect([best(a.id)?.won, best(b.id)?.won, best(c.id)?.won]).toEqual([true, true, undefined]);
    expect(best(a.id)?.ticks).not.toBe(best(b.id)?.ticks);
    const rows = state.results!.map((row) => [row.participantId, row.place, row.won]);
    expect(rows.slice(0, 2)).toEqual([
      [a.id, 1, true],
      [b.id, 2, true],
    ]);
    expect(rows[2]).toEqual([c.id, 3, false]);
    expect(JSON.stringify(room.session.record.design)).toBe(shared);
    expect(room.session.record.rev).toBeGreaterThan(state.competition!.competitors[0].worldRev);
  });

  it('gives equal blueprints the same result and a shared place', async () => {
    const room = await competition(2);
    for (const client of room.clients) await build(room, client);
    for (const client of room.clients) await room.send(client, { t: 'comp-attempt' });
    await settle(room);
    const [first, second] = (await room.state()).competition!.competitors;
    expect(first.best).toMatchObject({ won: true, ticks: second.best?.ticks, parts: second.best?.parts });
    await room.send(room.clients[0], { t: 'mode-end' });
    expect((await room.state()).results?.map((row) => row.place)).toEqual([1, 1]);
  });

  it('applies a replayed command once, hides rival worlds and keeps late joiners watching', async () => {
    const room = await competition(2);
    const [a, b] = room.clients;
    const expectedRev = (await room.state()).competition!.competitors[0].worldRev;
    const envelope = { t: EDIT_COMMAND, v: EDIT_PROTOCOL, commandId: crypto.randomUUID(), expectedRev };
    const edit = { ...envelope, edit: { t: 'put', part: solution[0] } };
    await room.send(a, edit);
    await room.send(a, edit);
    expect(a.packets.filter((p) => p.t === 'edit-ack')).toHaveLength(2);
    const world = a.packets.findLast((p) => p.t === 'state' && p.modeWorld);
    expect((world!.design as { parts: unknown[] }).parts).toHaveLength(levelBlueprint(level).parts.length + 1);
    expect(room.last(b, 'mode')?.worlds).toBeUndefined();
    const late = room.join('editor');
    await room.send(late, { t: 'mode-sync' });
    expect((await room.state()).players.map((p) => p.participantId)).not.toContain(late.id);
    await room.send(late, put('late'));
    expect(room.last(late, 'mode-notice')).toEqual({ t: 'mode-notice', code: 'competition-locked' });
  });

  it('recovers worlds, pending attempts and results after a room restart, then rematches', async () => {
    const room = await competition(2);
    const [a, b] = room.clients;
    await build(room, a);
    await room.send(a, { t: 'comp-attempt' });
    const again = await room.restart();
    const host = again.join('owner', a.id);
    again.join('editor', b.id);
    await again.send(host, { t: 'mode-sync' });
    await settle(again);
    const state = await again.state();
    expect(state.competition?.competitors.find((c) => c.participantId === a.id)?.best?.won).toBe(true);
    await again.send(host, { t: 'mode-end' });
    await again.send(host, { t: 'mode-round', rematch: true });
    expect(await again.state()).toMatchObject({ phase: 'lobby', seed: state.seed, mode: 'competition' });
  });
});
