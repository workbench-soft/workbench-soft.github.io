import { describe, expect, it } from 'vitest';
import { projection, unproject } from './camera.ts';

describe('Orbit camera', () => {
  it('maps screen points back to the editing plane', () => {
    for (const yaw of [-1, 0, 1]) {
      const pitch = 0.6;
      const m = projection(yaw, pitch);
      const p = unproject(m.a * 100, m.b * 100 + m.d * 200, yaw, pitch);
      expect(p.x).toBeCloseTo(100);
      expect(p.y).toBeCloseTo(200);
    }
  });
});
