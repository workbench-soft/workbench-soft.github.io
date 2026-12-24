import {
  BoxGeometry,
  BufferGeometry,
  CircleGeometry,
  EdgesGeometry,
  GridHelper,
  Line,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  Quaternion,
  Vector3,
  type Object3D,
  type Raycaster,
  type Scene,
} from 'three';
import { ChuteGhost } from './chute-ghost.ts';
import { dropLine } from './depth-cues.ts';
import { turnRings } from './turn-rings.ts';
import type { Solid } from './solid.ts';
import { quatToRender, toRender, type Axis } from './types.ts';

/** Rings round a long chute or board stay this small, so they don't cover the scene. */
const MAX_RING = 170;
export const translucent = (color: string, opacity: number) =>
  new MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false });

/** Three.js objects the spatial editor adds to the workshop scene: floor, ghost, cues, gizmo. */
export class SpatialStage {
  readonly box = new BoxGeometry(1, 1, 1);
  private readonly floor = new GridHelper(16384, 256, '#4d7a99', '#2b4558');
  private readonly ghost = new Mesh(this.box, translucent('#4ade80', 0.45));
  private readonly refusal = new LineSegments(new EdgesGeometry(this.box), new LineBasicMaterial({ color: '#f87171' }));
  private readonly shadow = new Mesh(new CircleGeometry(1, 32).rotateX(-Math.PI / 2), translucent('#000000', 0.28));
  private readonly line = new Line(new BufferGeometry(), new LineBasicMaterial({ color: '#f5d76e' }));
  readonly rings = turnRings();
  private readonly chute: ChuteGhost;

  constructor(scene: Scene) {
    this.chute = new ChuteGhost(scene, translucent('#4ade80', 0.55));
    scene.add(this.floor, this.ghost, this.refusal, this.shadow, this.line, ...this.rings);
  }

  dispose() {
    this.floor.removeFromParent();
    this.floor.dispose();
    this.chute.dispose();
    for (const node of [this.ghost, this.refusal, this.shadow, this.line, ...this.rings]) {
      node.removeFromParent();
      node.geometry.dispose();
      node.material.dispose();
    }
  }

  hide() {
    this.chute.show(null);
    for (const node of [this.floor, this.ghost, this.refusal, this.shadow, this.line, ...this.rings])
      node.visible = false;
  }

  /** The cue target is the ghost while placing, else the selected part; `gizmo` shows the rings. */
  update(floorY: number, focus: Solid | null, ghost: { solid: Solid; refused: boolean } | null, gizmo: boolean) {
    this.floor.visible = true;
    this.floor.position.set(0, -floorY, 0);
    this.chute.show(ghost);
    const boxed = !!ghost && !ghost.solid.mesh;
    this.ghost.visible = boxed && !ghost.refused;
    this.refusal.visible = boxed && ghost.refused;
    if (ghost) place(ghost.refused ? this.refusal : this.ghost, ghost.solid, 0);
    const target = ghost?.solid ?? focus;
    const cue = target ? dropLine(target, floorY) : null;
    this.shadow.visible = this.line.visible = !!cue && cue.lift > 0;
    if (cue) {
      this.shadow.position.set(...toRender(cue.shadow.center)).y += 0.5;
      this.shadow.scale.setScalar(cue.shadow.radius);
      this.line.geometry.setFromPoints([new Vector3(...toRender(cue.from)), new Vector3(...toRender(cue.to))]);
    }
    const radius = focus ? Math.min(MAX_RING, Math.max(...focus.half) * 1.4 + 8) : 0;
    for (const ring of this.rings) {
      ring.visible = gizmo && !!focus;
      if (!focus) continue;
      ring.position.set(...toRender(focus.center));
      ring.scale.setScalar(radius);
    }
  }

  ringAt(caster: Raycaster): Axis | null {
    const hit = caster.intersectObjects(this.rings.filter((ring) => ring.visible))[0];
    return hit ? (hit.object.userData.axis as Axis) : null;
  }
}

export function place(mesh: Object3D, solid: Solid, grow: number) {
  mesh.position.set(...toRender(solid.center));
  mesh.quaternion.copy(new Quaternion(...quatToRender(solid.q)));
  mesh.scale.set(solid.half[0] * 2 + grow, solid.half[1] * 2 + grow, solid.half[2] * 2 + grow);
}
