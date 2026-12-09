import { describe, expect, it } from 'vitest';
import { EditFlight } from './outbox-flight.ts';
import { CONCURRENT_PLACEMENT_CAPABILITY } from '../shared/machine-edit-envelope.ts';
import { decodePending } from './outbox-record.ts';

const room = 'a'.repeat(24);
const actor = 'bbbbbbbb-bbbb-4bbb-bbbb-bbbbbbbbbbbb';
const id = 'cccccccc-cccc-4ccc-cccc-cccccccccccc';
const edit = { t: 'put', part: { id: 'ball-1', kind: 'ball', x: 100, y: 100, a: 0 } };

function setup() {
  const flight = new EditFlight(room, actor);
  flight.revision = { rev: 5, editProtocol: 1 };
  flight.restore(flight.create(edit, id));
  return flight;
}

describe('Kinetic durable edit flight', () => {
  it('settles the exact persisted opted-in placement only after the later snapshot arrives', () => {
    const flight = new EditFlight(room, actor);
    const revision = { rev: 5, editProtocol: 1, editCapabilities: [CONCURRENT_PLACEMENT_CAPABILITY] };
    flight.revision = revision;
    const pending = decodePending(flight.create(edit, id));
    expect(pending?.command.allowConcurrentPlacement).toBe(true);
    flight.restore(pending);
    flight.revision = { rev: 6, editProtocol: 1 };
    expect(flight.replay).toBeUndefined();
    flight.revision = { ...revision, rev: 6 };
    expect(flight.replay).toEqual(pending?.command);
    expect(flight.accept({ t: 'edit-ack', commandId: id, rev: 7 })).toBe(true);
    expect(flight.canSettle).toBe(false);
    flight.revision = { ...revision, rev: 7 };
    expect(flight.status).toBe('saved');
  });

  it('replays the exact persisted envelope, even after a newer snapshot', () => {
    const flight = setup();
    const original = structuredClone(flight.replay);
    flight.revision = { rev: 8, editProtocol: 1 };
    expect(flight.replay).toEqual(original);
    expect(flight.create(edit, id)).toBeUndefined();
    expect(flight.status).toBe('pending');
  });

  it('waits for authoritative state before settling an acknowledged command', () => {
    const flight = setup();
    expect(flight.accept({ t: 'edit-ack', commandId: id, rev: 6 })).toBe(true);
    expect(flight.canSettle).toBe(false);
    expect(flight.replay).toBeUndefined();
    flight.revision = { rev: 6, editProtocol: 1 };
    expect(flight.canSettle).toBe(true);
    expect(flight.status).toBe('saved');
    flight.restore();
    expect(flight.status).toBe('idle');
  });

  it('holds rollback or incompatible protocol instead of retrying unsafely', () => {
    const flight = setup();
    flight.revision = { rev: 4, editProtocol: 1 };
    expect(flight.replay).toBeUndefined();
    expect(flight.status).toBe('hold');
    flight.revision = { rev: 5, editProtocol: 2 };
    expect(flight.replay).toBeUndefined();
  });

  it('reports conflicts after the corresponding server snapshot and ignores wrong receipts', () => {
    const flight = setup();
    expect(flight.accept({ t: 'edit-ack', commandId: actor, rev: 6 })).toBe(false);
    expect(flight.accept({ t: 'edit-ack', commandId: id, rev: 7 })).toBe(false);
    expect(flight.accept({ t: 'edit-reject', commandId: id, rev: 9, reason: 'conflict' })).toBe(true);
    expect(flight.status).toBe('pending');
    flight.revision = { rev: 9, editProtocol: 1 };
    expect(flight.status).toBe('conflict');
  });
});
