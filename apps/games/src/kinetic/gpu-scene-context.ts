import type { Scene, WebGLRenderer } from 'three';
import { disposeSceneResources } from './gpu-scene-resources.ts';

/** Owns the loss listener and distinguishes deliberate disposal from unexpected GPU failure. */
export class SceneContext {
  private disposed = false;
  private readonly lost: (event: Event) => void;

  constructor(
    private readonly renderer: WebGLRenderer,
    onLoss: () => void,
    private readonly scene: Scene,
  ) {
    this.lost = (event) => {
      event.preventDefault();
      if (!this.disposed) onLoss();
    };
    renderer.domElement.addEventListener('webglcontextlost', this.lost);
  }

  dispose(release: () => void) {
    if (this.disposed) return;
    this.disposed = true;
    this.renderer.domElement.removeEventListener('webglcontextlost', this.lost);
    try {
      disposeSceneResources(this.scene);
      release();
    } finally {
      this.renderer.dispose();
      this.renderer.forceContextLoss();
      this.renderer.domElement.remove();
    }
  }
}
