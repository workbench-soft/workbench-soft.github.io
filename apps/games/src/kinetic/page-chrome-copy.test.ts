// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { translatePage } from './page-chrome-copy.ts';

afterEach(() => {
  localStorage.clear();
  document.body.innerHTML = '';
  document.documentElement.lang = 'en';
});

describe('Kinetic page chrome', () => {
  it('keeps English when English is chosen', () => {
    localStorage.setItem('wg-lang', 'en');
    document.body.innerHTML = '<button data-kt="help">Help</button>';
    translatePage();
    expect(document.querySelector('button')?.textContent).toBe('Help');
  });

  it('swaps marked text and titles into the chosen language', () => {
    localStorage.setItem('wg-lang', 'de');
    document.body.innerHTML =
      '<a data-kt-title="home" title="Workbench Games home">K</a><button data-kt="help">Help</button><b data-kt="missing">Stay</b>';
    translatePage();
    expect(document.querySelector('button')?.textContent).toBe('Hilfe');
    expect(document.querySelector('a')?.title).toBe('Startseite von Workbench Games');
    expect(document.querySelector('b')?.textContent).toBe('Stay');
    expect(document.documentElement.lang).toBe('de');
  });
});
