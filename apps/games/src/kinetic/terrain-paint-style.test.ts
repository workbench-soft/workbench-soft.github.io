import { afterEach, describe, expect, it, vi } from 'vitest';
import { hatchPolygons, terrainPalette } from './terrain-paint-style.ts';
import { TERRAIN_MATERIAL_NAMES } from '../shared/machine-terrain-types.ts';

afterEach(() => vi.unstubAllGlobals());

describe('W17 CH03 terrain paint style', () => {
  it('gives each material its own line angle so walls differ without colour', () => {
    const look = terrainPalette();
    const angles = new Set(TERRAIN_MATERIAL_NAMES.map((key) => look[key].angle));
    expect(angles.size).toBe(TERRAIN_MATERIAL_NAMES.length);
  });

  it('switches every stroke to system colours in forced colours mode', () => {
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: query.includes('forced-colors') }));
    const look = terrainPalette();
    expect(look.hazard.line).toBe('canvastext');
    expect(look.stone.fill).toBe('canvas');
  });

  it('clips hatching to the polygon', () => {
    const g = new Proxy({} as Record<string, ReturnType<typeof vi.fn>>, {
      get: (target, key) => (target[String(key)] ??= vi.fn<(...args: unknown[]) => void>()),
    }) as unknown as CanvasRenderingContext2D;
    hatchPolygons(
      g,
      [
        [
          [0, 0],
          [40, 0],
          [40, 20],
          [0, 20],
        ],
      ],
      terrainPalette().stone,
      2,
    );
    expect(g.clip).toHaveBeenCalledOnce();
    expect(vi.mocked(g.lineTo).mock.calls.length).toBeGreaterThan(8);
  });
});
