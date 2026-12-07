import { describe, expect, it } from 'vitest';
import { EditFlight } from './outbox-flight.ts';
import { editCapability, isDurableEdit } from './edit-capability.ts';
import { previewRetry } from './rejected-retry.ts';
import { ARRANGE_CAPABILITY } from '../shared/machine-arrange-command.ts';
import { arrange, arrangementParts } from '../shared/machine-arrange-fixture.ts';
import type { RejectedEdit } from './rejected-edit.ts';

const edit = arrange(arrangementParts(), { t: 'rotate', angle: 0.4 });
const actor = 'aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa',
  id = 'bbbbbbbb-bbbb-4bbb-bbbb-bbbbbbbbbbbb';
describe('Arrangement capability and immutable recovery', () => {
  it('holds the exact persisted command across unsupported or newer revisions and never rebases', () => {
    const flight = new EditFlight('a'.repeat(24), actor);
    flight.revision = { rev: 5, editProtocol: 1 };
    expect(flight.create(edit, id)).toBeUndefined();
    flight.revision.editCapabilities = [ARRANGE_CAPABILITY];
    flight.restore(flight.create(edit, id));
    const original = structuredClone(flight.replay);
    flight.revision = { rev: 8, editProtocol: 1 };
    expect(flight.replay).toBeUndefined();
    flight.revision.editCapabilities = [ARRANGE_CAPABILITY];
    expect(flight.replay).toEqual(original);
    expect(flight.accept({ t: 'edit-ack', commandId: id, rev: 6 })).toBe(true);
    expect(flight.canSettle).toBe(true);
  });
  it('recognizes malformed arrangement intent as durable and requires a fresh deliberate conflict action', () => {
    expect(editCapability({ t: 'arrange-parts' })).toBe(ARRANGE_CAPABILITY);
    expect(isDurableEdit({ t: 'arrange-parts' })).toBe(true);
    const draft = { entry: { command: { edit } }, receipt: { reason: 'conflict' } } as RejectedEdit;
    const preview = previewRetry(draft, { parts: arrangementParts(), links: [] }, -1);
    expect(preview).toMatchObject({ reason: expect.stringContaining('Review') });
    expect('edit' in preview).toBe(false);
  });
});
