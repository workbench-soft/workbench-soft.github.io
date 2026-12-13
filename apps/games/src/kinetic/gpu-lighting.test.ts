import { describe, expect, it } from 'vitest';
import { DirectionalLight, Mesh, Scene, ShadowMaterial } from 'three';
import { lightWorkshop } from './gpu-lighting.ts';

describe('Workshop shadow surfaces', () => {
  it('keeps the bench sheet out of the spatial volume without disabling terrain shadows', () => {
    const scene = new Scene();
    const lights = lightWorkshop(scene);
    const key = scene.children.find((node): node is DirectionalLight => node instanceof DirectionalLight)!;
    const sheet = scene.children.find(
      (node): node is Mesh => node instanceof Mesh && node.material instanceof ShadowMaterial,
    )!;
    const nodes = [...scene.children];
    lights.setShadows(true);
    expect(key.castShadow).toBe(true);
    expect(sheet.visible).toBe(true);
    expect((sheet.material as ShadowMaterial).depthWrite).toBe(false);
    lights.setShadows(true, true);
    expect(key.castShadow).toBe(true);
    expect(sheet.visible).toBe(false);
    lights.setShadows(false, true);
    expect(key.castShadow).toBe(false);
    expect(sheet.visible).toBe(false);
    lights.setShadows(false);
    expect(sheet.visible).toBe(false);
    lights.setShadows(true);
    expect(sheet.visible).toBe(true);
    expect(scene.children).toEqual(nodes);
    lights.dispose();
  });
});
