import type { UpscaleActions } from '../ui/upscale-dialog-types';
import type { EditorUpscaleDialog, EditorUpscaleFeedback, EditorUpscaleSettings } from './upscale-types';
import type { createSeedAvailability } from '../engine/seedvr2-availability.js';
import type { createUpscaleResultView } from '../engine/upscale-result-state';
import type { createUpscaleResultExport } from '../engine/upscale-result-export.js';
import type { createUpscaleJobs } from '../engine/upscale-job.js';

// Initialized in dependency order by the editor entry point.
class UpscaleState {
  declare nativeUpscaleDialog: HTMLDialogElement | null;
  declare nativeUpscaleEvents: AbortController;
  declare upscaleDialog: EditorUpscaleDialog;
  declare upscaleFeedback: EditorUpscaleFeedback;
  declare upscaleSettings: EditorUpscaleSettings;
  declare seedAvailability: ReturnType<typeof createSeedAvailability>;
  declare upscaleResultView: ReturnType<typeof createUpscaleResultView<HTMLCanvasElement>>;
  declare upscaleResultExport: ReturnType<typeof createUpscaleResultExport>;
  declare upscaleJobs: ReturnType<typeof createUpscaleJobs>;
  declare upscaleActions: UpscaleActions;
  declare releaseNativeUpscaleActions: () => void;
}

export const upscale = new UpscaleState();
