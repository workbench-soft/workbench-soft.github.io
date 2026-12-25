import type { Lang } from '../../../src/i18n/locales.ts';

declare module 'vitest' {
  export interface ProvidedContext {
    lang: Lang;
    theme: 'light' | 'dark';
  }
}
