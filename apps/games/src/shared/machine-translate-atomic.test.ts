import { describe, expect, it } from 'vitest';
import { WORLD } from './machine.ts';
import { MEMBER_RECEIPTS_KEY } from '../../worker/machine-edit-receipts.ts';
import { TRANSLATE_ACTOR, translationParts, translationRoom } from '../../worker/machine-translate-fixture.ts';

describe('Group commit all-target preconditions', () => {
  it('rejects the entire group when only its final member crosses either world boundary', async () => {
    for (const edge of [
      { x: WORLD, y: 200 },
      { x: 100, y: -WORLD },
    ]) {
      const parts = translationParts();
      Object.assign(parts[2], edge);
      const { session, storage, envelope } = await translationRoom(parts.length, parts);
      const before = structuredClone(session.record);
      const writes = storage.writes;
      expect(await session.versionedEdit(envelope, TRANSLATE_ACTOR)).toMatchObject({ reason: 'invalid' });
      expect(session.record).toEqual(before);
      expect(storage.writes).toBe(writes);
      expect(storage.values.has(MEMBER_RECEIPTS_KEY)).toBe(false);
    }
  });

  it('checks full settings and locked or missing targets before committing any earlier member', async () => {
    for (const issue of ['settings', 'locked', 'missing']) {
      const parts = translationParts();
      parts[2] = { ...parts[2], kind: 'gearDrive', driveSpeed: 4 };
      if (issue === 'locked') parts[2].id = 'challenge-fixed';
      const { session, storage, envelope } = await translationRoom(parts.length, parts);
      if (issue === 'settings') envelope.edit.bases![2].driveSpeed = 5;
      if (issue === 'missing') envelope.edit.bases![2].id = 'absent-part';
      const before = structuredClone(session.record);
      const writes = storage.writes;
      expect(await session.versionedEdit(envelope, TRANSLATE_ACTOR)).toMatchObject({ reason: 'invalid' });
      expect(session.record).toEqual(before);
      expect(storage.writes).toBe(writes);
      expect(storage.values.has(MEMBER_RECEIPTS_KEY)).toBe(false);
    }
  });
});
