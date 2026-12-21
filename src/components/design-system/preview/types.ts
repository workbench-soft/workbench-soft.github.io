import type { Lang } from '../../../i18n/locales';
import type { PreviewLabels } from '../../../data/design-system/preview/fields';

export interface ExampleProps {
  labels: PreviewLabels;
  variant: string;
  theme: 'light' | 'dark';
  dir: 'ltr' | 'rtl';
  lang: Lang;
}

export function options(labels: PreviewLabels) {
  return [
    { value: 'first', label: labels.optionA },
    { value: 'second', label: labels.optionB },
  ];
}
