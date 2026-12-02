import { describe, expect, it } from 'vitest';
import { projection, unproject } from './camera.ts';
import { OrthographicCamera, Vector3 } from 'three';
import { configureCamera } from './gpu-camera.ts';

describe('Orbit camera', () => {
  it('keeps GPU projection aligned with the editing plane at every camera angle', () => {
    const camera = new OrthographicCamera(-1, 1, 1, -1, 1, 30000);
    for (const yaw of [-1, 0, 1]) {
      for (const pitch of [-0.8, 0, 0.8]) {
        const view = { width: 900, height: 600, scale: 0.8, ox: 35, oy: -20, yaw, pitch };
        configureCamera(camera, view);
        const p = new Vector3(580, -510, 0).project(camera);
        const m = projection(yaw, pitch);
        expect(((p.x + 1) * view.width) / 2).toBeCloseTo(view.ox + (480 + m.a * 100) * view.scale);
        expect(((1 - p.y) * view.height) / 2).toBeCloseTo(view.oy + (310 + m.b * 100 + m.d * 200) * view.scale);
      }
    }
  });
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
