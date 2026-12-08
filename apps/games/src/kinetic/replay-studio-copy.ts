import { replayLauncherCopy } from './replay-launcher-copy.ts';

const en = {
  eyebrow: 'KINETIC / REPLAY',
  title: 'Review the run',
  close: 'Close replay',
  description: 'A separate, read-only preview. Seek through a recorded run without moving parts or awarding progress.',
  capture: 'Capture current run',
  import: 'Import replay',
  cancel: 'Cancel preparation',
  captureHelp: 'Capture includes the blueprint and recorded control inputs.',
  empty: 'Capture a paused run or import a replay file to begin.',
  victory: 'Recorded goal reproduced',
  timeout: 'Run limit reached',
  paused: 'Paused recording',
};

const ru: typeof en = {
  eyebrow: 'KINETIC / ПОВТОР',
  title: 'Просмотр симуляции',
  close: 'Закрыть повтор',
  description: 'Отдельный просмотр без редактирования. Перематывайте запись, не перемещая детали и не меняя прогресс.',
  capture: 'Записать текущую симуляцию',
  import: 'Импортировать повтор',
  cancel: 'Отменить подготовку',
  captureHelp: 'Запись включает чертёж и сохранённые действия управления.',
  empty: 'Запишите симуляцию на паузе или импортируйте файл повтора.',
  victory: 'Записанная цель воспроизведена',
  timeout: 'Достигнут лимит симуляции',
  paused: 'Запись на паузе',
};

const messages: Record<string, string> = {
  'Replay preparation cancelled. Choose a run to preview.':
    'Подготовка повтора отменена. Выберите запись для просмотра.',
  'Reading replay…': 'Чтение повтора…',
  'Rebuilding fixed physics ticks…': 'Восстановление шагов физической симуляции…',
  'Replay ready. Your workshop is unchanged.': 'Повтор готов. Ваша мастерская не изменилась.',
  'Replay worker could not start. Reload and try again.':
    'Не удалось запустить обработчик повтора. Перезагрузите страницу.',
  'Replay could not be opened.': 'Не удалось открыть повтор.',
  'Replay files must be at most 256 KiB.': 'Размер файла повтора не должен превышать 256 КиБ.',
  'Choose a valid Kinetic replay JSON file.': 'Выберите корректный JSON-файл повтора Kinetic.',
};

export function replayStudioCopy(locale?: string) {
  const launcher = replayLauncherCopy(locale);
  const russian = launcher.lang === 'ru';
  const labels = russian ? ru : en;
  const formatter = new Intl.NumberFormat(launcher.lang);
  const plural = new Intl.PluralRules(launcher.lang);
  function parts(count: number) {
    if (!russian) return `${count} parts`;
    const form = plural.select(count);
    const noun = form === 'one' ? 'деталь' : form === 'few' ? 'детали' : 'деталей';
    return `${formatter.format(count)} ${noun}`;
  }
  return {
    ...labels,
    lang: launcher.lang,
    reason: launcher.reason,
    message: (value: string) => {
      const translated = russian && Object.hasOwn(messages, value) ? messages[value] : undefined;
      return translated ? { text: translated, lang: 'ru' } : launcher.reason(value);
    },
    prepared: (tick: number) =>
      russian ? `Подготовлено шагов физики: ${formatter.format(tick)}.` : `Prepared ${tick} physics ticks.`,
    parts,
    result: (count: number, phase: string) => {
      const status = phase === 'victory' ? labels.victory : phase === 'timeout' ? labels.timeout : labels.paused;
      return `${parts(count)} · ${status}`;
    },
  };
}
