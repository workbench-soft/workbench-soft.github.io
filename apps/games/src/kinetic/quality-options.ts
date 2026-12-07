import type { RenderQuality } from './scene-quality.ts';

export const qualityOptions: [RenderQuality, string][] = [
  ['auto', 'Auto (recommended)'],
  ['low', 'Low (battery saving)'],
  ['medium', 'Medium (balanced)'],
  ['high', 'High (sharpest details)'],
];
