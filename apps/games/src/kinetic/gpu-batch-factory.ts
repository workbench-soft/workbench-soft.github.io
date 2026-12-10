import {
  BoxGeometry,
  CylinderGeometry,
  DynamicDrawUsage,
  InstancedMesh,
  MeshStandardMaterial,
  SphereGeometry,
  type BufferGeometry,
  type Scene,
} from 'three';
import { LIMIT, PARTS, type Kind } from '../shared/machine.ts';
import { compoundGeometry } from './gpu-compound-geometry.ts';
import { cageGeometry } from './gpu-hamster.ts';
import { detailGeometry } from './gpu-part-detail.ts';
import { surfaceFinish } from './gpu-surface-finish.ts';
import { qualityProfile, type RenderTier } from './scene-quality.ts';

export const CAPACITY = LIMIT + 16;
export type Batch = { mesh: InstancedMesh; detail?: InstancedMesh; count: number; depth: number };

function meshBatch(scene: Scene, geometry: BufferGeometry, material: MeshStandardMaterial) {
  const mesh = new InstancedMesh(geometry, material, CAPACITY);
  mesh.instanceMatrix.setUsage(DynamicDrawUsage);
  mesh.frustumCulled = false;
  mesh.count = 0;
  scene.add(mesh);
  return mesh;
}

export function createBatch(scene: Scene, kind: Kind, metal: MeshStandardMaterial, tier: RenderTier = 'high'): Batch {
  const part = PARTS[kind];
  const profile = qualityProfile(tier);
  const depth = part.sphere ? part.w : 15;
  let geometry: BufferGeometry;
  if (kind === 'hamster' || kind === 'switchedHamster') geometry = cageGeometry();
  else if (part.sphere) geometry = new SphereGeometry(part.w / 2, profile.sphereWidth, profile.sphereHeight);
  else if (part.round)
    geometry = new CylinderGeometry(part.w / 2, part.w / 2, depth, profile.radial).rotateX(Math.PI / 2);
  else geometry = part.fixtures ? compoundGeometry(part.fixtures, depth) : new BoxGeometry(part.w, part.h, depth);
  const material = new MeshStandardMaterial({
    color: '#ffffff',
    ...surfaceFinish(kind),
  });
  const mesh = meshBatch(scene, geometry, material);
  const geometryDetail = detailGeometry(kind);
  const detail = geometryDetail ? meshBatch(scene, geometryDetail, metal) : undefined;
  return { mesh, detail, count: 0, depth };
}
