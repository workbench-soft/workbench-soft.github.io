import { createCorrectionLoader } from '../engine/color-correction-loader.js';

type Runtime = typeof import('../engine/liquify-preview-session.js');

export function createLiquifyRuntimeLoader(importer: (url: URL) => Promise<unknown> = (url) => import(url.href)) {
  let attempt = 0;
  return createCorrectionLoader(async () => {
    const retry = attempt++;
    const url = new URL('./modules/liquify-preview-session.js', import.meta.url);
    if (retry) url.searchParams.set('retry', String(retry));
    const runtime = (await importer(url)) as Runtime;
    if (typeof runtime.createLiquifyPreviewSession !== 'function') throw new Error('Liquify runtime is unavailable.');
    return runtime;
  });
}

export const loadLiquifyRuntime = createLiquifyRuntimeLoader().load;
