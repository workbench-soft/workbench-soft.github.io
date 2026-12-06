import { describe, expect, it } from 'vitest';
import { bodies, isPart, type Blueprint, type Part } from './machine.ts';
import { part } from './machine-puzzle-builder.ts';
import { applyEdit } from './machine-commands.ts';
import { decodeBlueprintRecord } from './machine-blueprint-schema.ts';
import { decodeBackup } from './machine-blueprint-backup.ts';
import { blueprintHash } from './machine-checkpoint.ts';
import { editFingerprint, parseEditEnvelope } from './machine-edit-envelope.ts';
import { replayRun } from './machine-replay.ts';
import { step } from './machine-physics.ts';
import { activeSignals } from './machine-signals.ts';
import type { RoomRecord } from './machine-room-record.ts';

const timer: Part = { ...part('timer', 'adjustableTimer', 300, 100), delayTicks: 12 };
const sw: Part = { ...part('switch', 'manualSwitch', 100, 100), switchOn: true };

describe('Persistent electrical settings', () => {
  it('validates values and rejects settings on unrelated parts', () => {
    expect(isPart(timer)).toBe(true);
    expect(isPart(sw)).toBe(true);
    for (const value of [0, -1, 601, 1.5, NaN, Infinity, null, '12']) {
      expect(isPart({ ...timer, delayTicks: value })).toBe(false);
    }
    expect(isPart({ ...sw, switchOn: 1 })).toBe(false);
    expect(isPart({ ...part('ball', 'ball', 0, 0), switchOn: true })).toBe(false);
  });

  it('preserves settings through edits, storage and backup while rejecting stale edits', () => {
    const design: Blueprint = { parts: [], links: [] };
    expect(applyEdit(design, -1, { t: 'put', part: timer })).toBe(true);
    expect(applyEdit(design, -1, { t: 'put', part: sw })).toBe(true);
    const next = { ...timer, delayTicks: 30 };
    expect(applyEdit(design, -1, { t: 'edit', base: timer, part: next })).toBe(true);
    expect(applyEdit(design, -1, { t: 'edit', base: timer, part: { ...timer, x: 400 } })).toBe(false);
    const record = decodeBlueprintRecord({ schemaVersion: 1, design });
    expect(record?.design).toEqual(design);
    const backup = decodeBackup({ schemaVersion: 1, catalogVersion: 1, name: 'Test', savedAt: 1, level: -1, design });
    expect(backup.design).toEqual(design);
  });

  it('binds checkpoints and edit receipts to settings', async () => {
    const record: RoomRecord = {
      schemaVersion: 1,
      design: { parts: [sw, timer], links: [] },
      rev: 0,
      level: -1,
      won: false,
    };
    const altered = { ...record, design: { parts: [sw, { ...timer, delayTicks: 13 }], links: [] } };
    expect(await blueprintHash(record)).not.toBe(await blueprintHash(altered));
    const envelope = {
      t: 'edit-command',
      v: 1,
      commandId: 'aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa',
      expectedRev: 0,
      edit: { t: 'edit', base: timer, part: { ...timer, delayTicks: 13 } },
    } as const;
    const first = parseEditEnvelope(envelope)!;
    const second = parseEditEnvelope({ ...envelope, edit: { ...envelope.edit, part: { ...timer, delayTicks: 14 } } })!;
    expect(first).toBeDefined();
    expect(second).toBeDefined();
    expect(await editFingerprint(first)).not.toBe(await editFingerprint(second));
  });

  it('replays configured delay and manual switch state exactly', () => {
    const design: Blueprint = { parts: [sw, timer, part('motor', 'switchedWheel', 500, 100)], links: [] };
    expect(applyEdit(design, -1, { t: 'link', from: 'switch', to: 'timer' }, () => 'a')).toBe(true);
    expect(applyEdit(design, -1, { t: 'link', from: 'timer', to: 'motor' }, () => 'b')).toBe(true);
    const live = bodies(design);
    for (let i = 0; i < 12; i++) step(live, design.links);
    expect(activeSignals(live)).toEqual(['switch']);
    const restored = replayRun(design, -1, 12);
    expect(restored).toEqual(live);
    step(restored, design.links);
    expect(activeSignals(restored)).toEqual(['switch', 'timer', 'motor']);
    const off = bodies({ ...design, parts: [{ ...sw, switchOn: false }, ...design.parts.slice(1)] });
    for (let i = 0; i < 30; i++) step(off, design.links);
    expect(activeSignals(off)).toEqual([]);
  });
});
