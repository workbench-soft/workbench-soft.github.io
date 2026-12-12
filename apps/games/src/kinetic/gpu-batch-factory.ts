import {
  BoxGeometry,
  DynamicDrawUsage,
  ExtrudeGeometry,
  InstancedMesh,
  Shape,
  type BufferGeometry,
  type Material,
  type Scene,
} from 'three';
import { LIMIT, PARTS, type Kind } from '../shared/machine.ts';
import { detailGeometry } from './gpu-part-detail.ts';
import { beltSlats } from './gpu-belt-detail.ts';
import { familyOf, materialOf, type ModelFamily } from './gpu-model-family.ts';
import { bodyDepth, bodyGeometry, BODY_DEPTH, hasFarLevel, type DetailLevel } from './gpu-model-geometry.ts';
import { merge } from './gpu-model-shapes.ts';
import { MaterialLibrary } from './gpu-materials.ts';
import type { RenderTier } from './scene-quality.ts';

export const CAPACITY = LIMIT + 16;
export type Batch = {
  mesh: InstancedMesh;
  detail?: InstancedMesh;
  /** A lever's fixed fulcrum stand, which never turns, or a conveyor's returning bottom run. */
  mount?: InstancedMesh;
  levels: Record<DetailLevel, BufferGeometry>;
  family: ModelFamily;
  count: number;
  /** Largest actual body dimension among active instances in this frame. */
  span: number;
  depth: number;
};

function meshBatch(scene: Scene, geometry: BufferGeometry, material: Material, shadows = false) {
  const mesh = new InstancedMesh(geometry, material, CAPACITY);
  mesh.instanceMatrix.setUsage(DynamicDrawUsage);
  mesh.visible = false;
  mesh.castShadow = shadows;
  mesh.count = 0;
  scene.add(mesh);
  return mesh;
}

/** A triangular stand from the axle down to a small foot, set just behind the part body. */
export function mountGeometry() {
  const shape = new Shape();
  shape.moveTo(-3, 0);
  shape.lineTo(3, 0);
  shape.lineTo(10, -20);
  shape.lineTo(-10, -20);
  shape.closePath();
  const stand = new ExtrudeGeometry(shape, { depth: 4, bevelEnabled: false }).translate(0, 0, -2);
  return merge([stand, new BoxGeometry(26, 4, 6).translate(0, -21, 0)]);
}

/** Creates the instanced meshes for one kind, with shared materials from the library. */
export function createBatch(scene: Scene, kind: Kind, materials: MaterialLibrary, tier: RenderTier = 'high'): Batch {
  const shadows = tier === 'high';
  const family = familyOf(kind);
  const near = bodyGeometry(kind, tier, 'near');
  const levels = { near, far: hasFarLevel(kind) ? bodyGeometry(kind, tier, 'far') : near };
  const mesh = meshBatch(scene, near, materials.get(materialOf(kind)), shadows);
  const detailShape = detailGeometry(kind);
  // Only bodies cast shadows: small mechanism details add a second pass for little depth cue.
  const detail = detailShape ? meshBatch(scene, detailShape, materials.mechanism) : undefined;
  const spec = PARTS[kind];
  const mount =
    family === 'lever'
      ? meshBatch(scene, mountGeometry(), materials.mechanism)
      : family === 'conveyor'
        ? meshBatch(scene, beltSlats(spec.w, spec.h, -1), materials.mechanism)
        : undefined;
  const depth = PARTS[kind].sphere ? bodyDepth(kind) : BODY_DEPTH;
  return { mesh, detail, mount, levels, family, count: 0, span: 0, depth };
}

/** Detaches the batch's nodes and frees its geometry; shared materials stay with the library. */
export function disposeBatch(batch: Batch) {
  for (const mesh of [batch.mesh, batch.detail, batch.mount]) {
    if (!mesh) continue;
    mesh.removeFromParent();
    if (mesh !== batch.mesh) mesh.geometry.dispose();
    mesh.dispose();
  }
  batch.levels.near.dispose();
  if (batch.levels.far !== batch.levels.near) batch.levels.far.dispose();
}
