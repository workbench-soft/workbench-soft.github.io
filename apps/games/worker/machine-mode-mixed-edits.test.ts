import { describe, expect, it } from 'vitest';
import { modeRoom, type ModeClient } from './machine-mode-fixture.ts';
import { EDIT_COMMAND, EDIT_PROTOCOL } from '../src/shared/machine-edit-envelope.ts';

type Room = Awaited<ReturnType<typeof modeRoom>>;
const part = (id: string, kind: string, x: number, y: number, a = 0) => ({ id, kind, x, y, a });

// What one player does in a row, in their own column of a shared machine.
function steps(i: number) {
  const [x, own, wheel, spare] = [i * 300, 'switch-' + i, 'wheel-' + i, 'spare-' + i];
  return [
    { t: 'put', part: part(own, 'manualSwitch', x, 900) },
    { t: 'put', part: part(wheel, 'switchedWheel', x, 1200) },
    { t: 'edit', part: part(own, 'manualSwitch', x + 40, 940) },
    { t: 'edit', part: part(wheel, 'switchedWheel', x, 1200, 0.5) },
    { t: 'put', part: part(spare, 'domino', x + 120, 1500) },
    { t: 'link', from: own, to: wheel },
    { t: 'delete', id: spare },
  ];
}

type Edit = { t: string; id?: string; from?: string; to?: string; part?: { id: string } };

function send(room: Room, client: ModeClient, action: Edit, expectedRev = room.session.record.rev) {
  const commandId = crypto.randomUUID();
  const { design } = room.session.record;
  // A change names the part as this player last saw it, as the editor does.
  const base = structuredClone(design.parts.find((p) => p.id === action.part?.id));
  const edit = action.t === 'edit' ? { ...action, base } : action;
  const command = { t: EDIT_COMMAND, v: EDIT_PROTOCOL, commandId, expectedRev, edit };
  return room
    .send(client, command)
    .then(() => client.packets.findLast((packet) => packet.commandId === commandId)!.t === 'edit-ack');
}

describe('N01 mixed edits at the same time', () => {
  it.each([4, 12])('keeps the moves, turns, links and deletes of %i players', async (count) => {
    const room = await modeRoom();
    const clients = Array.from({ length: count }, (_, i) => room.join(i ? 'editor' : 'owner'));
    const start = room.session.record.rev;
    const before = structuredClone(room.session.record.design);
    const todo = clients.map((_, i) => steps(i));
    let accepted = 0;
    let refused = 0;
    // Players work out of step, so each volley mixes the kinds of edit.
    for (let volley = 0; todo.some((list) => list.length); volley++) {
      const sent = clients.map(async (client, i) => {
        if (volley < i % 4 || !todo[i].length) return;
        if (!(await send(room, client, todo[i][0]))) return void refused++;
        todo[i].shift();
        accepted++;
      });
      await Promise.all(sent);
      expect(volley).toBeLessThan(count * 8 + 4);
    }
    expect(accepted).toBe(count * 7);
    expect(refused).toBeGreaterThan(0);
    const { design, rev } = room.session.record;
    expect(rev).toBe(start + accepted);
    expect(design.parts).toHaveLength(before.parts.length + count * 2);
    clients.forEach((_, i) => {
      expect(design.parts.find((p) => p.id === 'switch-' + i)).toMatchObject({ x: i * 300 + 40, y: 940 });
      expect(design.parts.find((p) => p.id === 'wheel-' + i)).toMatchObject({ a: 0.5 });
      expect(design.links.filter((l) => l.from === 'switch-' + i && l.to === 'wheel-' + i)).toHaveLength(1);
    });
  });

  it.each([4, 12])('lets one of %i players delete a part and does not bring it back', async (count) => {
    const room = await modeRoom();
    const clients = Array.from({ length: count }, (_, i) => room.join(i ? 'editor' : 'owner'));
    await send(room, clients[0], { t: 'put', part: part('shared', 'domino', 0, 900) });
    const rev = room.session.record.rev;
    const move = { t: 'edit', part: part('shared', 'domino', 50, 900) };
    const results = await Promise.all(
      clients.map((client, i) => send(room, client, i % 2 ? move : { t: 'delete', id: 'shared' }, rev)),
    );
    expect(results.filter(Boolean)).toHaveLength(1);
    expect(room.session.record.design.parts.some((p) => p.id === 'shared')).toBe(false);
    expect(room.session.record.rev).toBe(rev + 1);
  });
});
