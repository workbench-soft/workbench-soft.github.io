// Generated from src/paint/engine/image-import-archive.ts. Do not edit directly.
export async function prepareImportArchive(file, image) {
  if (!/^image\/(png|jpeg|webp)$/.test(file.type)) return;
  try {
    const path = '/paint/modules/project-icc-png.js';
    const module = await import(path);
    return await module.prepareImportedProjectPng(file, image);
  } catch {
    return undefined;
  }
}
