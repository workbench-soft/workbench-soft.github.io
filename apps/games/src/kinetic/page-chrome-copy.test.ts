// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { translatePage } from './page-chrome-copy.ts';

const chrome =
  '<header><a href="/" data-kt-title="home" title="Workbench Games home">K</a></header>' +
  '<main><button data-kt="help">Help</button><b data-kt="missing">Stay</b></main>';

afterEach(() => {
  localStorage.clear();
  document.body.innerHTML = '';
  document.documentElement.lang = 'en';
});

describe('Kinetic page chrome in English', () => {
  beforeEach(() => {
    document.body.innerHTML = chrome;
    localStorage.setItem('wg-lang', 'en');
    translatePage();
  });

  it('keeps the text of the page', () => {
    expect(document.querySelector('button')?.textContent).toBe('Help');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Kinetic page chrome in German', () => {
  beforeEach(() => {
    document.body.innerHTML = chrome;
    localStorage.setItem('wg-lang', 'de');
    translatePage();
  });

  it('swaps marked text and titles into the chosen language', () => {
    expect(document.querySelector('button')?.textContent).toBe('Hilfe');
    expect(document.querySelector('a')?.title).toBe('Startseite von Workbench Games');
    expect(document.querySelector('b')?.textContent).toBe('Stay');
    expect(document.documentElement.lang).toBe('de');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
