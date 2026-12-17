import type { WorkshopScene } from '../src/kinetic/scene.ts';
import { SpatialRuntime } from '../src/kinetic/spatial/runtime.ts';
import type { Solid } from '../src/kinetic/spatial/solid.ts';
import { aimCamera } from '../src/kinetic/spatial/views.ts';

const solid: Solid = { id: 'crate', center: [150, 100, 0], half: [20, 10, 10], q: [0, 0, 0, 1] };

/** Actual WebGL resources in the same context as instanced parts and terrain. */
export function spatialLifecycle(runtime: SpatialRuntime, scene: WorkshopScene) {
  const before = new Set(scene.scene.children);
  const { stage, seeThrough } = runtime.parts(scene.scene);
  stage.update(620, solid, { solid, refused: false }, true);
  seeThrough.draw([{ solid, opacity: 0.25, refused: false }]);
  const nodes = scene.scene.children.filter((node) => !before.has(node));
  // Eight stage nodes include the refusal outline. The see-through mesh adds one.
  if (nodes.length !== 9) throw Error(`Expected 9 spatial scene nodes, found ${nodes.length}`);
  const camera = runtime.camera('top');
  aimCamera(camera, { view: 'top', width: 320, height: 240, scale: 1, target: [150, 100, 0], yaw: 0, pitch: 0 });
  let boxReleased = 0;
  stage.box.addEventListener('dispose', () => boxReleased++);
  runtime.knob = { x: 1, y: 2 };
  return {
    camera,
    verify() {
      if (nodes.some((node) => node.parent !== null) || boxReleased !== 1 || runtime.knob)
        throw Error('Spatial resources survived workshop disposal');
    },
  };
}
