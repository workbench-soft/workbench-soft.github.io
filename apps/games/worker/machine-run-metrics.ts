import { emitTelemetry } from './kinetic-telemetry.ts';
import { runCorrelation } from './kinetic-room-telemetry.ts';

const WINDOW_MS = 15000;
const SAMPLE_LIMIT = 2048;

export class RunMetrics {
  private started?: number;
  private segment?: { run?: string; started: number; ticks: number; bytes: number };
  private samples: number[] = [];
  private pendingMax = 0;
  private ticks = 0;
  private frames = 0;
  private skipped = 0;
  private bytes = 0;

  start(now = Date.now(), runId?: string) {
    this.started ??= now;
    if (this.segment) return;
    this.segment = { run: runCorrelation(runId), started: now, ticks: 0, bytes: 0 };
    emitTelemetry('run_start', { run: this.segment.run });
  }

  tick(elapsedMs: number) {
    this.ticks++;
    if (this.segment) this.segment.ticks++;
    if (this.samples.length < SAMPLE_LIMIT && Number.isFinite(elapsedMs)) this.samples.push(Math.max(0, elapsedMs));
  }

  debt(pending: number) {
    this.pendingMax = Math.max(this.pendingMax, pending);
  }

  frame(pending: number, bytes: number, now = Date.now()) {
    this.debt(pending);
    if (bytes > 0) {
      this.frames++;
      this.bytes += bytes;
      if (this.segment) this.segment.bytes += bytes;
    } else this.skipped++;
    if (this.started !== undefined && now - this.started >= WINDOW_MS) this.flush('window', now);
  }

  flush(reason: 'window' | 'stop', now = Date.now()) {
    if (this.started === undefined) return;
    if (reason === 'stop') this.endSegment(now);
    const elapsedMs = Math.max(1, now - this.started);
    if (this.ticks || this.frames || this.skipped) {
      const sorted = this.samples.toSorted((a, b) => a - b);
      console.info('KINETIC_RUN_METRICS', {
        schemaVersion: 1,
        reason,
        elapsedMs,
        ticks: this.ticks,
        tickElapsedP95Ms: sorted[Math.ceil(sorted.length * 0.95) - 1] ?? null,
        pendingMax: this.pendingMax,
        frames: this.frames,
        skippedFrames: this.skipped,
        payloadBytes: this.bytes,
        payloadBytesPerSecond: Math.round((this.bytes * 1000) / elapsedMs),
      });
    }
    this.started = reason === 'window' ? now : undefined;
    this.samples = [];
    this.pendingMax = 0;
    this.ticks = 0;
    this.frames = 0;
    this.skipped = 0;
    this.bytes = 0;
  }

  private endSegment(now: number) {
    const segment = this.segment;
    this.segment = undefined;
    if (!segment) return;
    const { run, ticks, bytes } = segment;
    emitTelemetry('run_end', { run, segmentMs: Math.max(0, now - segment.started), ticks, payloadBytes: bytes });
  }
}
