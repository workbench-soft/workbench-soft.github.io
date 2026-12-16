import { withNativeUpscaleView } from './upscale-native-view.js';
import type { UpscaleModelRow, UpscaleModelState } from '../ui/upscale-dialog-types';
import { models } from './state-models.js';
import { upscale } from './state-upscale.js';
import { $ } from './dom.js';
import { upscaleOptions } from './upscale-dialog.js';
import { createUpscaleModelView, modelDownloadFeedback } from '../../../public/paint/modules/upscale-model-view.js';
import { upscaleModels, modelLabels, runtimeFiles, modelHeaders } from '../../../public/paint/modules/model-config.js';
import { createModelInventory } from '../engine/model-inventory-controller.js';
import { createModelOperations } from '../engine/model-operation.js';
import { persistModels } from '../engine/model-persistence.js';
import { downloadModelsOnDemand } from './model-download-action.js';
import { removeModelOnDemand } from './model-removal-action.js';

export function modelAction(row: UpscaleModelRow) {
  if (models.modelDownload || upscale.upscaleJobs.busy()) return;
  return row.downloaded ? removeCachedModel(row.id) : prepareModels([row.id]);
}

export function refreshModelManager() {
  return models.modelInventory.refresh();
}

export function requestModelPersistence() {
  return persistModels(models.modelOperations, models.modelStoragePorts.persist);
}

export function prepareModels(ids: readonly string[]) {
  return downloadModelsOnDemand(ids, models.modelCatalogue, models.modelOperations, models.modelStoragePorts);
}

export function removeCachedModel(id: string) {
  return removeModelOnDemand(id, models.modelCatalogue, models.modelOperations, models.modelStoragePorts);
}

export function initializeModelManager() {
  let rendered: UpscaleModelState | undefined;
  models.modelView = createUpscaleModelView((state) => {
    withNativeUpscaleView(({ renderNativeUpscaleModels }) => {
      if (models.modelView.getSnapshot() !== state) return;
      renderNativeUpscaleModels($, state, modelAction, rendered);
      rendered = state;
    });
  });
  models.modelCatalogue = {
    models: upscaleModels,
    labels: modelLabels,
    runtimeFiles,
    modelKey: models.modelKey,
    runtimeKey: (file) => location.origin + '/paint/runtime-cache/1.22.0/' + file,
  };
  models.modelInventory = createModelInventory(models.modelCatalogue, {
    async detect(signal) {
      const storage = await models.detectModelStorage(signal);
      return storage ? { ...storage, directory: storage.directory ?? 'local model cache' } : null;
    },
    cache: models.openModelCache,
    persisted: () => navigator.storage?.persisted?.() ?? Promise.resolve(false),
    busy: () => Boolean(models.modelDownload || upscale.upscaleJobs.busy()),
    canPersist: () => Boolean(navigator.storage?.persist),
    storage: (value) => {
      models.localModelStorage = value;
    },
    update: (patch) => models.modelView.update(patch),
  });
  models.modelOperations = createModelOperations({
    current: () => models.modelDownload,
    set: (controller) => {
      models.modelDownload = controller;
    },
    upscaling: () => upscale.upscaleJobs.busy(),
    busy: (busy) => upscale.upscaleSettings.update({ busy }),
    update: (patch) => models.modelView.update(patch),
    options: upscaleOptions,
    refresh: refreshModelManager,
  });
  models.modelStoragePorts = {
    refresh: refreshModelManager,
    storage: () => models.localModelStorage,
    cache: models.openModelCache,
    model: models.getModelBytes,
    runtime: models.getRuntimeFiles,
    persist: navigator.storage?.persist ? () => navigator.storage.persist() : undefined,
    feedback: modelDownloadFeedback,
    fetch: (url, init) => fetch(url, init),
    headers: modelHeaders,
  };
}
