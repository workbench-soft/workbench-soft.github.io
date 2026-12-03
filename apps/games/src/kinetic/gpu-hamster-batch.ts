import { InstancedMesh, MeshStandardMaterial, Object3D, DynamicDrawUsage, type Scene } from 'three';
import { LIMIT, type Part } from '../shared/machine.ts';
import { hamsterGeometry } from './gpu-hamster.ts';

export class Hamsters {
  private readonly meshes: InstancedMesh[];
  private readonly transform = new Object3D();
  private count = 0;

  constructor(scene: Scene) {
    const { body, features } = hamsterGeometry();
    this.meshes = [
      new InstancedMesh(body, new MeshStandardMaterial({ color: '#dca36a', roughness: 0.86 }), LIMIT),
      new InstancedMesh(features, new MeshStandardMaterial({ color: '#31231f', roughness: 0.6 }), LIMIT),
    ];
    for (const mesh of this.meshes) {
      mesh.count = 0;
      mesh.frustumCulled = false;
      mesh.instanceMatrix.setUsage(DynamicDrawUsage);
      scene.add(mesh);
    }
  }
  reset() {
    this.count = 0;
  }
  add(part: Part) {
    if (this.count >= LIMIT) return;
    // Gravity keeps the animal upright while the wheel turns beneath its feet.
    this.transform.position.set(part.x, -part.y + Math.sin(part.a * 8) * 1.4, 2);
    this.transform.updateMatrix();
    for (const mesh of this.meshes) mesh.setMatrixAt(this.count, this.transform.matrix);
    this.count++;
  }
  flush() {
    for (const mesh of this.meshes) {
      mesh.count = this.count;
      if (this.count) mesh.instanceMatrix.needsUpdate = true;
    }
  }
  dispose() {
    for (const mesh of this.meshes) {
      mesh.removeFromParent();
      mesh.geometry.dispose();
      (mesh.material as MeshStandardMaterial).dispose();
      mesh.dispose();
    }
  }
}
