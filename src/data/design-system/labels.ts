import { fields, type Labels } from './label-fields';
import type { Lang } from '../../i18n/locales';
import { europeanLabels } from './labels-european';
import { asianLabels } from './labels-asian';

const translations: Record<Lang, Labels> = {
  en: [
    'Design catalog',
    'Design system overview',
    'Components',
    'Patterns',
    'Tokens',
    'Browse shared component contracts, platform support and design token values.',
    'This snapshot has no entries in this category.',
    'Source revision',
    'Variants',
    'Related entries',
    'React API',
    'Examples',
    'Value',
    'Type',
    'Layer',
    'Alias',
    'Planned',
    'Implemented',
    'Verified',
    'Lifecycle',
    'States',
  ],
  ru: [
    'Каталог дизайн-системы',
    'Обзор дизайн-системы',
    'Компоненты',
    'Паттерны',
    'Токены',
    'Контракты общих компонентов, поддержка платформ и значения токенов.',
    'В этой категории пока нет записей.',
    'Ревизия источника',
    'Варианты',
    'Связанные записи',
    'API React',
    'Примеры',
    'Значение',
    'Тип',
    'Уровень',
    'Псевдоним',
    'Запланировано',
    'Реализовано',
    'Проверено',
    'Жизненный цикл',
    'Состояния',
  ],
  ...europeanLabels,
  ...asianLabels,
};

export function catalogLabels(lang: Lang) {
  return Object.fromEntries(fields.map((field, index) => [field, translations[lang][index]])) as Record<
    (typeof fields)[number],
    string
  >;
}
