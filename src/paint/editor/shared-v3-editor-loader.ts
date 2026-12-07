import { createCorrectionLoader } from '../engine/color-correction-loader.js';

type V3Editor = typeof import('../engine/shared-v3-editor-entry.js');
let attempt = 0;
const module = createCorrectionLoader<V3Editor>(() => {
  const url = new URL('./shared-v3-editor.js', import.meta.url);
  if (attempt++) url.searchParams.set('retry', String(attempt));
  return import(url.href);
});
export const loadV3Editor = module.load;
export const currentV3Editor = module.current;
