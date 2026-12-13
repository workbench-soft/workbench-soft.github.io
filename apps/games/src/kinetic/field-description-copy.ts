import { defineCopy } from './i18n/define.ts';
import ru from './i18n/text/field-description/ru.ts';
import de from './i18n/text/field-description/de.ts';
import fr from './i18n/text/field-description/fr.ts';
import es from './i18n/text/field-description/es.ts';
import zh from './i18n/text/field-description/zh.ts';
import ja from './i18n/text/field-description/ja.ts';
import ko from './i18n/text/field-description/ko.ts';
import nb from './i18n/text/field-description/nb.ts';

/** Inspector movement line for magnets and blowers. */
const en = {
  magnet: 'Magnet · {materials}',
  repel: 'Repelling magnet · {materials}',
  blower: 'Blower · {deg}° cone',
  range: '{n} px range',
  acceleration: '{n} m/s² max acceleration',
  force: '{n} N max force',
};
export type FieldDescriptionText = {
  magnet: string;
  repel: string;
  blower: string;
  range: string;
  acceleration: string;
  force: string;
};

export const fieldDescriptionCopy = defineCopy('field.description', en, { ru, de, fr, es, zh, ja, ko, nb });
