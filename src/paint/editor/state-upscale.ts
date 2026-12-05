import type { UpscaleActions } from '../ui/upscale-dialog-types';
import type { EditorUpscaleDialog, EditorUpscaleFeedback, EditorUpscaleSettings } from './upscale-types';
import type { createSeedAvailability } from '../engine/seedvr2-availability.js';
import type { createUpscaleResultView } from '../engine/upscale-result-state';
import type { createUpscaleResultExport } from '../engine/upscale-result-export.js';
import type { createUpscaleJobs } from '../engine/upscale-job.js';

// Initialized in dependency order by the editor entry point.
class UpscaleState {
  nativeUpscaleDialog!: HTMLDialogElement | null;
  nativeUpscaleEvents!: AbortController;
  upscaleDialog!: EditorUpscaleDialog;
  upscaleFeedback!: EditorUpscaleFeedback;
  upscaleSettings!: EditorUpscaleSettings;
  seedAvailability!: ReturnType<typeof createSeedAvailability>;
  upscaleResultView!: ReturnType<typeof createUpscaleResultView<HTMLCanvasElement>>;
  upscaleResultExport!: ReturnType<typeof createUpscaleResultExport>;
  upscaleJobs!: ReturnType<typeof createUpscaleJobs>;
  upscaleActions!: UpscaleActions;
  releaseNativeUpscaleActions!: () => void;
}

export const upscale = new UpscaleState();
