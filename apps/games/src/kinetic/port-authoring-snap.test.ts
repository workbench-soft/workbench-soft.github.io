import { describe, expect, it } from 'vitest';
import { portSnap } from './port-authoring-snap.ts';
import { portPart, portState } from './port-authoring-test-support.ts';
import { portPreview } from './port-authoring-preview.ts';
import { portRange } from './port-authoring-geometry.ts';
import { choosePort } from './port-authoring-state.ts';
import { validSpacing } from '../shared/machine-transmission-rules.ts';

describe('port geometry and guarded drive snapping', () => {
  it('prepares an exact base edit around a locked anchor without mutating the blueprint', () => {
    const s = portState([portPart('challenge-gear', 'gearSmall'), portPart('moving', 'gearSmall', 158)]);
    const before = structuredClone(s.design);
    const plan = portSnap(s)!;
    expect(plan.base).toBe(s.design.parts[1]);
    expect(plan.part).toEqual({ ...plan.base, x: 148 });
    expect(validSpacing(s.design.parts[0], plan.part)).toBe(true);
    expect(s.design).toEqual(before);
    s.selected = 'challenge-gear';
    s.firstLink = 'moving';
    expect(portSnap(s)).toBeUndefined();
  });

  it('refuses out-of-reach, already aligned and occupied drive positions', () => {
    for (const x of [148, 180])
      expect(portSnap(portState([portPart('a', 'gearSmall'), portPart('b', 'gearSmall', x)]))).toBeUndefined();
    const s = portState([portPart('a', 'gearSmall'), portPart('b', 'gearSmall', 158)]);
    s.design = { ...s.design, links: [{ id: 'existing', from: 'a', to: 'b', type: 'gear', length: 58 }] };
    expect(portSnap(s)).toBeUndefined();
    s.design = { ...s.design, links: [] };
    choosePort(s, 'spring');
    expect(portSnap(s)).toBeUndefined();
  });

  it('snaps a rotated rack through the existing authoritative spacing rule', () => {
    const s = portState([
      portPart('rack', 'rackRail', 100, 100, Math.PI / 2),
      portPart('pinion', 'gearSmall', 60, 100),
    ]);
    const plan = portSnap(s)!;
    expect(plan.part.x).toBeCloseTo(66);
    expect(validSpacing(s.design.parts[0], plan.part)).toBe(true);
    expect(portRange(s.design.parts[0], plan.part).rule).toMatch(/tooth spacing 34 ± 5/);
  });

  it('previews real rotated hoist attachment points and caches unchanged committed scenes', () => {
    const s = portState(
      [portPart('hoist', 'liftingBlock', 400, 100, Math.PI / 2), portPart('load', 'ball', 400, 220)],
      [],
      'hoistLeft',
      'rope-load',
    );
    const first = portPreview(s)!;
    expect(first.source).toEqual({ x: 400, y: 52, z: 0 });
    expect(first.line).toMatchObject({
      from: { x: 400, y: 52, z: 0 },
      to: { x: 400, y: 220 },
      directed: true,
      valid: true,
    });
    expect(portRange(s.design.parts[0], s.design.parts[1], 'hoistLeft').distance).toBe(168);
    expect(portPreview(s)).toBe(first);
    s.design = { ...s.design, parts: s.design.parts.map((part) => (part.id === 'load' ? { ...part, x: 500 } : part)) };
    expect(portPreview(s)?.line?.valid).toBe(false);
    expect(portPreview(s)).not.toBe(first);
  });
});
