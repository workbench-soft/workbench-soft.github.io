import {
  BoxGeometry,
  Color,
  CylinderGeometry,
  DynamicDrawUsage,
  InstancedMesh,
  MeshStandardMaterial,
  Object3D,
  SphereGeometry,
  type BufferGeometry,
  type Scene,
} from 'three';
import { LIMIT, PARTS, type Kind, type Part } from '../shared/machine.ts';

import { detailGeometry } from './gpu-part-detail.ts';

const CAPACITY = LIMIT + 16;
type Batch = { mesh: InstancedMesh; detail?: InstancedMesh; count: number; depth: number };

export class PartBatches {
  private readonly batches = new Map<Kind, Batch>();
  private readonly transform = new Object3D();
  private readonly tint = new Color();
  private readonly metal = new MeshStandardMaterial({ color: '#243b50', metalness: 0.3, roughness: 0.4 });
  constructor(private readonly scene: Scene) {
    for (const kind of Object.keys(PARTS) as Kind[]) {
      const part = PARTS[kind];
      const depth = part.sphere ? part.w : 15;
      let geometry: BufferGeometry;
      if (part.sphere) geometry = new SphereGeometry(part.w / 2, 20, 12);
      else if (part.round) geometry = new CylinderGeometry(part.w / 2, part.w / 2, depth, 28).rotateX(Math.PI / 2);
      else geometry = new BoxGeometry(part.w, part.h, depth);
      const material = new MeshStandardMaterial({
        color: '#ffffff',
        metalness: kind === 'crate' ? 0.05 : 0.32,
        roughness: 0.42,
      });
      const mesh = this.batch(geometry, material);
      const geometryDetail = detailGeometry(kind);
      const detail = geometryDetail ? this.batch(geometryDetail, this.metal) : undefined;
      this.batches.set(kind, { mesh, detail, count: 0, depth });
    }
  }

  private batch(geometry: BufferGeometry, material: MeshStandardMaterial) {
    const mesh = new InstancedMesh(geometry, material, CAPACITY);
    mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    // Bounds vary with every frame. The workshop contains at most 240 pieces.
    mesh.frustumCulled = false;
    mesh.count = 0;
    this.scene.add(mesh);
    return mesh;
  }

  update(parts: Iterable<Part>) {
    for (const batch of this.batches.values()) batch.count = 0;
    for (const part of parts) {
      const batch = this.batches.get(part.kind);
      if (!batch || batch.count >= CAPACITY) continue;
      const index = batch.count++;
      this.transform.position.set(part.x, -part.y, PARTS[part.kind].sphere ? 0 : -batch.depth / 2);
      this.transform.rotation.set(0, 0, -part.a);
      this.transform.updateMatrix();
      batch.mesh.setMatrixAt(index, this.transform.matrix);
      this.tint.set(part.id.startsWith('challenge-receiver') ? '#8df0ae' : PARTS[part.kind].color);
      batch.mesh.setColorAt(index, this.tint);
      if (batch.detail) {
        this.transform.position.z = 2;
        this.transform.updateMatrix();
        batch.detail.setMatrixAt(index, this.transform.matrix);
      }
    }
    for (const batch of this.batches.values()) {
      batch.mesh.count = batch.count;
      batch.mesh.instanceMatrix.needsUpdate = true;
      if (batch.mesh.instanceColor) batch.mesh.instanceColor.needsUpdate = true;
      if (batch.detail) {
        batch.detail.count = batch.count;
        batch.detail.instanceMatrix.needsUpdate = true;
      }
    }
  }

  dispose() {
    for (const { mesh, detail } of this.batches.values()) {
      mesh.geometry.dispose();
      (mesh.material as MeshStandardMaterial).dispose();
      mesh.dispose();
      detail?.geometry.dispose();
      detail?.dispose();
    }
    this.metal.dispose();
  }
}
