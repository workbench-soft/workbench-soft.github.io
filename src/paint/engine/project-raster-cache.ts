import { validateProjectRaster } from './project-raster-admission.js';

type Admission = (png: string | Blob, width: number, height: number) => Promise<void>;
type Entry = { width: number; height: number; pending: Promise<void> };
const operations = new WeakMap<object, Admission>();

// Immutable bytes are shared across current, original and history snapshots.
// Scope this cache to the load's pixel map so completed loads retain no extra artwork.
export function createProjectRasterAdmission(validate: Admission = validateProjectRaster): Admission {
  const images = new Map<string | Blob, Entry>();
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

export function projectRasterAdmission(operation: object): Admission {
  let validate = operations.get(operation);
  if (!validate) {
    validate = createProjectRasterAdmission();
    operations.set(operation, validate);
  }
  return validate;
}
