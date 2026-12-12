import { InstancedMesh, MeshStandardMaterial, Object3D, DynamicDrawUsage, type Scene } from 'three';
import { LIMIT, type Part } from '../shared/machine.ts';
import { hamsterGeometry } from './gpu-hamster.ts';
import { flushInstances, writeInstanceMatrix } from './gpu-instance-upload.ts';
import { hamsterStride } from './gpu-motion.ts';

/** The upright animal: body, face features and two feet pairs that run in opposite phase. */
export class Hamsters {
  private readonly meshes: InstancedMesh[];
  private readonly fur = new MeshStandardMaterial({ color: '#dca36a', roughness: 0.86 });
  private readonly face = new MeshStandardMaterial({ color: '#31231f', roughness: 0.6 });
  private readonly transform = new Object3D();
  private count = 0;

  constructor(scene: Scene) {
    const { body, features, frontFeet, backFeet } = hamsterGeometry();
    this.meshes = [
      new InstancedMesh(body, this.fur, LIMIT),
      new InstancedMesh(features, this.face, LIMIT),
      new InstancedMesh(frontFeet, this.fur, LIMIT),
      new InstancedMesh(backFeet, this.fur, LIMIT),
    ];
    for (const mesh of this.meshes) {
      mesh.count = 0;
      mesh.visible = false;
      mesh.instanceMatrix.setUsage(DynamicDrawUsage);
      scene.add(mesh);
    }
  }
  get nodes() {
    return this.meshes.length;
  }
  reset() {
    this.count = 0;
  }
  add(part: Part) {
    if (this.count >= LIMIT) return;
    // Gravity keeps the animal upright while the wheel turns beneath its feet.
    const y = -part.y + Math.sin(part.a * 8) * 1.4;
    const { swing, lift } = hamsterStride(part.a);
    const offsets: [number, number][] = [
      [0, 0],
      [0, 0],
      [swing, lift],
      [-swing, 1.5 - lift],
    ];
    this.meshes.forEach((mesh, i) => {
      this.transform.position.set(part.x + offsets[i]![0], y + offsets[i]![1], 2);
      this.transform.updateMatrix();
      writeInstanceMatrix(mesh, this.count, this.transform.matrix);
    });
    this.count++;
  }
  flush() {
    for (const mesh of this.meshes) {
      flushInstances(mesh, this.count);
    }
  }
  dispose() {
    for (const mesh of this.meshes) {
      mesh.removeFromParent();
      mesh.geometry.dispose();
      mesh.dispose();
    }
    this.fur.dispose();
    this.face.dispose();
  }
}
