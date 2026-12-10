import { defineCopy, fill, pluralOf } from '../../kinetic/i18n/define.ts';
import en from '../../kinetic/i18n/text/edit-tools/en.ts';
import ru from '../../kinetic/i18n/text/edit-tools/ru.ts';
import de from '../../kinetic/i18n/text/edit-tools/de.ts';
import fr from '../../kinetic/i18n/text/edit-tools/fr.ts';
import es from '../../kinetic/i18n/text/edit-tools/es.ts';
import zh from '../../kinetic/i18n/text/edit-tools/zh.ts';
import ja from '../../kinetic/i18n/text/edit-tools/ja.ts';
import ko from '../../kinetic/i18n/text/edit-tools/ko.ts';
import nb from '../../kinetic/i18n/text/edit-tools/nb.ts';

/** Rotation buttons, snapping settings and multi-select text in the inspector. */
export const editToolsCopy = defineCopy('edit.tools', en, { ru, de, fr, es, zh, ja, ko, nb });

/** "3 parts selected · Primary: Gear", in the shown language. */
export function selectionSummary(count: number, primary: string | undefined, locale?: string) {
  const copy = editToolsCopy(locale);
  const form = copy.selected[pluralOf(copy.lang, count) as keyof typeof copy.selected] ?? copy.selected.other;
  const counted = fill(form, { n: count });
  if (!primary) return counted;
  return counted + ' · ' + (count > 1 ? fill(copy.primaryNamed, { name: primary }) : primary);
}
