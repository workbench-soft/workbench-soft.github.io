import type en from './en.ts';

export default {
  length: 'Длина (px)',
  mirrored: 'Отражена',
  resized: 'Длина {length} px. Отпустите, чтобы применить.',
  applied: 'Длина теперь {length} px.',
  cancelled: 'Изменение длины отменено.',
  notSent: 'Длина не отправлена. Подключитесь снова и повторите.',
} satisfies typeof en;
