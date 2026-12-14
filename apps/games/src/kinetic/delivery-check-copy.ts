import type { DeliveryCheck } from '../shared/machine-delivery-checks.ts';
import { defineCopy, fill } from './i18n/define.ts';
import { partName } from './part-name.ts';

const copy = defineCopy(
  'delivery-check',
  { contact: '{part}: {done}/{total} touched', inside: 'Inside receiver', outside: 'Outside receiver' },
  {
    ru: { contact: '{part}: контакты {done}/{total}', inside: 'В приёмнике', outside: 'Вне приёмника' },
    de: { contact: '{part}: {done}/{total} berührt', inside: 'Im Ziel', outside: 'Außerhalb des Ziels' },
    fr: { contact: '{part} : {done}/{total} touchés', inside: 'Dans la cible', outside: 'Hors de la cible' },
    es: { contact: '{part}: {done}/{total} tocados', inside: 'Dentro del receptor', outside: 'Fuera del receptor' },
    zh: { contact: '{part}：已接触 {done}/{total}', inside: '在接收区内', outside: '在接收区外' },
    ja: { contact: '{part}：{done}/{total} 接触済み', inside: '受け取り領域内', outside: '受け取り領域外' },
    ko: { contact: '{part}: {done}/{total} 접촉', inside: '수신 영역 안', outside: '수신 영역 밖' },
    nb: { contact: '{part}: {done}/{total} berørt', inside: 'Innenfor målet', outside: 'Utenfor målet' },
  },
);

export function deliveryCheckText(check: DeliveryCheck, locale?: string) {
  const t = copy(locale);
  const contacts = fill(t.contact, {
    part: partName(check.kind, t.lang),
    done: check.contacted,
    total: check.required,
  });
  return contacts + ' · ' + (check.receiver ? t.inside : t.outside);
}
