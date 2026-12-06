import { describe, expect, it } from 'vitest';
import { bodies, isPart, type Blueprint, type Part } from './machine.ts';
import { applyEdit } from './machine-commands.ts';
import { decodeBlueprintRecord } from './machine-blueprint-schema.ts';
import { blueprintHash } from './machine-checkpoint.ts';
import { mechanicalRunIssue } from './machine-run-validation.ts';
import { replayRun } from './machine-replay.ts';
import { step } from './machine-physics.ts';
import type { RoomRecord } from './machine-room-record.ts';

const drive: Part = { id: 'drive', kind: 'gearDrive', x: 300, y: 300, a: 0, driveSpeed: -4.5 };

describe('W02 configurable drive speed', () => {
  it('rejects nonfinite, out-of-range and unsupported settings', () => {
    expect(isPart(drive)).toBe(true);
    for (const value of [-6.1, 6.1, NaN, Infinity, null, '3']) {
      expect(isPart({ ...drive, driveSpeed: value })).toBe(false);
    }
    expect(isPart({ ...drive, kind: 'gearSmall' })).toBe(false);
  });

  it('persists settings, detects stale edits and protects mission balance', async () => {
    const design: Blueprint = { parts: [], links: [] };
    expect(applyEdit(design, 0, { t: 'put', part: drive })).toBe(false);
    expect(applyEdit(design, -1, { t: 'put', part: drive })).toBe(true);
    const next = { ...drive, driveSpeed: 2 };
    expect(applyEdit(design, -1, { t: 'edit', base: drive, part: next })).toBe(true);
    expect(applyEdit(design, -1, { t: 'edit', base: drive, part: drive })).toBe(false);
    expect(decodeBlueprintRecord({ schemaVersion: 1, design })?.design).toEqual(design);
    expect(mechanicalRunIssue(design, 0)).toBe('Custom drive speeds are available only in the sandbox.');
    expect(mechanicalRunIssue(design, -1)).toBeUndefined();
    const record: RoomRecord = { schemaVersion: 1, level: -1, rev: 0, won: false, design };
    const altered = { ...record, design: { parts: [drive], links: [] } };
    expect(await blueprintHash(record)).not.toBe(await blueprintHash(altered));
  });

  it('uses the configured speed in the real solver and deterministic replay', () => {
    const design = { parts: [drive], links: [] };
    const live = bodies(design);
    for (let i = 0; i < 120; i++) step(live, design.links);
    expect(live[0].spin).toBeCloseTo(-4.5, 1);
    expect(replayRun(design, -1, 120)).toEqual(live);
    const stopped = bodies({ ...design, parts: [{ ...drive, driveSpeed: 0 }] });
    for (let i = 0; i < 120; i++) step(stopped, []);
    expect(stopped[0].spin).toBeCloseTo(0);
  });
});
