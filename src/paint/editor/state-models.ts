import type { createModelStore } from '../../../public/paint/modules/model-store.js';
import type { ModelCatalogue, ModelStorage } from '../engine/model-lifecycle-types';
import type { downloadModels } from '../engine/model-download';
import type { removeModel } from '../engine/model-removal';
import type { EditorModelView } from './upscale-types';
import type { createModelInventory } from '../engine/model-inventory-controller.js';
import type { createModelOperations } from '../engine/model-operation.js';

// Initialized in dependency order by the editor entry point.
class ModelsState {
  declare modelKey: ReturnType<typeof createModelStore>['modelKey'];
  declare openModelCache: ReturnType<typeof createModelStore>['openModelCache'];
  declare detectModelStorage: ReturnType<typeof createModelStore>['detectModelStorage'];
  declare getModelBytes: ReturnType<typeof createModelStore>['getModelBytes'];
  declare getRuntimeFiles: ReturnType<typeof createModelStore>['getRuntimeFiles'];
  declare localModelStorage: ModelStorage | null;
  declare modelDownload: AbortController | null;
  declare modelView: EditorModelView;
  declare modelCatalogue: ModelCatalogue;
  declare modelInventory: ReturnType<typeof createModelInventory>;
  declare modelOperations: ReturnType<typeof createModelOperations>;
  declare modelStoragePorts: Parameters<typeof downloadModels>[3] & Parameters<typeof removeModel>[3];
}

export const models = new ModelsState();
