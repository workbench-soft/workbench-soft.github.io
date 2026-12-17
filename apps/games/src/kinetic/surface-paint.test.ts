import { describe, expect, it, vi } from 'vitest';
import { PARTS, type Kind } from '../shared/machine.ts';
import { materialOf } from './gpu-model-family.ts';
import { part } from '../shared/machine-puzzle-builder.ts';
import { sphereGlint, surfaceFill } from './surface-paint.ts';

function fixture() {
  const gradient = { addColorStop: vi.fn<(offset: number, color: string) => void>() };
  const g = {
    createLinearGradient: vi.fn<(x0: number, y0: number, x1: number, y1: number) => typeof gradient>(() => gradient),
  };
  return { g, gradient };
}

describe('Canvas material parity', () => {
  it.each(['crate', 'timber', 'woodBall', 'cork', 'block'] as const)('uses a matte fill for %s', (kind) => {
    const { g } = fixture();
    expect(surfaceFill(g, part('matte', kind, 0, 0, 0))).toBe(PARTS[kind].color);
    expect(g.createLinearGradient).not.toHaveBeenCalled();
    expect(sphereGlint(part('matte', kind, 0, 0, 0))).toBeUndefined();
  });
  it('preserves receiver precedence and the default palette', () => {
    const { g, gradient } = fixture();
    surfaceFill(g, part('challenge-receiver-1', 'crate', 0, 0, 0));
    expect(gradient.addColorStop.mock.calls).toEqual([
      [0, '#e7f0fc'],
      [0.22, '#a9f3ba'],
      [0.8, '#68dca0'],
      [1, '#536273'],
    ]);
    gradient.addColorStop.mockClear();
    surfaceFill(g, part('default', 'precisionJet', 0, 0, 0));
    expect(gradient.addColorStop.mock.calls).toEqual([
      [0, '#e7f0fc'],
      [0.22, PARTS.precisionJet.color],
      [0.8, PARTS.precisionJet.color],
      [1, '#536273'],
    ]);
  });

  it.each(['ball', 'steel', 'rubber', 'marble'] as const)('retains the tint and bounded glint for %s', (kind) => {
    const { g, gradient } = fixture();
    const p = part('polished', kind, 0, 0, 0);
    expect(surfaceFill(g, p)).toBe(gradient);
    expect(g.createLinearGradient).toHaveBeenCalledTimes(1);
    expect(gradient.addColorStop.mock.calls).toHaveLength(4);
    expect(gradient.addColorStop.mock.calls[1]?.[1]).toBe(PARTS[kind].color);
    const glint = sphereGlint(p)!;
    expect(glint.rx).toBeGreaterThan(0);
    expect(glint.rx).toBeLessThan(PARTS[kind].w / 2);
    expect(glint.ry).toBeLessThan(PARTS[kind].h / 2);
  });
  it('gives satin rubber a softer glint than glass and omits glints on non-spheres', () => {
    expect(sphereGlint(part('rubber', 'rubber', 0, 0, 0))?.color).toBe('#fff5');
    expect(sphereGlint(part('glass', 'marble', 0, 0, 0))?.color).toBe('#fff9');
    const kinds: Kind[] = ['crate', 'ice', 'post'];
    for (const kind of kinds) expect(sphereGlint(part('body', kind, 0, 0, 0))).toBeUndefined();
  });
  it('matches the 3D material registry across the entire catalogue', () => {
    for (const kind of Object.keys(PARTS) as Kind[]) {
      const { g, gradient } = fixture();
      const p = part('catalogue', kind, 0, 0, 0);
      const material = materialOf(kind);
      const isMatte = material === 'wood' || material === 'foam' || material === 'stone';
      const fill = surfaceFill(g, p);
      expect({
        kind,
        fillMatches: fill === (isMatte ? PARTS[kind].color : gradient),
        gradientCalls: g.createLinearGradient.mock.calls.length,
        tint: gradient.addColorStop.mock.calls[1]?.[1],
        glint: Boolean(sphereGlint(p)),
      }).toEqual({
        kind,
        fillMatches: true,
        gradientCalls: isMatte ? 0 : 1,
        tint: isMatte ? undefined : PARTS[kind].color,
        glint: Boolean(PARTS[kind].sphere) && !isMatte,
      });
    }
  });
  it('uses the registry fallback for additional wood, stone and metal parts', () => {
    for (const kind of ['ramp', 'brick'] as const) {
      const { g } = fixture();
      expect(surfaceFill(g, part('matte', kind, 0, 0, 0))).toBe(PARTS[kind].color);
      expect(g.createLinearGradient).not.toHaveBeenCalled();
    }
    const { g, gradient } = fixture();
    surfaceFill(g, part('gear', 'gearLarge', 0, 0, 0));
    expect(gradient.addColorStop.mock.calls[1]).toEqual([0.25, PARTS.gearLarge.color]);
  });
  it('spans the actual stretched metal track, not its catalogue length', () => {
    const { g } = fixture();
    surfaceFill(g, { ...part('long', 'rail', 0, 0, 0), size: 600 });
    expect(g.createLinearGradient).toHaveBeenCalledWith(-300, -PARTS.rail.h / 2, 300, PARTS.rail.h / 2);
  });
});
