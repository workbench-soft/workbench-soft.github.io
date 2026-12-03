import { describe, expect, it } from 'vitest';
import { PARTS, type Blueprint, type Kind, type Part } from './machine.ts';
import { instanceParameters } from './machine-instance-parameters.ts';
import { applyEdit } from './machine-commands.ts';
import { editFingerprint, parseEditEnvelope } from './machine-edit-envelope.ts';
import { decodeBlueprintRecord } from './machine-blueprint-schema.ts';
import { decodeBackup } from './machine-blueprint-backup.ts';
import { blueprintHash } from './machine-checkpoint.ts';
import type { RoomRecord } from './machine-room-record.ts';

const envelope = {
  t: 'edit-command',
  v: 1,
  commandId: 'aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa',
  expectedRev: 0,
};

function room(design: Blueprint): RoomRecord {
  return { schemaVersion: 1, design, level: -1, rev: 0, won: false };
}

describe('W02 instance parameter protocol parity', () => {
  for (const kind of Object.keys(PARTS) as Kind[]) {
    for (const parameter of instanceParameters(kind)) {
      it(kind + ' / ' + parameter.key, async () => {
        const pose: Part = { id: 'part', kind, x: 400, y: 300, a: 0 };
        const first = parameter.kind === 'boolean' ? false : parameter.min;
        const second = parameter.kind === 'boolean' ? true : parameter.max;
        const base = { ...pose, [parameter.key]: first };
        const next = { ...pose, [parameter.key]: second };
        const initial = parseEditEnvelope({ ...envelope, edit: { t: 'put', part: base } })!;
        const changed = parseEditEnvelope({ ...envelope, edit: { t: 'edit', base, part: next } })!;
        const different = parseEditEnvelope({ ...envelope, edit: { t: 'edit', base, part: base } })!;
        expect(initial).toBeDefined();
        expect(changed).toBeDefined();
        expect(different).toBeDefined();
        expect(await editFingerprint(changed)).not.toBe(await editFingerprint(different));
        const design: Blueprint = { parts: [], links: [] };
        expect(applyEdit(design, -1, initial.edit)).toBe(true);
        const before = await blueprintHash(room(design));
        expect(applyEdit(design, -1, changed.edit)).toBe(true);
        expect(await blueprintHash(room(design))).not.toBe(before);
        expect(applyEdit(design, -1, different.edit)).toBe(false);
        expect(design.parts).toEqual([next]);
        expect(decodeBlueprintRecord({ schemaVersion: 1, design })?.design).toEqual(design);
        const backup = decodeBackup({
          schemaVersion: 1,
          catalogVersion: 1,
          name: 'Fixture',
          savedAt: 1,
          level: -1,
          design,
        });
        expect(backup.design).toEqual(design);
      });
    }
  }
});
