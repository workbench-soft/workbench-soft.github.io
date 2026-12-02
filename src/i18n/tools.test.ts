import { describe, expect, it } from 'vitest';
import { ui } from './index';
import { locales, pathOf } from './locales';

describe('public tools directory', () => {
  it.each(locales)('has a translated navigation label and Paint card in %s', (lang) => {
    const t = ui(lang);
    expect(t.nav.tools).toBeTruthy();
    expect(t.nav.toolsPanel).toBeTruthy();
    expect(t.tools.paintDescription).toBeTruthy();
    expect(t.tools.openPaint).toBeTruthy();
    expect(`${pathOf(lang)}tools/`).toBe(lang === 'en' ? '/tools/' : `/${lang}/tools/`);
  });
});
