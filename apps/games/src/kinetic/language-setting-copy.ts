import { defineCopy } from './i18n/define.ts';

export const languageSettingCopy = defineCopy(
  'settings.language',
  { label: 'Language', note: 'The page reloads in the chosen language.' },
  {
    ru: { label: 'Язык', note: 'Страница перезагрузится на выбранном языке.' },
    de: { label: 'Sprache', note: 'Die Seite lädt in der gewählten Sprache neu.' },
    fr: { label: 'Langue', note: 'La page se recharge dans la langue choisie.' },
    es: { label: 'Idioma', note: 'La página se recarga en el idioma elegido.' },
    zh: { label: '语言', note: '页面将以所选语言重新加载。' },
    ja: { label: '言語', note: '選んだ言語でページを再読み込みします。' },
    ko: { label: '언어', note: '선택한 언어로 페이지를 다시 불러와요.' },
    nb: { label: 'Språk', note: 'Siden lastes inn på nytt på valgt språk.' },
  },
);
