import { describe, expect, it } from 'vitest';
import { selectionDetails } from './selection-model.ts';
import { signalStatus } from './signal-model.ts';
import { detailGeometry } from './gpu-part-detail.ts';
import { reversibleFixture } from '../shared/machine-reversible-winch-fixture.ts';

describe('W03 reversible winch presentation', () => {
  it('shows the actual connected cable range and the three direction states', () => {
    const design = reversibleFixture();
    expect(selectionDetails(design.parts[0], design.links)?.movement).toContain('70–340 px cable target');
    const long = reversibleFixture(400);
    expect(selectionDetails(long.parts[0], long.links)?.movement).toContain('70–480 px cable target');
    design.parts[0].winchMinimum = 200;
    expect(selectionDetails(design.parts[0], design.links)?.movement).toContain('160–340 px cable target');
    expect(selectionDetails(design.parts[0])?.movement).toContain('180 px payout');
    expect(signalStatus({ design, selected: 'winch', signals: new Set() })).toBe('Winch: paying out');
    expect(signalStatus({ design, selected: 'winch', signals: new Set(['winch']) })).toBe('Winch: reeling in');
    design.links = design.links.filter((link) => link.type !== 'wire');
    expect(signalStatus({ design, selected: 'winch', signals: new Set() })).toBe('Winch: disconnected · spool held');
  });

  it('has distinct finite 3D spool geometry while keeping legacy spool geometry', () => {
    const old = detailGeometry('heavyWinch')!;
    const reversible = detailGeometry('reversibleWinch')!;
    expect(reversible.getAttribute('position').count).toBeGreaterThan(old.getAttribute('position').count);
    expect(Array.from(reversible.getAttribute('position').array).every(Number.isFinite)).toBe(true);
    reversible.computeBoundingBox();
    expect(reversible.boundingBox!.max.x).toBeLessThan(29);
    old.dispose();
    reversible.dispose();
  });
});
