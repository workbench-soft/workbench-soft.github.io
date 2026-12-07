const en = {
  title: 'Run replays',
  description: 'Capture a paused run, scrub its timeline, and save or export a replay.',
  capture: 'Capture replay',
  library: 'Open replay library',
  opening: 'Opening replay studio…',
  ready: 'Ready to capture the current run.',
  reconnect: 'Reconnect before capturing a replay.',
  unavailable: 'Replay capture is unavailable in this room.',
  pause: 'Pause the simulation to capture its current run.',
  run: 'Run or Step the machine before capturing a replay.',
  saving: 'Wait for the simulation to finish saving.',
};

const ru: typeof en = {
  title: 'Повторы симуляции',
  description: 'Запишите симуляцию на паузе, перематывайте её, сохраняйте или экспортируйте повтор.',
  capture: 'Записать повтор',
  library: 'Открыть библиотеку повторов',
  opening: 'Открывается окно повторов…',
  ready: 'Можно записать текущую симуляцию.',
  reconnect: 'Подключитесь заново, чтобы записать повтор.',
  unavailable: 'В этой мастерской запись повтора недоступна.',
  pause: 'Поставьте симуляцию на паузу, чтобы записать повтор.',
  run: 'Запустите механизм или выполните шаг, чтобы записать повтор.',
  saving: 'Дождитесь сохранения симуляции.',
};

export const replayCaptureText = en;
const reasons = ['reconnect', 'unavailable', 'pause', 'run', 'saving'] as const;

export function replayLauncherCopy(locale = typeof navigator === 'undefined' ? 'en' : navigator.language) {
  const russian = locale.toLowerCase().split('-')[0] === 'ru';
  const copy = russian ? ru : en;
  return {
    ...copy,
    lang: russian ? 'ru' : 'en',
    reason: (reason: string) => {
      const key = reasons.find((candidate) => en[candidate] === reason);
      return { text: key ? copy[key] : reason, lang: key && russian ? 'ru' : 'en' };
    },
  };
}
