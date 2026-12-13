import { Mesh, type BoxGeometry, type MeshBasicMaterial, type Scene } from 'three';
import type { Solid } from './solid.ts';
import { place, translucent } from './stage.ts';

export type SeeThroughBody = { solid: Solid; opacity: number; refused: boolean };

/** See-through copies of the bodies the instanced batches skipped this frame. */
export class SeeThrough {
  private readonly meshes: Mesh<BoxGeometry, MeshBasicMaterial>[] = [];

  constructor(
    private readonly scene: Scene,
    private readonly box: BoxGeometry,
  ) {}

  dispose() {
    for (const mesh of this.meshes) {
      mesh.removeFromParent();
      mesh.material.dispose();
    }
    this.meshes.length = 0;
  }

  draw(bodies: readonly SeeThroughBody[]) {
    while (this.meshes.length < bodies.length) {
      const mesh = new Mesh(this.box, translucent('#9fb7c9', 0.25));
      this.meshes.push(mesh);
      this.scene.add(mesh);
    }
    this.meshes.forEach((mesh, i) => {
      const body = bodies[i];
      mesh.visible = !!body;
      if (!body) return;
      place(mesh, body.solid, 0);
      const material = mesh.material;
      material.opacity = body.opacity;
      material.color.set(body.refused ? '#f87171' : '#9fb7c9');
    });
  }
}
