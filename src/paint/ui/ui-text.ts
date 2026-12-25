import { paintLanguage, type PaintLanguage } from './paint-language';
import { en, type UiText } from './text/en';

/** Each language is a file of its own, so a visitor loads one of them. English ships with the editor. */
const loaders: Record<Exclude<PaintLanguage, 'en'>, () => Promise<UiText>> = {
  ru: async () => (await import('./text/ru')).ru,
  de: async () => (await import('./text/de')).de,
  fr: async () => (await import('./text/fr')).fr,
  es: async () => (await import('./text/es')).es,
  zh: async () => (await import('./text/zh')).zh,
  ja: async () => (await import('./text/ja')).ja,
  ko: async () => (await import('./text/ko')).ko,
  nb: async () => (await import('./text/nb')).nb,
};

let text: UiText = en;
let language: PaintLanguage = 'en';

/** The editor calls this before it draws. A language that fails to load leaves the English texts. */
export async function loadUiText(locale?: string) {
  const wanted = paintLanguage(locale);
  try {
    text = wanted === 'en' ? en : await loaders[wanted]();
    language = wanted;
  } catch {
    text = en;
    language = 'en';
  }
}

export const uiText = () => text;
export const uiLanguage = () => language;

export const fill = (template: string, ...values: (string | number)[]) =>
  template.replace(/\{(\d)\}/g, (_, index) => String(values[Number(index)]));
