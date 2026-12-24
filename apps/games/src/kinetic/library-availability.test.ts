import { describe, expect, it } from 'vitest';
import { PARTS } from '../shared/machine.ts';
import type { Space } from '../shared/machine-space.ts';
import { spatialSupport } from '../shared/spatial/spatial-catalog.ts';
import { part } from '../shared/machine-puzzle-builder.ts';
import { authoredId } from '../shared/machine-authored-public.ts';
import { defaultLibraryFilter, libraryMatches, libraryOrder, libraryRows } from './library-model.ts';

const kindsIn = (space?: Space) => new Set(libraryRows([], -1, space).map((row) => row.kind));

describe('Mission availability discovery', () => {
  it('reveals unavailable parts for inspection while preserving server-backed stock', () => {
    const rows = libraryRows([], authoredId(0));
    const ball = rows.find((row) => row.kind === 'ball')!;
    const hamster = rows.find((row) => row.kind === 'hamster')!;
    expect(ball).toMatchObject({ allowed: false, available: 0, label: 'Not in this mission' });
    expect(hamster).toMatchObject({ allowed: true, available: 1, label: '1 left' });
    expect(libraryMatches(ball, defaultLibraryFilter)).toBe(false);
    expect(libraryMatches(ball, { ...defaultLibraryFilter, showUnavailable: true })).toBe(true);
    expect(libraryMatches(ball, { ...defaultLibraryFilter, showUnavailable: true, availableOnly: true })).toBe(false);
    expect(ball.available).toBe(0);
  });

  it('leaves parts without 3D physics out of the spatial library only', () => {
    const spatial = kindsIn('spatial');
    expect(spatial.has('ball')).toBe(true);
    expect(spatial.has('longPendulum')).toBe(true);
    expect([...spatial].filter((kind) => spatialSupport(kind).state !== 'ready')).toEqual([]);
    // A drawn chute runs through depth, so only the 3D library offers it.
    expect(spatial.has('drawnChute')).toBe(true);
    expect(kindsIn().has('drawnChute')).toBe(false);
    expect(kindsIn().size).toBe(Object.keys(PARTS).length - 1);
    expect(kindsIn('planar')).toEqual(kindsIn());
  });

  it('orders available, exhausted and mission-unavailable parts without changing catalogue data', () => {
    const rows = libraryRows([], -1).slice(0, 4);
    rows[0] = { ...rows[0], available: 0 };
    rows[1] = { ...rows[1], allowed: false, available: 0 };
    const original = rows.map((row) => row.kind);
    expect(libraryOrder(rows).map((row) => row.kind)).toEqual(['domino', 'beam', 'ball', 'crate']);
    expect(libraryOrder(rows, ['crate', 'beam', 'ball', 'domino']).map((row) => row.kind)).toEqual([
      'beam',
      'domino',
      'ball',
      'crate',
    ]);
    expect(rows.map((row) => row.kind)).toEqual(original);
  });

  it('keeps exhausted kinds inspectable and reports the sandbox technical limit honestly', () => {
    const mission = libraryRows([part('placed', 'hamster', 0, 0)], authoredId(0)).find(
      (row) => row.kind === 'hamster',
    )!;
    expect(mission).toMatchObject({ allowed: true, available: 0, label: '0 left' });
    expect(libraryMatches(mission, defaultLibraryFilter)).toBe(true);
    expect(libraryMatches(mission, { ...defaultLibraryFilter, availableOnly: true })).toBe(false);
    const full = Array.from({ length: 240 }, (_, i) => part(String(i), 'ball', 0, 0));
    expect(
      libraryRows(full, -1).every((row) => row.allowed && row.available === 0 && row.label === 'Scene limit reached'),
    ).toBe(true);
  });
});
