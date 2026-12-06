import { describe, expect, it } from 'vitest';
import { parseRunCommand, runFingerprint } from './machine-run-control-envelope.ts';
import { parsePeerMessage, ORDINARY_MESSAGE_LIMIT } from '../../worker/machine-peer-message.ts';
import { runEnvelope, runRoom, runId } from '../../worker/machine-run-control-fixture.ts';

describe('Versioned run controls', () => {
  it('accepts only bounded v1 operations and never permits raw legacy Step or speed', async () => {
    const { session } = await runRoom();
    const command = runEnvelope(session);
    expect(parseRunCommand(command)).toEqual(command);
    for (const patch of [
      { v: 2 },
      { commandId: 'socket' },
      { runId: 'old' },
      { expectedControlRev: -1 },
      { expectedRev: Number.MAX_SAFE_INTEGER },
      { op: { t: 'speed', speed: 3 } },
      { op: { t: 'step', expectedTick: 7201 } },
      { op: { t: 'play' } },
    ])
      expect(parseRunCommand({ ...command, ...patch })).toBeUndefined();
    for (const t of ['step', 'speed', 'run-step', 'run-speed'])
      expect(parsePeerMessage(JSON.stringify({ t, speed: 2 }))).toBeUndefined();
    expect(parsePeerMessage(JSON.stringify(command).padEnd(ORDINARY_MESSAGE_LIMIT + 1, ' '))).toBeUndefined();
  });
  it('binds fingerprints to run, both revisions, exact tick, operation and speed', async () => {
    const { session } = await runRoom();
    const command = runEnvelope(session),
      original = await runFingerprint(command);
    expect(await runFingerprint({ ...command, commandId: runId(10) })).toBe(original);
    for (const patch of [
      { runId: runId(20) },
      { expectedControlRev: 1 },
      { expectedRev: 6 },
      { op: { t: 'step' as const, expectedTick: 1 } },
      { op: { t: 'speed' as const, speed: 2 as const } },
    ])
      expect(await runFingerprint({ ...command, ...patch })).not.toBe(original);
  });
});
