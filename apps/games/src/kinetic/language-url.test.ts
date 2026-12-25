import { expect, it, vi } from 'vitest';
import { languageUrl, urlLanguage } from './language-control.ts';

vi.mock('preact', () => ({ h: () => null, render: () => undefined }));
vi.mock('../components/kinetic/LanguageSettings.tsx', () => ({ LanguageSettings: () => null }));

it('reads and writes the lang query parameter', () => {
  expect(urlLanguage('?lang=nb&room=x')).toBe('nb');
  expect(urlLanguage('?lang=pt')).toBeUndefined();
  expect(languageUrl('https://x.test/kinetic/?room=a&lang=en', 'zh')).toBe('https://x.test/kinetic/?room=a&lang=zh');
});
