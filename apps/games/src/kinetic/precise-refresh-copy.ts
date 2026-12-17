import { defineCopy } from './i18n/define.ts';

export const preciseRefreshCopy = defineCopy(
  'precise.refresh',
  { discarded: 'Another part was selected. Unsubmitted values for {name} were discarded.' },
  {
    ru: { discarded: 'Выбрана другая деталь. Неотправленные значения для «{name}» отменены.' },
    de: { discarded: 'Ein anderes Bauteil wurde ausgewählt. Nicht übernommene Werte für {name} wurden verworfen.' },
    fr: {
      discarded: 'Une autre pièce a été sélectionnée. Les valeurs non appliquées pour {name} ont été abandonnées.',
    },
    es: { discarded: 'Se seleccionó otra pieza. Se descartaron los valores sin aplicar de {name}.' },
    zh: { discarded: '已选择其他零件。{name} 未提交的数值已放弃。' },
    ja: { discarded: '別の部品を選びました。{name} の未適用の値は破棄されました。' },
    ko: { discarded: '다른 부품을 선택했습니다. {name}에 적용하지 않은 값은 취소되었습니다.' },
    nb: { discarded: 'En annen del ble valgt. Verdier for {name} som ikke ble brukt, er forkastet.' },
  },
);
