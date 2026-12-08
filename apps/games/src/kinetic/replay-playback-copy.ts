import { replayLauncherCopy } from './replay-launcher-copy.ts';

const en = {
  preview: 'Read-only replay preview',
  canvas: 'Replay machine preview',
  fit: 'Fit current frame',
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  zoomInLabel: 'Zoom in on replay',
  zoomOutLabel: 'Zoom out on replay',
  help: 'Drag to pan. Focus preview: arrows pan, +/− zoom, F fits. The timeline supports arrow keys, Home and End.',
  physics:
    'Physics is reproduced at 60 fixed ticks per second. Motion interpolates 15 samples per second; signals retain their last sampled state.',
  position: 'Replay position',
  play: 'Play preview',
  pause: 'Pause preview',
  start: 'Start',
  previous: '−4 ticks',
  next: '+4 ticks',
  previousLabel: '−4 ticks, previous preview sample',
  nextLabel: '+4 ticks, next preview sample',
  speed: 'Playback speed',
};

const ru: typeof en = {
  preview: 'Просмотр повтора без редактирования',
  canvas: 'Предпросмотр механизма',
  fit: 'Показать весь кадр',
  zoomIn: 'Приблизить',
  zoomOut: 'Отдалить',
  zoomInLabel: 'Приблизить повтор',
  zoomOutLabel: 'Отдалить повтор',
  help: 'Перетаскивайте для перемещения. В фокусе: стрелки — сдвиг, +/− — масштаб, F — обзор. Шкала: стрелки, Home и End.',
  physics:
    'Физика воспроизводится с частотой 60 фиксированных шагов в секунду. Движение интерполируется по 15 отсчётам в секунду; сигналы сохраняют последнее состояние.',
  position: 'Позиция повтора',
  play: 'Воспроизвести',
  pause: 'Пауза',
  start: 'В начало',
  previous: '−4 шага',
  next: '+4 шага',
  previousLabel: '−4 шага, предыдущий отсчёт повтора',
  nextLabel: '+4 шага, следующий отсчёт повтора',
  speed: 'Скорость воспроизведения',
};

export function replayPlaybackCopy(locale?: string) {
  const { lang } = replayLauncherCopy(locale);
  const russian = lang === 'ru';
  const seconds = new Intl.NumberFormat(lang, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    useGrouping: false,
  });
  const rate = new Intl.NumberFormat(lang, { maximumFractionDigits: 2 });
  const time = (tick: number) => (russian ? seconds.format(tick / 60) : (tick / 60).toFixed(2));
  return {
    ...(russian ? ru : en),
    lang,
    timeline: (tick: number, end: number) =>
      russian ? `${time(tick)} с из ${time(end)} с` : `${time(tick)} seconds of ${time(end)} seconds`,
    clock: (tick: number, end: number) =>
      `${time(tick)} / ${time(end)} ${russian ? 'с · шаг' : 's · tick'} ${Math.floor(tick)}`,
    rate: (value: number) => `${rate.format(value)}×`,
  };
}
