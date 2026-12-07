import { describe, expect, it } from 'vitest';
import { parseTransportCommand, transportFingerprint } from './machine-transport-command.ts';
import { parsePeerMessage, ORDINARY_MESSAGE_LIMIT } from '../../worker/machine-peer-message.ts';
import { publicationRoom } from '../../worker/machine-run-publication-fixture.ts';
import { RUN_PEER } from '../../worker/machine-run-control-fixture.ts';

const reset = {
  t: 'transport-command',
  v: 1,
  commandId: 'aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa',
  expectedRev: 5,
  expectedControlRev: 0,
  op: { t: 'reset' },
};
describe('Versioned room transport wire validation', () => {
  it('bounds payloads, canonicalizes operations and validates the mission identifier', async () => {
    expect(parseTransportCommand(reset)).toEqual(reset);
    expect(parsePeerMessage(JSON.stringify(reset))).toEqual(reset);
    for (const patch of [
      { v: 2 },
      { runId: 'invalid' },
      { expectedRev: -1 },
      { expectedControlRev: Number.MAX_SAFE_INTEGER },
      { op: { t: 'play' } },
      { op: { t: 'level', level: 1.5 } },
      { op: { t: 'level', level: Number.MAX_SAFE_INTEGER } },
    ])
      expect(parseTransportCommand({ ...reset, ...patch })).toBeUndefined();
    expect(parsePeerMessage(JSON.stringify(reset).padEnd(ORDINARY_MESSAGE_LIMIT + 1))).toBeUndefined();
    const a = parseTransportCommand(reset)!;
    const b = parseTransportCommand({ ...reset, op: { t: 'level', level: 0 } })!;
    expect(await transportFingerprint(a)).not.toBe(await transportFingerprint(b));
  });

  it('rejects a viewer at the admitted socket boundary', async () => {
    const { peers, socket } = await publicationRoom();
    const viewer = socket();
    peers.accept(viewer, { participantId: RUN_PEER, role: 'viewer' });
    expect(peers.parse(viewer, JSON.stringify(reset))).toBeUndefined();
  });
});
