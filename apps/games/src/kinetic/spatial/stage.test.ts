import { describe, expect, it } from 'vitest';
import { EdgesGeometry, LineSegments, Mesh, Scene } from 'three';
import { SpatialStage } from './stage.ts';
import type { Solid } from './solid.ts';

const solid: Solid = { id: 'part', center: [100, 120, 40], half: [20, 30, 10], q: [0, 0, 0, 1] };

describe('Spatial placement refusal rendering', () => {
  it('switches between exact-size accepted volume and an unfilled refusal outline', () => {
    const scene = new Scene();
    const stage = new SpatialStage(scene);
    const volume = scene.children.find((node) => node instanceof Mesh && node.geometry === stage.box)!;
    const outline = scene.children.find(
      (node) => node instanceof LineSegments && node.geometry instanceof EdgesGeometry,
    )!;
    expect(volume).toBeDefined();
    expect(outline).toBeDefined();
    stage.update(400, null, { solid, refused: false }, false);
    expect(volume.visible).toBe(true);
    expect(volume.scale.toArray()).toEqual([40, 60, 20]);
    expect(outline.visible).toBe(false);
    stage.update(400, null, { solid, refused: true }, false);
    expect(volume.visible).toBe(false);
    expect(outline.visible).toBe(true);
    expect(outline.position.toArray()).toEqual(volume.position.toArray());
    expect(outline.scale.toArray()).toEqual(volume.scale.toArray());
    stage.update(400, null, { solid, refused: false }, false);
    expect(volume.visible).toBe(true);
    expect(outline.visible).toBe(false);
    stage.hide();
    expect(volume.visible).toBe(false);
    expect(outline.visible).toBe(false);
    stage.dispose();
    expect(scene.children).toEqual([]);
  });
});
