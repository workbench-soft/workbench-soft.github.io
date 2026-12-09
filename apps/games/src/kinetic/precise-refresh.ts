import { libraryEntryCopy } from './library-entry-copy.ts';
import { preciseCopy } from './precise-copy.ts';
import type { PoseSnapshot } from './precise-model.ts';

const discarded = {
  en: 'Another part was selected. Unsubmitted values for {name} were discarded.',
  ru: 'Выбрана другая деталь. Неотправленные значения для «{name}» отменены.',
  de: 'Ein anderes Bauteil wurde ausgewählt. Nicht übernommene Werte für {name} wurden verworfen.',
  fr: 'Une autre pièce a été sélectionnée. Les valeurs non appliquées pour {name} ont été abandonnées.',
  es: 'Se seleccionó otra pieza. Se descartaron los valores sin aplicar de {name}.',
  zh: '已选择其他零件。{name} 未提交的数值已放弃。',
  ja: '別の部品を選びました。{name} の未適用の値は破棄されました。',
  ko: '다른 부품을 선택했습니다. {name}에 적용하지 않은 값은 취소되었습니다.',
  nb: 'En annen del ble valgt. Verdier for {name} som ikke ble brukt, er forkastet.',
} as const;

const partId = (key: string) => {
  try {
    const value: unknown = JSON.parse(key);
    return Array.isArray(value) ? String(value[0]) : '';
  } catch {
    return '';
  }
};

// Say whether an unfinished entry was refreshed for the same part or dropped for another one.
export function refreshStatus(previous: PoseSnapshot, next: PoseSnapshot, dirty: boolean, locale?: string) {
  if (!dirty) return '';
  const before = partId(previous.key);
  if (!before || before === partId(next.key)) return preciseCopy(locale).refreshed;
  const { lang } = libraryEntryCopy(locale);
  return discarded[lang].replace('{name}', previous.name || before);
}
