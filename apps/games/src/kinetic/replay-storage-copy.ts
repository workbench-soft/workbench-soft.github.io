import { replayLauncherCopy } from './replay-launcher-copy.ts';

const en = {
  summary: 'Saved replays',
  limit: 'Up to five replays and 1 MiB on this device. Export a file to keep a separate copy.',
  refresh: 'Refresh saved replays',
  empty: 'No saved replays yet. Preview a run, then choose Save replay.',
  preview: 'Preview',
  export: 'Export',
  remove: 'Remove',
  confirm: (name: string) => `Remove the saved replay “${name}” from this device?`,
  name: 'Replay name',
  save: 'Save replay',
  exportReplay: 'Export replay',
  exported: 'Replay file exported.',
};

const ru: typeof en = {
  summary: 'Сохранённые повторы',
  limit:
    'На этом устройстве можно хранить до пяти повторов общим объёмом до 1 МиБ. Экспортируйте файл для отдельной копии.',
  refresh: 'Обновить сохранённые повторы',
  empty: 'Пока нет сохранённых повторов. Откройте запись и выберите «Сохранить повтор».',
  preview: 'Просмотреть',
  export: 'Экспортировать',
  remove: 'Удалить',
  confirm: (name) => `Удалить сохранённый повтор «${name}» с этого устройства?`,
  name: 'Название повтора',
  save: 'Сохранить повтор',
  exportReplay: 'Экспортировать повтор',
  exported: 'Файл повтора экспортирован.',
};

const messages: Record<string, string> = {
  'Loading saved replays…': 'Загрузка сохранённых повторов…',
  'Saved replays refreshed.': 'Список сохранённых повторов обновлён.',
  'Saved replays loaded.': 'Сохранённые повторы загружены.',
  'Replay saved on this device.': 'Повтор сохранён на этом устройстве.',
  'Saved replay removed.': 'Сохранённый повтор удалён.',
  'A saved replay record is unreadable.': 'Не удалось прочитать сохранённый повтор.',
  'Replay storage is unavailable. You can still preview and export a run.':
    'Хранилище повторов недоступно. Запись по-прежнему можно открыть и экспортировать.',
  'Replay storage is full. Export and remove an older replay first.':
    'Хранилище повторов заполнено. Сначала экспортируйте и удалите один из старых повторов.',
  'Replay could not be saved.': 'Не удалось сохранить повтор.',
  'Replay storage is unavailable. Export this preview to keep it.':
    'Хранилище повторов недоступно. Экспортируйте запись, чтобы сохранить её.',
  'Invalid saved replay.': 'Неверный сохранённый повтор.',
};

export function replayStorageCopy(locale?: string) {
  const { lang } = replayLauncherCopy(locale);
  return {
    ...(lang === 'ru' ? ru : en),
    lang,
    message: (value: string) =>
      lang === 'ru' && Object.hasOwn(messages, value)
        ? { text: messages[value], lang: 'ru' }
        : { text: value, lang: 'en' },
  };
}
