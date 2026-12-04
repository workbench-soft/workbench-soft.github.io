import { sharingModules } from './paint-engine-sharing-modules.mjs';
import { documentModules } from './paint-engine-document-modules.mjs';
import { rasterModules } from './paint-engine-raster-modules.mjs';
import { inputModules } from './paint-engine-input-modules.mjs';
import { modelsModules } from './paint-engine-models-modules.mjs';

export const paintEngineModules = [
  ...sharingModules,
  ...documentModules,
  ...rasterModules,
  ...inputModules,
  ...modelsModules,
];
