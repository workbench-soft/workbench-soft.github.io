import { describe, expect, it } from 'vitest';
import { groups, ids, related } from './topics';

describe('topic catalogue boundary', () => {
  it('retains the group order and all 88 unique article routes', () => {
    expect(Object.keys(groups)).toEqual([
      'basics',
      'signs',
      'planets',
      'houses',
      'aspects',
      'elements',
      'modalities',
      'compatibility',
      'chinese-zodiac',
      'numerology',
    ]);
    expect(ids).toHaveLength(88);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('retains the ordered links for signs with two rulers', () => {
    expect(related('signs/scorpio')).toEqual([
      'compatibility/scorpio',
      'elements/water',
      'modalities/fixed',
      'planets/pluto',
      'planets/mars',
      'houses/8',
      'signs/libra',
      'signs/sagittarius',
    ]);
  });

  it('retains overview links without duplicate neighbours', () => {
    expect(related('numerology/1')).toEqual(['numerology/overview', 'numerology/2']);
  });

  it('never repeats or links an article to itself', () => {
    for (const id of ids) {
      const links = related(id);
      expect(new Set(links).size, id).toBe(links.length);
      expect(links, id).not.toContain(id);
    }
  });
});
