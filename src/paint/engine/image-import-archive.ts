export async function prepareImportArchive(file: Blob, image: HTMLImageElement) {
  if (!/^image\/(png|jpeg|webp)$/.test(file.type)) return;
  try {
    const path = '/paint/modules/project-icc-png.js';
    const module: typeof import('./project-icc-png.js') = await import(path);
    return await module.prepareImportedProjectPng(file, image);
  } catch {
    // Keep the decoded working pixels if the optional source archive cannot be created.
    return undefined;
  }
}
