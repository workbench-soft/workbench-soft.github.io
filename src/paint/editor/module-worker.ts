export const moduleWorkers = ['inpaint-worker', 'smart-selection-worker', 'upscale-worker'] as const;

export function createModuleWorker(name: (typeof moduleWorkers)[number]) {
  return new Worker(new URL('./' + name + '.js', location.href), { type: 'module' });
}
