import { defineCopy, fill } from './i18n/define.ts';
import { replayText } from './i18n/text/replay/index.ts';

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
  timelineText: '{now} seconds of {end} seconds',
  clockText: '{now} / {end} s · tick {tick}',
};
export type ReplayPlaybackText = typeof en;

const resolve = defineCopy('replay.playback', en, replayText('playback'));

export function replayPlaybackCopy(locale?: string) {
  const copy = resolve(locale);
  const seconds = new Intl.NumberFormat(copy.lang, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    useGrouping: false,
  });
  const rate = new Intl.NumberFormat(copy.lang, { maximumFractionDigits: 2 });
  const time = (tick: number) => seconds.format(tick / 60);
  return {
    ...copy,
    timeline: (tick: number, end: number) => fill(copy.timelineText, { now: time(tick), end: time(end) }),
    clock: (tick: number, end: number) =>
      fill(copy.clockText, { now: time(tick), end: time(end), tick: Math.floor(tick) }),
    rate: (value: number) => `${rate.format(value)}×`,
  };
}
