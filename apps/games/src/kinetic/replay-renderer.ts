import { replayViewCopy } from './replay-view-copy.ts';
import type { ReplayDocument } from '../shared/machine-replay-document.ts';
import type { ReplayIndex } from '../shared/machine-replay-index.ts';
import { sampleReplayParts } from './replay-render-state.ts';
import { shape } from './shape.ts';
import { paintConnections } from './wire-overlay.ts';
import { paintGoals } from './goal-overlay.ts';
import { fitCamera, manualZoomScale, sceneBounds } from './viewport-fit.ts';
import { getLevel } from '../shared/machine-levels.ts';

export class ReplayRenderer {
  readonly parts;
  private readonly g: CanvasRenderingContext2D;
  private readonly current;
  private readonly signals = new Set<string>();
  private readonly selectedIds = new Set<string>();
  private camera = { scale: 1, ox: 0, oy: 0 };
  private width = 1;
  private height = 1;
  private initialized = false;
  tick = 0;
  selected = '';
  constructor(
    private readonly canvas: HTMLCanvasElement,
    readonly document: ReplayDocument,
    readonly index: ReplayIndex,
  ) {
    const context = canvas.getContext('2d');
    if (!context) throw Error(replayViewCopy().noCanvas);
    this.g = context;
    this.parts = document.blueprint.design.parts.map((part) => ({ ...part }));
    this.current = new Map(this.parts.map((part) => [part.id, part]));
  }
  resize(width: number, height: number) {
    const ratio = Math.min(2, devicePixelRatio || 1);
    this.canvas.width = Math.max(1, Math.round(width * ratio));
    this.canvas.height = Math.max(1, Math.round(height * ratio));
    this.camera.ox += (width - this.width) / 2;
    this.camera.oy += (height - this.height) / 2;
    this.width = width;
    this.height = height;
    if (!this.initialized) {
      this.initialized = true;
      this.fit();
    } else this.draw(this.tick);
  }
  fit() {
    this.camera = fitCamera(
      sceneBounds(this.parts, getLevel(this.document.blueprint.level)?.goals),
      this.width,
      this.height,
      1.5,
    );
    this.draw(this.tick);
  }
  zoom(factor: number) {
    const old = this.camera.scale,
      scale = manualZoomScale(old, factor);
    this.camera = {
      scale,
      ox: this.width / 2 - ((this.width / 2 - this.camera.ox) * scale) / old,
      oy: this.height / 2 - ((this.height / 2 - this.camera.oy) * scale) / old,
    };
    this.draw(this.tick);
  }
  pan(x: number, y: number) {
    this.camera.ox += x;
    this.camera.oy += y;
    this.draw(this.tick);
  }
  draw(position: number) {
    const g = this.g!;
    this.tick = sampleReplayParts(this.index, position, this.parts, this.signals);
    g.setTransform(this.canvas.width / this.width, 0, 0, this.canvas.height / this.height, 0, 0);
    g.fillStyle = '#111923';
    g.fillRect(0, 0, this.width, this.height);
    g.save();
    g.translate(this.camera.ox, this.camera.oy);
    g.scale(this.camera.scale, this.camera.scale);
    const context = {
      g,
      ...this.camera,
      orbit: false,
      yaw: 0,
      pitch: 0,
      selected: this.selected,
      selectedIds: this.selectedIds,
      firstLink: '',
      current: this.current,
      signals: this.signals,
      design: this.document.blueprint.design,
      phase: 'paused' as const,
    };
    const won = this.index.won && this.tick === this.document.checkpoint.tick;
    paintGoals({ g, level: this.document.blueprint.level, won, goalProgress: [] });
    paintConnections(context);
    for (const part of this.parts) shape(context, part);
    g.restore();
  }
}
