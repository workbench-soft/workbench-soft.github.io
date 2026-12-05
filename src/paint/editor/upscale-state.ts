import { models } from './state-models.js';
import { upscale } from './state-upscale.js';
import { $, optionalElement } from './dom.js';
import type { UpscaleFeedbackState, UpscaleSettingsState } from '../ui/upscale-dialog-types';
import { createUpscaleDialogPort } from '../../../public/paint/modules/upscale-dialog-port.js';
import { createUpscaleFeedback, renderNativeUpscaleFeedback } from '../../../public/paint/modules/upscale-feedback.js';
import { createModelStore } from '../../../public/paint/modules/model-store.js';
import { createUpscaleSettings, renderNativeUpscaleSettings } from '../../../public/paint/modules/upscale-settings.js';

export function initializeUpscaleState() {
  upscale.nativeUpscaleDialog = optionalElement('upscaleDialog', HTMLDialogElement);
  upscale.nativeUpscaleEvents = new AbortController();
  upscale.upscaleDialog = createUpscaleDialogPort(upscale.nativeUpscaleDialog);
  upscale.upscaleFeedback = createUpscaleFeedback((state: UpscaleFeedbackState) => {
    if (upscale.nativeUpscaleDialog && !upscale.upscaleDialog.isReactOwned()) renderNativeUpscaleFeedback($, state);
  });
  ({
    modelKey: models.modelKey,
    openModelCache: models.openModelCache,
    detectModelStorage: models.detectModelStorage,
    getModelBytes: models.getModelBytes,
    getRuntimeFiles: models.getRuntimeFiles,
  } = createModelStore());
  models.localModelStorage = null;
  upscale.upscaleSettings = createUpscaleSettings((state: UpscaleSettingsState) => {
    if (upscale.nativeUpscaleDialog && !upscale.upscaleDialog.isReactOwned()) renderNativeUpscaleSettings($, state);
  });
}
