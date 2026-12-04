import { models } from './state-models.js';
import { upscale } from './state-upscale.js';
import { closeUpscale, compareUpscale, deleteUpscaleRuntime, saveUpscale, upscaleOptions } from './upscale-dialog.js';
import { prepareModels, requestModelPersistence } from './model-manager.js';
import { useUpscale } from './upscale-apply.js';
import { startUpscale } from './upscale-start.js';
import { requiredElement } from './dom.js';
import { upscaleModels } from '../../../public/paint/modules/model-config.js';
import { bindNativeUpscaleActions } from '../../../public/paint/modules/upscale-actions.js';

export function initializeUpscaleActions() {
  upscale.upscaleActions = {
    setOption: (key, value) => {
      if (upscale.upscaleSettings.setField(key, value)) upscaleOptions();
    },
    downloadAll: () => prepareModels(Object.keys(upscaleModels)),
    cancelDownload: () => models.modelDownload?.abort(),
    persist: requestModelPersistence,
    deleteRuntime: deleteUpscaleRuntime,
    close: closeUpscale,
    compare: compareUpscale,
    save: saveUpscale,
    use: useUpscale,
    start: startUpscale,
  };
  upscale.releaseNativeUpscaleActions = upscale.nativeUpscaleDialog
    ? bindNativeUpscaleActions(requiredElement('upscaleForm', HTMLFormElement), upscale.upscaleActions)
    : () => {};
}
