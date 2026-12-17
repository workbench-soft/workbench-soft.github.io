import { Line, Mesh, Scene, type BufferGeometry, type Material } from 'three';
import { describe, expect, it } from 'vitest';
import { disposeSceneResources } from '../gpu-scene-resources.ts';
import { SpatialRuntime } from './runtime.ts';
import type { Solid } from './solid.ts';

const solid: Solid = { id: 'crate', center: [120, 100, 0], half: [20, 10, 10], q: [0, 0, 0, 1] };

function populate(runtime: SpatialRuntime, scene: Scene) {
  const { stage, seeThrough } = runtime.parts(scene);
  stage.update(620, solid, { solid, refused: false }, true);
  seeThrough.draw([{ solid, opacity: 0.25, refused: false }]);
  const releases = new Map<BufferGeometry | Material, number>();
  for (const node of scene.children) {
    if (!(node instanceof Mesh || node instanceof Line)) continue;
    for (const resource of [node.geometry, ...[node.material].flat()] as (BufferGeometry | Material)[]) {
      if (releases.has(resource)) continue;
      releases.set(resource, 0);
      resource.addEventListener('dispose', () => releases.set(resource, releases.get(resource)! + 1));
    }
  }
  return { stage, releases };
}

describe('Spatial resource lifetime', () => {
  it('retains resources across view changes, then releases every unique resource once', () => {
    const runtime = new SpatialRuntime();
    const scene = new Scene();
    const { stage, releases } = populate(runtime, scene);
    // The refusal outline owns one additional geometry and material.
    expect(releases.size).toBe(17);
    const children = [...scene.children];
    stage.update(620, solid, { solid, refused: true }, true);
    stage.update(620, solid, { solid, refused: false }, true);
    expect(scene.children).toEqual(children);
    runtime.hide();
    expect(runtime.parts(scene).stage).toBe(stage);
    expect([...releases.values()]).toEqual(Array(releases.size).fill(0));
    runtime.knob = { x: 1, y: 2 };
    disposeSceneResources(scene);
    disposeSceneResources(scene);
    expect(scene.children).toHaveLength(0);
    expect([...releases.values()]).toEqual(Array(releases.size).fill(1));
    expect(runtime.knob).toBeNull();
    expect(runtime.parts(scene).stage).not.toBe(stage);
    disposeSceneResources(scene);
  });

  it('does not share geometry between scenes or release another scene when replacing one', () => {
    const runtime = new SpatialRuntime();
    const a = new Scene();
    const b = new Scene();
    const independent = new SpatialRuntime();
    const other = new Scene();
    const first = populate(runtime, a);
    const separate = populate(independent, other);
    const second = populate(runtime, b);
    expect(first.stage.box).not.toBe(second.stage.box);
    expect(first.stage.box).not.toBe(separate.stage.box);
    expect(a.children).toHaveLength(0);
    expect([...first.releases.values()]).toEqual(Array(first.releases.size).fill(1));
    disposeSceneResources(a);
    expect([...second.releases.values()]).toEqual(Array(second.releases.size).fill(0));
    expect([...separate.releases.values()]).toEqual(Array(separate.releases.size).fill(0));
    disposeSceneResources(b);
    disposeSceneResources(other);
    expect([...second.releases.values()]).toEqual(Array(second.releases.size).fill(1));
    expect([...separate.releases.values()]).toEqual(Array(separate.releases.size).fill(1));
  });
});
