import { describe, expect, it } from 'vitest';
import { seed } from './machine.ts';
import { levelBlueprint } from './machine-levels.ts';
import { isRoomRecord, migrateRoomRecord } from './machine-room-record.ts';

describe('Kinetic durable room records', () => {
  it('creates a fresh default room only when no legacy design exists', () => {
    const fresh = {
      schemaVersion: 1,
      design: levelBlueprint(-2),
      rev: 0,
      level: -2,
      won: false,
    };
    expect(migrateRoomRecord(new Map())).toEqual(fresh);
    expect(migrateRoomRecord(new Map([['won', false]]))).toEqual(fresh);
    expect(() => migrateRoomRecord(new Map([['rev', 9]]))).toThrow('Invalid saved Kinetic blueprint');
    expect(() => migrateRoomRecord(new Map([['won', true]]))).toThrow('Invalid saved Kinetic blueprint');
  });

  it('preserves an existing room and result without resetting its mission', () => {
    const design = levelBlueprint(0);
    const record = migrateRoomRecord(
      new Map<string, unknown>([
        ['design', design],
        ['rev', 12],
        ['level', 0],
        ['won', true],
      ]),
    );
    expect(record).toEqual({ schemaVersion: 1, design, rev: 12, level: 0, won: true });
    expect(isRoomRecord(JSON.parse(JSON.stringify(record)))).toBe(true);
  });

  it('infers only the original default mission or an unlocked sandbox', () => {
    expect(migrateRoomRecord(new Map([['design', levelBlueprint(-2)]])).level).toBe(-2);
    expect(migrateRoomRecord(new Map([['design', seed()]])).level).toBe(-1);
    expect(() => migrateRoomRecord(new Map([['design', levelBlueprint(0)]]))).toThrow(
      'Cannot infer the saved Kinetic mission',
    );
  });

  it('rejects corrupt or unsupported records rather than silently resetting progress', () => {
    const record = migrateRoomRecord(new Map());
    expect(isRoomRecord({ ...record, schemaVersion: 2 })).toBe(false);
    expect(isRoomRecord({ ...record, rev: -1 })).toBe(false);
    expect(isRoomRecord({ ...record, level: null })).toBe(false);
    expect(
      isRoomRecord({ ...record, design: { parts: [record.design.parts[0], record.design.parts[0]], links: [] } }),
    ).toBe(false);
    expect(
      isRoomRecord({ ...record, design: { ...record.design, links: [{ id: 'bad', from: 'a', to: 'b', length: 0 }] } }),
    ).toBe(false);
  });
});
