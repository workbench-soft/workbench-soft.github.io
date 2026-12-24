import { describe, expect, it } from 'vitest';
import { PARTS, type Kind } from '../shared/machine.ts';
import { libraryMetadata } from './library-metadata.ts';
import { defaultLibraryFilter, libraryMatcher, libraryRows } from './library-model.ts';

const rows = libraryRows([], -1);
const find = (query: string) => rows.filter(libraryMatcher({ ...defaultLibraryFilter, query })).map((row) => row.kind);

describe('Catalogue discovery metadata', () => {
  it.each(Object.keys(PARTS) as Kind[])('describes %s using catalogue geometry and an implemented purpose', (kind) => {
    const metadata = libraryMetadata(kind);
    expect(metadata.purpose).not.toBe(PARTS[kind].name);
    expect(metadata.purpose.length).toBeGreaterThan(20);
    expect(metadata.dimensions).toBe(`${PARTS[kind].w} × ${PARTS[kind].h} px`);
    const inSpace = libraryRows([], -1, 'drawn' in PARTS[kind] ? 'spatial' : 'planar');
    const named = inSpace.filter(libraryMatcher({ ...defaultLibraryFilter, query: PARTS[kind].name }));
    expect(named.map((row) => row.kind)).toContain(kind);
  });

  it('finds material synonyms without treating a magnet target or icon color as its material', () => {
    expect(find('wood')).toEqual(expect.arrayContaining(['crate', 'timber']));
    expect(find('lumber')).toEqual(expect.arrayContaining(['crate', 'timber']));
    expect(find('ferrous')).toEqual(expect.arrayContaining(['steel', 'weight', 'rail', 'peg']));
    expect(libraryMetadata('steelMagnet').material).toBeUndefined();
    expect(libraryMetadata('ironRepeller').material).toBeUndefined();
    expect(libraryMetadata('gearSmall').material).toBeUndefined();
    expect(libraryMetadata('timber').material).toBe('Wood');
    expect(libraryMetadata('ball').material).toBe('Brass');
  });

  it.each([
    ['cog', 'gearSmall'],
    ['sheave', 'pulleySmall'],
    ['fulcrum', 'lever'],
    ['tether', 'ropeAnchor'],
    ['oscillator', 'clock'],
    ['inverter', 'notGate'],
    ['one shot', 'pulseGenerator'],
    ['chatter', 'debounce'],
    ['inclined plane', 'ramp'],
    ['grippy', 'grip'],
    ['tubing', 'airValve'],
    ['overload', 'lightFrictionClutch'],
    ['coil', 'softSpring'],
    ['hoist', 'lightWinch'],
    ['lift', 'balloon'],
  ])('finds %s by purpose or synonym', (query, kind) => {
    expect(find(query)).toContain(kind);
  });

  it('combines normalized words across name, material, purpose and dimensions', () => {
    expect(find('  WÓOD bridge 150  ')).toEqual(['timber']);
    expect(find('cog 48')).toEqual(['gearSmall']);
    expect(find('nonexistent material')).toEqual([]);
  });
});
