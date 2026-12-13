import { OrthographicCamera, PCFShadowMap, Scene, WebGLRenderer, type GridHelper } from 'three';
import type { Part } from '../shared/machine.ts';
import { configureCamera, type View } from './gpu-camera.ts';
import { PartBatches, type SpatialPass } from './gpu-batches.ts';
import { pixelRatioForTier, qualityTier, type DeviceCapacity, type RenderQuality } from './scene-quality.ts';
import type { RenderTier } from './scene-quality.ts';
import { createQualityGrid } from './gpu-grid.ts';
import { SceneContext } from './gpu-scene-context.ts';
import { lightWorkshop } from './gpu-lighting.ts';
import { disposeTerrainMeshes, syncTerrainMeshes } from './gpu-terrain.ts';

export class WorkshopScene {
  private readonly renderer = new WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'low-power' });
  readonly scene = new Scene();
  private readonly camera = new OrthographicCamera(-1, 1, 1, -1, 1, 30000);
  private readonly lights = lightWorkshop(this.scene);
  private readonly capacity: DeviceCapacity;
  private batches!: PartBatches;
  private grid?: GridHelper;
  private tier!: RenderTier;
  private mode: RenderQuality;
  private width = 0;
  private height = 0;
  private ratio = 0;
  /** Simulation time shown so far; it only advances while the run plays, so pause freezes belts. */
  private playedMs = 0;
  private lastFrame?: number;
  readonly canvas = this.renderer.domElement;
  private readonly context: SceneContext;

  constructor(parent: HTMLElement, onLoss: () => void, mode: RenderQuality = 'auto') {
    this.capacity = {
      cores: navigator.hardwareConcurrency,
      memory: (navigator as Navigator & { deviceMemory?: number }).deviceMemory,
    };
    this.mode = mode;
    this.renderer.shadowMap.type = PCFShadowMap;
    this.canvas.className = 'kinetic-3d';
    this.canvas.setAttribute('aria-hidden', 'true');
    this.setVisible(false);
    this.context = new SceneContext(this.renderer, onLoss, this.scene);
    parent.prepend(this.canvas);
    this.applyTier(qualityTier(mode, this.capacity));
  }

  /** Builds tier-dependent nodes, disposing the previous tier's batches and grid first. */
  private applyTier(tier: RenderTier) {
    this.batches?.dispose();
    this.grid?.removeFromParent();
    this.grid?.dispose();
    this.tier = tier;
    this.grid = createQualityGrid(tier);
    this.scene.add(this.grid);
    this.batches = new PartBatches(this.scene, tier);
    this.renderer.shadowMap.enabled = tier === 'high';
  }

  setVisible(visible: boolean) {
    this.canvas.hidden = !visible;
    this.canvas.style.display = visible ? 'block' : 'none';
  }

  setQuality(mode: RenderQuality) {
    if (this.mode === mode) return;
    this.mode = mode;
    const nextTier = qualityTier(mode, this.capacity);
    if (this.tier !== nextTier) this.applyTier(nextTier);
    this.ratio = 0;
  }

  render(parts: Iterable<Part>, view: View, running = false, now = performance.now(), pass?: SpatialPass) {
    if (running && this.lastFrame !== undefined) this.playedMs += Math.min(40, Math.max(0, now - this.lastFrame));
    this.lastFrame = running ? now : undefined;
    const ratio = pixelRatioForTier(this.tier, view.width, view.height, devicePixelRatio || 1);
    if (view.width !== this.width || view.height !== this.height || ratio !== this.ratio) {
      this.width = view.width;
      this.height = view.height;
      this.ratio = ratio;
      this.renderer.setPixelRatio(ratio);
      this.renderer.setSize(this.width, this.height, false);
    }
    if (this.grid) this.grid.visible = !pass;
    this.lights.setShadows(this.tier === 'high', !!pass);
    if (!pass) configureCamera(this.camera, view);
    syncTerrainMeshes(this.scene, view);
    this.batches.update(parts, { scale: view.scale, playedMs: this.playedMs, skip: pass?.skip });
    this.renderer.render(this.scene, pass?.camera ?? this.camera);
  }

  dispose() {
    this.context.dispose(() => {
      this.batches.dispose();
      disposeTerrainMeshes(this.scene);
      this.grid?.removeFromParent();
      this.grid?.dispose();
      this.lights.dispose();
    });
  }
}
