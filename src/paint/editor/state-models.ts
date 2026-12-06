import type { createModelStore } from '../../../public/paint/modules/model-store.js';
import type { ModelCatalogue, ModelStorage } from '../engine/model-lifecycle-types';
import type { downloadModels } from '../engine/model-download';
import type { removeModel } from '../engine/model-removal';
import type { EditorModelView } from './upscale-types';
import type { createModelInventory } from '../engine/model-inventory-controller.js';
import type { createModelOperations } from '../engine/model-operation.js';

// Initialized in dependency order by the editor entry point.
class ModelsState {
  modelKey!: ReturnType<typeof createModelStore>['modelKey'];
  openModelCache!: ReturnType<typeof createModelStore>['openModelCache'];
  detectModelStorage!: ReturnType<typeof createModelStore>['detectModelStorage'];
  getModelBytes!: ReturnType<typeof createModelStore>['getModelBytes'];
  getRuntimeFiles!: ReturnType<typeof createModelStore>['getRuntimeFiles'];
  localModelStorage!: ModelStorage | null;
  modelDownload!: AbortController | null;
  modelView!: EditorModelView;
  modelCatalogue!: ModelCatalogue;
  modelInventory!: ReturnType<typeof createModelInventory>;
  modelOperations!: ReturnType<typeof createModelOperations>;
  modelStoragePorts!: Parameters<typeof downloadModels>[3] & Parameters<typeof removeModel>[3];
}

export const models = new ModelsState();
