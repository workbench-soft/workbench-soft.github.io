import { Color, DirectionalLight, HemisphereLight, OrthographicCamera, Scene, WebGLRenderer } from 'three';
import type { Part } from '../shared/machine.ts';
import { configureCamera, type View } from './gpu-camera.ts';
import { PartBatches } from './gpu-batches.ts';
import { pixelRatioForTier, qualityTier, type DeviceCapacity, type RenderQuality, type RenderTier } from './scene-quality.ts';
import { createQualityGrid } from './gpu-grid.ts';
import type { GridHelper } from 'three';

export class WorkshopScene {
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new OrthographicCamera(-1, 1, 1, -1, 1, 30000);
  private batches: PartBatches;
  private readonly capacity: DeviceCapacity;
  private tier: RenderTier;
  private mode: RenderQuality;
  private grid: GridHelper;
  private width = 0;
  private height = 0;
  private ratio = 0;
  readonly canvas: HTMLCanvasElement;

  constructor(parent: HTMLElement, onLoss: () => void, mode: RenderQuality = 'auto') {
    this.capacity = {
      cores: navigator.hardwareConcurrency,
      memory: (navigator as Navigator & { deviceMemory?: number }).deviceMemory,
    };
    this.mode = mode;
    this.tier = qualityTier(mode, this.capacity);
    this.batches = new PartBatches(this.scene, this.tier);
    this.grid = createQualityGrid(this.tier);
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

    this.scene.add(this.grid);
  }

  setVisible(visible: boolean) {
    this.canvas.hidden = !visible;
    this.canvas.style.display = visible ? 'block' : 'none';
  }

  setQuality(mode: RenderQuality) {
    if (this.mode === mode) return;
    this.mode = mode;
    const nextTier = qualityTier(mode, this.capacity);
    if (this.tier !== nextTier) {
      this.batches.dispose();
      this.grid.removeFromParent();
      this.grid.dispose();
      this.tier = nextTier;
      this.grid = createQualityGrid(nextTier);
      this.scene.add(this.grid);
      this.batches = new PartBatches(this.scene, nextTier);
    }
    this.ratio = 0;
  }

  render(parts: Iterable<Part>, view: View) {
    const ratio = pixelRatioForTier(this.tier, view.width, view.height, devicePixelRatio || 1);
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
    this.grid.removeFromParent();
    this.grid.dispose();
    this.renderer.dispose();
    this.canvas.remove();
  }
}
