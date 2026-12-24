import { Mesh, MeshStandardMaterial, type Scene } from 'three';
import { drawnMesh, type DrawnPath } from '../shared/machine-drawn-path.ts';
import { quatFromAngle } from '../shared/machine-space.ts';
import { PARTS, type Part } from '../shared/machine.ts';
import { FINISHES } from './gpu-materials.ts';
import { strokeGeometry } from './gpu-stroke-geometry.ts';

/** Drawn chutes. Each has its own shape, so each is its own mesh, rebuilt only when its path changes. */
export class DrawnParts {
  private readonly nodes = new Map<string, { mesh: Mesh; path: DrawnPath; seen: boolean }>();
  private readonly material = new MeshStandardMaterial({ color: PARTS.drawnChute.color, ...FINISHES.wood });

  constructor(
    private readonly scene: Scene,
    private readonly shadows: boolean,
  ) {}

  add(part: Part) {
    const shape = part.path && drawnMesh(part.path);
    if (!shape) return;
    let node = this.nodes.get(part.id);
    if (node?.path !== part.path) {
      if (node) this.drop(part.id);
      const mesh = new Mesh(strokeGeometry(shape), this.material);
      mesh.castShadow = this.shadows;
      this.scene.add(mesh);
      this.nodes.set(part.id, (node = { mesh, path: part.path!, seen: true }));
    }
    node!.seen = true;
    // The board's up is +y on screen, so a pose reflects across the ground plane.
    const [x, y, z, w] = part.q ?? quatFromAngle(part.a);
    node!.mesh.position.set(part.x, -part.y, part.z ?? 0);
    node!.mesh.quaternion.set(-x, y, -z, w);
  }

  /** Drops the parts this frame did not draw. */
  flush() {
    for (const [id, node] of this.nodes) {
      if (!node.seen) this.drop(id);
      node.seen = false;
    }
  }

  private drop(id: string) {
    const { mesh } = this.nodes.get(id)!;
    mesh.removeFromParent();
    mesh.geometry.dispose();
    this.nodes.delete(id);
  }

  get size() {
    return this.nodes.size;
  }

  dispose() {
    for (const id of this.nodes.keys()) this.drop(id);
    this.material.dispose();
  }
}
