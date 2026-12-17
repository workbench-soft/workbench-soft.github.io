import type { RenderQuality } from './scene-quality.ts';
import { qualityOptions } from './quality-options.ts';
import { defineCopy } from './i18n/define.ts';
import ru from './i18n/text/view-controls/ru.ts';
import de from './i18n/text/view-controls/de.ts';
import fr from './i18n/text/view-controls/fr.ts';
import es from './i18n/text/view-controls/es.ts';
import zh from './i18n/text/view-controls/zh.ts';
import ja from './i18n/text/view-controls/ja.ts';
import ko from './i18n/text/view-controls/ko.ts';
import nb from './i18n/text/view-controls/nb.ts';

const en = {
  select: 'Select and move',
  selectTitle: 'Select (V)',
  pan: 'Pan canvas',
  panTitle: 'Pan (H)',
  orbit: 'Toggle 3D orbit view',
  orbitTitle: '3D: drag to rotate, Ctrl-click to reset orientation, or use the view menu',
  resetOrientation: 'Reset orientation',
  orbitDirections: 'Rotate 3D view',
  orbitLeft: 'Rotate left',
  orbitRight: 'Rotate right',
  orbitUp: 'Tilt up',
  orbitDown: 'Tilt down',
  zoomOut: 'Zoom out',
  zoomIn: 'Zoom in',
  fit: 'Fit all',
  fitLabel: 'Fit all — show entire mechanism',
  fitTitle: 'Show entire mechanism',
  fitMenu: 'Fit view',
  fitSelection: 'Fit selection',
  reset: 'Reset view',
  more: 'More view controls',
  editing: 'View and editing',
  quality: '3D graphics quality',
  current: 'Current',
  qualities: {
    auto: 'Auto (recommended)',
    low: 'Low (battery saving)',
    medium: 'Medium (balanced)',
    high: 'High (sharpest details)',
  } satisfies Record<RenderQuality, string>,
  /** Letters on the 3D compass dial. */
  compass: { n: 'N', e: 'E', s: 'S', w: 'W' },
};
type Text<T> = { [K in keyof T]: T[K] extends string ? string : Text<T[K]> };
export type ViewControlsText = Text<typeof en>;

const resolve = defineCopy('view-controls', en, { ru, de, fr, es, zh, ja, ko, nb });

export function viewControlsCopy(locale?: string) {
  const copy = resolve(locale);
  return {
    ...copy,
    options: qualityOptions.map(([quality]) => [quality, copy.qualities[quality]] as const),
    qualityName: (quality: RenderQuality) => copy.qualities[quality],
  };
}
