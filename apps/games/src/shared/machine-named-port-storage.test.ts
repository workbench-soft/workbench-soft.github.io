import { describe, expect, it } from 'vitest';
import { type Blueprint } from './machine.ts';
import { part } from './machine-puzzle-builder.ts';
import { applyEdit } from './machine-commands.ts';
import { decodeBlueprintRecord } from './machine-blueprint-schema.ts';
import { decodeBackup } from './machine-blueprint-backup.ts';
import { blueprintHash } from './machine-checkpoint.ts';
import { editFingerprint, parseEditEnvelope } from './machine-edit-envelope.ts';
import type { RoomRecord } from './machine-room-record.ts';

function circuit(): Blueprint {
  const design: Blueprint = {
    parts: [
      part('set-switch', 'manualSwitch', 100, 100),
      part('reset-switch', 'manualSwitch', 100, 200),
      part('latch', 'setResetLatch', 300, 100),
      part('motor', 'switchedWheel', 500, 100),
    ],
    links: [],
  };
  const connect = (from: string, to: string, targetPort?: 'set' | 'reset') =>
    expect(applyEdit(design, -1, { t: 'link', from, to, targetPort }, () => from + '-' + to)).toBe(true);
  connect('reset-switch', 'latch', 'reset');
  connect('set-switch', 'latch', 'set');
  connect('latch', 'motor');
  return design;
}

describe('Named wire storage', () => {
  it('preserves explicit roles in portable storage and binds them to hashes', async () => {
    const design = circuit();
    expect(decodeBlueprintRecord({ schemaVersion: 1, design })?.design).toEqual(design);
    expect(
      decodeBackup({ schemaVersion: 1, catalogVersion: 1, name: 'Latch', savedAt: 0, level: -1, design }).design,
    ).toEqual(design);
    const record: RoomRecord = { schemaVersion: 1, rev: 0, design, level: -1, won: false };
    const swapped = structuredClone(record);
    swapped.design.links[0].targetPort = 'set';
    expect(await blueprintHash(swapped)).not.toBe(await blueprintHash(record));
    const envelope = {
      t: 'edit-command',
      v: 1,
      commandId: 'aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa',
      expectedRev: 0,
      edit: { t: 'link', from: 'set-switch', to: 'latch', targetPort: 'set' },
    };
    const a = parseEditEnvelope(envelope)!;
    const b = parseEditEnvelope({ ...envelope, edit: { ...envelope.edit, targetPort: 'reset' } })!;
    expect(await editFingerprint(a)).not.toBe(await editFingerprint(b));
  });
});
