import { Color, DirectionalLight, GridHelper, HemisphereLight, OrthographicCamera, Scene, WebGLRenderer } from 'three';
import type { Part } from '../shared/machine.ts';
import { configureCamera, type View } from './gpu-camera.ts';
import { PartBatches } from './gpu-batches.ts';

export class WorkshopScene {
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new OrthographicCamera(-1, 1, 1, -1, 1, 30000);
  private readonly batches = new PartBatches(this.scene);
  private readonly grid = new GridHelper(16384, 512, '#365267', '#263b4d');
  private width = 0;
  private height = 0;
  private ratio = 0;
  readonly canvas: HTMLCanvasElement;

  constructor(parent: HTMLElement, onLoss: () => void) {
    this.renderer = new WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'low-power' });
    this.canvas = this.renderer.domElement;
    this.canvas.className = 'kinetic-3d';
    this.canvas.setAttribute('aria-hidden', 'true');
    this.setVisible(false);
    this.canvas.addEventListener('webglcontextlost', (event) => {
      event.preventDefault();
      onLoss();
    });
    parent.prepend(this.canvas);
    this.scene.background = new Color('#132433');
    this.scene.add(new HemisphereLight('#e0efff', '#405063', 2.1));
    const key = new DirectionalLight('#fff0d3', 2.4);
    key.position.set(-350, 500, 900);
    this.scene.add(key);
    const rim = new DirectionalLight('#78bbff', 1.6);
    rim.position.set(500, -300, 200);
    this.scene.add(rim);

    this.grid.rotation.x = Math.PI / 2;
    this.grid.position.z = -40;
    this.scene.add(this.grid);
  }

  setVisible(visible: boolean) {
    this.canvas.hidden = !visible;
    this.canvas.style.display = visible ? 'block' : 'none';
  }

  render(parts: Iterable<Part>, view: View) {
    const ratio = Math.min(1.5, devicePixelRatio || 1, Math.sqrt(4_000_000 / (view.width * view.height)));
    if (view.width !== this.width || view.height !== this.height || ratio !== this.ratio) {
      this.width = view.width;
      this.height = view.height;
      this.ratio = ratio;
      this.renderer.setPixelRatio(ratio);
      this.renderer.setSize(this.width, this.height, false);
    }
    configureCamera(this.camera, view);
    this.batches.update(parts);
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.batches.dispose();
    this.grid.dispose();
    this.renderer.dispose();
    this.canvas.remove();
  }
}
