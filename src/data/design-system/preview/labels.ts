import type { Lang } from '../../../i18n/locales';
import { fields, type PreviewLabels, type PreviewTranslation } from './fields';
import en from './en';
import ru from './ru';
import de from './de';
import fr from './fr';
import es from './es';
import zh from './zh';
import ja from './ja';
import ko from './ko';
import nb from './nb';

const text: Record<Lang, PreviewTranslation> = {
  en,
  ru,
  de,
  fr,
  es,
  zh,
  ja,
  ko,
  nb,
};

export function previewLabels(lang: Lang): PreviewLabels {
  return Object.fromEntries(fields.map((field, index) => [field, text[lang][index]])) as PreviewLabels;
}
