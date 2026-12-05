import type { TutorialLanguage } from './tutorial-types.ts';

type GuidanceKey =
  | 'pauseBeforeLeaving'
  | 'runFirst'
  | 'resetFirst'
  | 'missingStarter'
  | 'missingPlatform'
  | 'choosePlatform'
  | 'wireFirst'
  | 'storageError'
  | 'savedAction'
  | 'lessonReady'
  | 'illustration';

const guidance: Record<TutorialLanguage, Record<GuidanceKey, string>> = {
  en: {
    pauseBeforeLeaving: 'Choose Pause simulation before returning or restarting.',
    runFirst: 'Choose Run machine first, then continue this task.',
    resetFirst: 'Choose Reset simulation to return to editing, then continue this task.',
    missingStarter: 'The starter switch or motor is missing. Restart to open a fresh practice workshop.',
    missingPlatform: 'Place a Platform first, then select it in Select a placed part.',
    choosePlatform: 'Choose Platform in the Parts library before placing it.',
    wireFirst: 'Connect Manual switch to Switched motor wheel first. Select each part and use Connect selected part.',
    storageError: 'The browser could not save a return route. Free storage or allow site storage, then try again.',
    savedAction: 'Action confirmed',
    lessonReady: 'Follow the task, then choose Next after confirmation.',
    illustration: 'Interactive illustration; practice uses real physics.',
  },
  ru: {
    pauseBeforeLeaving: 'Перед возвращением или перезапуском нажмите Pause simulation.',
    runFirst: 'Сначала нажмите Run machine, затем продолжите задание.',
    resetFirst: 'Нажмите Reset simulation, чтобы вернуться к редактированию, затем продолжите задание.',
    missingStarter: 'Учебный выключатель или мотор удалён. Начните заново в новой учебной мастерской.',
    missingPlatform: 'Сначала поставьте Platform, затем выберите её в Select a placed part.',
    choosePlatform: 'Перед размещением выберите Platform в библиотеке Parts.',
    wireFirst:
      'Сначала соедините Manual switch и Switched motor wheel: выберите каждую деталь и нажмите Connect selected part.',
    storageError: 'Браузер не сохранил путь обратно. Освободите место или разрешите хранение данных сайта и повторите.',
    savedAction: 'Действие подтверждено',
    lessonReady: 'Выполните задание и после подтверждения нажмите «Далее».',
    illustration: 'Интерактивная иллюстрация; в учебной мастерской работает настоящая физическая симуляция.',
  },
};

export const tutorialGuidanceCopy = (language: TutorialLanguage) => guidance[language];
