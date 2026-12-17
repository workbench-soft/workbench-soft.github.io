import { describe, expect, it } from 'vitest';
import { playlist, type SoundtrackMode } from './soundtrack-manifest.ts';

const modes = [
  'campaign:gravity',
  'campaign:workshop',
  'campaign:logic',
  'campaign:master',
  'campaign:depth',
] as const satisfies readonly SoundtrackMode[];

const tracks = Array.from({ length: 24 }, (_, index) => {
  const name = 'composition-' + String(index).padStart(2, '0');
  return [name + '-v1.123456789abc.m4a', name + '-v2.abcdef123456.m4a'];
}).flat();

describe('Campaign soundtrack allocation', () => {
  it('assigns all 48 recordings exactly once and keeps both takes together', () => {
    const manifest = { menu: tracks.slice(0, 12), workshop: tracks.slice(12) };
    const lists = modes.map((mode) => playlist(manifest, mode));
    expect(lists.map((list) => list.length)).toEqual([10, 10, 10, 10, 8]);
    expect(lists.flat().toSorted()).toEqual([...tracks].toSorted());
    for (const list of lists) {
      const count = list.length / 2;
      for (let index = 0; index < count; index++) {
        const first = list[index]!.split('-v1.')[0];
        expect(list[index + count]!.split('-v2.')[0]).toBe(first);
      }
    }
    expect(playlist(manifest, 'menu')).toEqual(manifest.menu);
    expect(playlist(manifest, 'workshop')).toEqual(manifest.workshop);
  });

  it('is stable under reorder and rejects duplicates and invalid recordings', () => {
    const manifest = { menu: tracks.slice(0, 12), workshop: tracks.slice(12) };
    const reordered = { menu: [null, '../bad.m4a', ...tracks].toReversed(), workshop: [...tracks].toReversed() };
    for (const mode of modes) expect(playlist(reordered, mode)).toEqual(playlist(manifest, mode));
  });

  it('handles unavailable or smaller manifests without sharing campaign tracks', () => {
    expect(modes.flatMap((mode) => playlist(null, mode))).toEqual([]);
    const manifest = { menu: tracks.slice(0, 3), workshop: [tracks[0]] };
    expect(modes.flatMap((mode) => playlist(manifest, mode)).toSorted()).toEqual(tracks.slice(0, 3).toSorted());
  });
});
