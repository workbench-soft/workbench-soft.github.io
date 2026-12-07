import type { RenderQuality } from './scene-quality.ts';
import { qualityOptions } from './quality-options.ts';

const en = {
  select: 'Select and move',
  selectTitle: 'Select (V)',
  pan: 'Pan canvas',
  panTitle: 'Pan (H)',
  orbit: 'Toggle 3D orbit view',
  orbitTitle: '3D — drag or use the view menu to rotate',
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
};

const ru: typeof en = {
  select: 'Выбрать и переместить',
  selectTitle: 'Выбор (V)',
  pan: 'Переместить рабочее поле',
  panTitle: 'Панорама (H)',
  orbit: 'Переключить 3D-вид',
  orbitTitle: '3D — поворот перетаскиванием или через меню вида',
  orbitDirections: 'Повернуть 3D-вид',
  orbitLeft: 'Повернуть влево',
  orbitRight: 'Повернуть вправо',
  orbitUp: 'Наклонить вверх',
  orbitDown: 'Наклонить вниз',
  zoomOut: 'Уменьшить масштаб',
  zoomIn: 'Увеличить масштаб',
  fit: 'Обзор',
  fitLabel: 'Обзор — показать весь механизм',
  fitTitle: 'Показать весь механизм',
  fitMenu: 'Обзор всего механизма',
  fitSelection: 'Показать выбранные детали',
  reset: 'Сбросить вид',
  more: 'Дополнительные настройки вида',
  editing: 'Вид и редактирование',
  quality: 'Качество 3D-графики',
  current: 'Текущее',
};

const russianQuality: Record<RenderQuality, string> = {
  auto: 'Авто (рекомендуется)',
  low: 'Низкое (экономия заряда)',
  medium: 'Среднее (баланс)',
  high: 'Высокое (чёткие детали)',
};

export function viewControlsCopy(locale = typeof navigator === 'undefined' ? 'en' : navigator.language) {
  const russian = locale.toLowerCase().split('-')[0] === 'ru';
  return {
    lang: russian ? 'ru' : 'en',
    ...(russian ? ru : en),
    options: qualityOptions.map(([quality, label]) => [quality, russian ? russianQuality[quality] : label] as const),
    qualityName: (quality: RenderQuality) => (russian ? russianQuality[quality] : quality),
  };
}
