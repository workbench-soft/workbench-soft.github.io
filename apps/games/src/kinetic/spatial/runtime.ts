import type { OrthographicCamera, PerspectiveCamera, Scene } from 'three';
import { registerSceneResource } from '../gpu-scene-resources.ts';
import type { EditorState } from '../state.ts';
import { SeeThrough } from './see-through.ts';
import { spatialSession } from './session.ts';
import { SpatialStage } from './stage.ts';
import type { MoveHandle } from './move-handles.ts';
import type { SpatialView } from './types.ts';
import { aimCamera, makeCamera, type Frame } from './views.ts';

type Camera = PerspectiveCamera | OrthographicCamera;

/** Three.js objects of the spatial editor, rebuilt when the workshop scene is (after a lost context). */
export class SpatialRuntime {
  private readonly cameras = new Map<SpatialView, Camera>();
  private built?: { scene: Scene; stage: SpatialStage; seeThrough: SeeThrough; unregister: () => void };
  /** Where the height knob was drawn this frame, for the pointer handler. */
  knob: { x: number; y: number } | null = null;
  moveHandles: MoveHandle[] = [];

  camera(view: SpatialView): Camera {
    let camera = this.cameras.get(view);
    if (!camera) this.cameras.set(view, (camera = makeCamera(view)));
    return camera;
  }

  /** The camera of the current view, aimed for this frame. */
  aimed(s: EditorState): Camera {
    const session = spatialSession(s);
    const frame: Frame = {
      view: session.view,
      width: s.width,
      height: s.height,
      scale: session.scale,
      target: session.target,
      yaw: session.yaw,
      pitch: session.pitch,
    };
    const camera = this.camera(session.view);
    aimCamera(camera, frame);
    return camera;
  }

  parts(scene: Scene) {
    if (this.built?.scene !== scene) {
      this.release();
      const stage = new SpatialStage(scene);
      const seeThrough = new SeeThrough(scene, stage.box);
      this.built = { scene, stage, seeThrough, unregister: registerSceneResource(scene, () => this.release()) };
    }
    return this.built;
  }

  private release() {
    const built = this.built;
    if (!built) return;
    this.built = undefined;
    this.knob = null;
    this.moveHandles = [];
    built.unregister();
    built.seeThrough.dispose();
    built.stage.dispose();
  }

  hide() {
    this.built?.stage.hide();
    this.built?.seeThrough.draw([]);
    this.knob = null;
    this.moveHandles = [];
  }
}
