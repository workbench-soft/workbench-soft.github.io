import { defineCopy } from './i18n/define.ts';

/** The label on the part where an inspected signal stops. */
export const stopCopy = defineCopy(
  'inspection-stop',
  { label: 'The signal stops here' },
  {
    ru: { label: 'Сигнал обрывается здесь' },
    de: { label: 'Hier endet das Signal' },
    fr: { label: 'Le signal s’arrête ici' },
    es: { label: 'La señal se detiene aquí' },
    zh: { label: '信号在此中断' },
    ja: { label: 'ここで信号が止まっています' },
    ko: { label: '신호가 여기서 멈춥니다' },
    nb: { label: 'Signalet stopper her' },
  },
);
