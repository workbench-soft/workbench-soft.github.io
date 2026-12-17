// Generated from src/paint/engine/project-raster-cache.ts. Do not edit directly.
import { standardRasterPixels } from './raster-limits.js';
import { validateProjectRaster } from './project-raster-admission.js';
const operations = new WeakMap();
export function createProjectRasterAdmission(validate = validateProjectRaster) {
  const images = new Map();
  return (png, width, height) => {
    const previous = images.get(png);
    if (previous?.width === width && previous.height === height) return previous.pending;
    const entry = { width, height, pending: validate(png, width, height) };
    images.set(png, entry);
    void entry.pending.catch(() => {
      if (images.get(png) === entry) images.delete(png);
    });
    return entry.pending;
  };
}
export function projectRasterAdmission(operation, maxPixels = standardRasterPixels) {
  let limits = operations.get(operation);
  if (!limits) operations.set(operation, (limits = new Map()));
  let validate = limits.get(maxPixels);
  if (!validate) {
    validate = createProjectRasterAdmission((png, w, h) => validateProjectRaster(png, w, h, maxPixels));
    limits.set(maxPixels, validate);
  }
  return validate;
}
