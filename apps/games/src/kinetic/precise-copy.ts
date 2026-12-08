import { WORLD } from '../shared/machine.ts';

const en = {
  title: 'Precise position and rotation',
  fields: ['X (px)', 'Y (px)', 'Rotation (degrees)'],
  help: 'Use a decimal point or comma, without thousands separators.',
  apply: 'Apply position',
  finite: 'Enter a finite number using a decimal point or comma.',
  coordinate: `Use a coordinate from -${WORLD} to ${WORLD} px.`,
  rotation: 'Rotation is outside the supported range.',
  refreshed: 'Position changed. Unsubmitted values were refreshed.',
  blocked: 'Position cannot be edited right now.',
  saving: 'Wait for the previous edit to finish saving before applying a position.',
  storage: 'Recover or reconnect the project before applying a position.',
  stale: 'Position changed. Review the latest values before applying.',
  invalid: 'Enter finite coordinates and an angle within the allowed range.',
  unchanged: 'Position has not changed.',
  sent: 'Position change sent.',
  notSent: 'Position change not sent. Try again.',
};

const ru: typeof en = {
  title: 'Точные координаты и поворот',
  fields: ['X (пкс)', 'Y (пкс)', 'Поворот (градусы)'],
  help: 'Используйте точку или запятую для дробных чисел, без разделителей тысяч.',
  apply: 'Применить положение',
  finite: 'Введите конечное число, используя точку или запятую.',
  coordinate: `Введите координату от -${WORLD} до ${WORLD} пкс.`,
  rotation: 'Угол поворота вне допустимого диапазона.',
  refreshed: 'Положение изменилось. Несохранённые значения обновлены.',
  blocked: 'Сейчас положение нельзя изменить.',
  saving: 'Дождитесь сохранения предыдущей правки перед применением положения.',
  storage: 'Восстановите проект или подключитесь заново перед применением положения.',
  stale: 'Положение изменилось. Проверьте актуальные значения перед применением.',
  invalid: 'Введите конечные координаты и угол в допустимом диапазоне.',
  unchanged: 'Положение не изменилось.',
  sent: 'Изменение положения отправлено.',
  notSent: 'Изменение положения не отправлено. Попробуйте снова.',
};

export function preciseCopy(locale = typeof navigator === 'undefined' ? 'en' : navigator.language) {
  const russian = locale.toLowerCase().split('-')[0] === 'ru';
  return { lang: russian ? 'ru' : 'en', ...(russian ? ru : en) };
}
