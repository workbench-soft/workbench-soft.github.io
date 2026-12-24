import { Mesh, Quaternion, type MeshBasicMaterial, type Scene } from 'three';
import type { DrawnMesh } from '../../shared/machine-drawn-path.ts';
import { strokeGeometry } from '../gpu-stroke-geometry.ts';
import type { Solid } from './solid.ts';
import { quatToRender, toRender } from './types.ts';

/** The placement ghost of a drawn chute, in its real shape. */
export class ChuteGhost {
  private node?: Mesh;
  private shape?: DrawnMesh;

  constructor(
    private readonly scene: Scene,
    private readonly material: MeshBasicMaterial,
  ) {}

  show(ghost: { solid: Solid; refused: boolean } | null) {
    const mesh = ghost?.solid.mesh;
    if (mesh !== this.shape) this.clear();
    if (!ghost || !mesh) return;
    if (!this.node) {
      this.node = new Mesh(strokeGeometry(mesh), this.material);
      this.shape = mesh;
      this.scene.add(this.node);
    }
    this.material.color.set(ghost.refused ? '#f87171' : '#4ade80');
    this.node.position.set(...toRender(ghost.solid.center));
    this.node.quaternion.copy(new Quaternion(...quatToRender(ghost.solid.q)));
  }

  clear() {
    this.node?.removeFromParent();
    this.node?.geometry.dispose();
    this.node = this.shape = undefined;
  }

  dispose() {
    this.clear();
    this.material.dispose();
  }
}
