import { describe, expect, it } from 'vitest';
import { PRESENCE_TTL, parsePresenceBroadcast, type PresenceBroadcast } from '../shared/machine-presence.ts';
import { acceptRemotePresence, activeRemotePresence, partHolder, removeRemotePresence } from './presence-model.ts';
import { presenceCopy } from './presence-copy.ts';
import { KINETIC_LANGS } from './i18n/lang.ts';

const claim = (id: string, label: number, selected: string[], dragging?: string): PresenceBroadcast => ({
  t: 'presence',
  id,
  label,
  code: 'AB',
  colorIndex: label - 1,
  selected,
  dragging,
  expiresAt: 0,
  ttl: PRESENCE_TTL,
});

describe('remote presence model', () => {
  it('keeps others, ignores the own socket and forgets cleared or departed claims', () => {
    const key = {};
    expect(acceptRemotePresence(key, claim('me', 1, ['a']), 'me', 0)).toBe(false);
    acceptRemotePresence(key, claim('p2', 2, ['a']), 'me', 0);
    acceptRemotePresence(key, claim('p3', 3, ['b']), 'me', 0);
    acceptRemotePresence(key, claim('p3', 3, []), 'me', 10);
    expect(activeRemotePresence(key, 20).map((entry) => entry.id)).toEqual(['p2']);
    removeRemotePresence(key, 'p2');
    expect(activeRemotePresence(key, 20)).toEqual([]);
  });

  it('expires a lease 8 s after its last refresh on the local clock', () => {
    const key = {};
    acceptRemotePresence(key, { ...claim('p2', 2, ['a']), expiresAt: 1 }, 'me', 1000);
    expect(activeRemotePresence(key, 1000 + PRESENCE_TTL - 1)).toHaveLength(1);
    acceptRemotePresence(key, claim('p2', 2, ['a']), 'me', 5000);
    expect(activeRemotePresence(key, 1000 + PRESENCE_TTL)).toHaveLength(1);
    expect(activeRemotePresence(key, 5000 + PRESENCE_TTL)).toHaveLength(0);
  });

  it('names the dragging player before one who only selected the part', () => {
    const key = {};
    acceptRemotePresence(key, claim('p2', 2, ['a']), 'me', 0);
    acceptRemotePresence(key, claim('p3', 3, ['a'], 'a'), 'me', 0);
    expect(partHolder(key, ['x', 'a'], 1)?.label).toBe(3);
    expect(partHolder(key, ['x'], 1)).toBeUndefined();
  });

  it('rejects malformed broadcasts from the room', () => {
    const valid = claim('p2', 2, ['a'], 'a');
    expect(parsePresenceBroadcast(valid)).toMatchObject({ label: 2, dragging: 'a' });
    expect(parsePresenceBroadcast({ ...valid, code: 'x<' })).toBeUndefined();
    expect(parsePresenceBroadcast({ ...valid, colorIndex: 99 })).toBeUndefined();
    expect(parsePresenceBroadcast({ ...valid, selected: ['bad id'] })).toBeUndefined();
  });

  it('labels players and the soft lease notice in all 9 languages', () => {
    expect(KINETIC_LANGS).toHaveLength(9);
    for (const lang of KINETIC_LANGS) {
      const copy = presenceCopy(lang);
      expect(copy.lang).toBe(lang);
      const name = copy.player(2);
      expect(name).toContain('2');
      expect(copy.editing(name)).toContain(name);
      expect(copy.editing(name)).not.toMatch(/\{\w+\}/);
    }
    expect(presenceCopy('en').editing(presenceCopy('en').player(2))).toBe(
      'Player 2 is editing this part. You can still change it.',
    );
    expect(presenceCopy('ru').player(3)).toBe('Игрок 3');
  });
});
