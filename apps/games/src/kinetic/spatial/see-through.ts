import { Mesh, type MeshBasicMaterial, type Scene } from 'three';
import type { Solid } from './solid.ts';
import { box, place, translucent } from './stage.ts';

export type SeeThroughBody = { solid: Solid; opacity: number; refused: boolean };

/** See-through copies of the bodies the instanced batches skipped this frame. */
export class SeeThrough {
  private readonly meshes: Mesh[] = [];

  constructor(private readonly scene: Scene) {}

  draw(bodies: readonly SeeThroughBody[]) {
    while (this.meshes.length < bodies.length) {
      const mesh = new Mesh(box, translucent('#9fb7c9', 0.25));
      this.meshes.push(mesh);
      this.scene.add(mesh);
    }
    this.meshes.forEach((mesh, i) => {
      const body = bodies[i];
      mesh.visible = !!body;
      if (!body) return;
      place(mesh, body.solid, 0);
      const material = mesh.material as MeshBasicMaterial;
      material.opacity = body.opacity;
      material.color.set(body.refused ? '#f87171' : '#9fb7c9');
    });
  }
}
