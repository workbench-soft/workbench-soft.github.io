import type { Lang } from '../../../i18n/locales';
import { fields, type PreviewLabels, type PreviewTranslation } from './fields';
import ru from './ru';
import de from './de';
import fr from './fr';
import es from './es';
import zh from './zh';
import ja from './ja';
import ko from './ko';
import nb from './nb';

const text: Record<Lang, PreviewTranslation> = {
  en: [
    'Interactive preview',
    'Variant',
    'Theme',
    'Light',
    'Dark',
    'Right to left',
    'Example',
    'First option',
    'Second option',
    'Save',
    'Saved',
    'Favorite',
    'Open example',
    'Cancel',
    'Confirm',
    'Confirm this example action?',
    'Project name',
    'Search options',
    'Choose an option',
    'No options found',
    'Choose an option to continue',
    'Loading',
    'Enabled',
    'Retry',
    'An update is available.',
    'Review your changes.',
    'Save failed.',
    'More actions',
  ],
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
