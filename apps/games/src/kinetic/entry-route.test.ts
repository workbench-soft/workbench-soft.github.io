import { describe, expect, it } from 'vitest';
import { opensWorkshop } from './entry-route.ts';

const url = (suffix = '') => new URL('https://example.test/games/kinetic/' + suffix);
describe('Kinetic entry routing', () => {
  it('does not enter a workshop for a bare URL, language or menu section', () => {
    for (const suffix of ['', '?lang=ru', '#campaigns', '?lang=en#lessons', '?resume=0'])
      expect(opensWorkshop(url(suffix))).toBe(false);
  });

  it('preserves explicit room, invite, local draft, new and resume routes', () => {
    for (const suffix of ['?room=abc#invite=token', '?draft=invalid', '?new=1', '?resume=1'])
      expect(opensWorkshop(url(suffix))).toBe(true);
  });
});
