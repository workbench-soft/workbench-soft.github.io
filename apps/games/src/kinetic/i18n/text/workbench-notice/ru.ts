import type { WorkbenchNoticeText } from '../../../workbench-notice-copy.ts';

export default {
  connecting: 'Подключаемся к комнате. Попробуйте снова, когда подключение установится.',
  helpFailed: 'Не удалось загрузить справку. Проверьте подключение и снова нажмите «Справка».',
  moveBeforeMode: 'Перемещение отменено перед сменой режима симуляции.',
  moveResized: 'Перемещение отменено: размер мастерской изменился.',
  offline: 'НЕТ СВЯЗИ',
  fixLinks: 'ИСПРАВЬТЕ СВЯЗИ',
  phases: { edit: 'ПРАВКА', running: 'РАБОТАЕТ', paused: 'ПАУЗА', victory: 'ПОБЕДА', timeout: 'ВРЕМЯ ВЫШЛО' },
  run: 'Запустить механизм',
  resume: 'Продолжить',
  runAgain: 'Запустить снова',
  checkingProfile: 'Проверяем, доступен ли профиль…',
  profileUnavailable: 'Профиль недоступен. Попробуйте снова.',
  invalidShare: 'Введите правильную ссылку на миссию или код доступа.',
} satisfies WorkbenchNoticeText;
