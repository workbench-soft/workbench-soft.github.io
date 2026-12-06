// Generated from src/paint/engine/project-raster-cache.ts. Do not edit directly.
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
export function projectRasterAdmission(operation) {
  let validate = operations.get(operation);
  if (!validate) {
    validate = createProjectRasterAdmission();
    operations.set(operation, validate);
  }
  return validate;
}
