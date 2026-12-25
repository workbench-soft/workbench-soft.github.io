import { setTimeout as delay } from 'node:timers/promises';
import type { Page } from 'playwright';
import { reach, type Reader } from './kinetic-screen-reader-driver.ts';

/** The focused button may say once why it is not available. Said again, saving notes bury the result. */
const notes = /pending simulation action|finish saving/gi;

/** Readers say some signs as words, so only the words have to match. */
const escape = (text: string) => (text.match(/[\p{L}\d]+/gu) ?? []).join('.+');

/** What a person does with a screen reader: reach a control, hear it, press it, hear the result. */
export function readerSteps(page: Page, reader: Reader, name: string | undefined) {
  const missing: string[] = [];

  /** What the reader said has to hold each expected text. */
  function judge(what: string, said: string, ...expected: (string | RegExp)[]) {
    console.log(`${name ?? 'keys'} ${what}: ${said}`);
    if (!name) return;
    if ((said.match(notes)?.length ?? 0) > 1) missing.push(`${what}: saving notes in "${said.slice(0, 200)}"`);
    for (const text of expected)
      if (!new RegExp(text, 'i').test(said)) missing.push(`${what}: no ${text} in "${said.slice(0, 200)}"`);
  }

  /** News comes after the reader's own hints. A key that does nothing lets it go on, a few times at most. */
  async function news(what: string, expected: RegExp) {
    let heard = '';
    for (let turn = 0; turn < 4 && !expected.test(heard); turn++) {
      if (name) await delay(2500);
      await reader.press('Shift', 3000);
      heard += (await reader.said()) + ' | ';
    }
    judge(what, heard, expected);
  }

  const hear = async (what: string, ...expected: (string | RegExp)[]) => judge(what, await reader.said(), ...expected);

  /** Reach a control, hear its name and kind, then press it. */
  async function press(selector: string, role = 'button') {
    const control = await reach(page, reader, selector);
    const label = (await control.getAttribute('aria-label')) ?? (await control.innerText()).split('\n')[0];
    await hear(selector, escape(label.replace(/^[^\p{L}]+/u, '').trim()), role);
    await reader.press('Enter');
    await delay(500);
  }

  /** Reach a field and hear its label and kind. */
  async function field(id: string, role: RegExp) {
    const control = await reach(page, reader, '#' + id);
    const label = await control.evaluate((node) => (node as HTMLInputElement).labels?.[0]?.innerText ?? '');
    await hear(id, escape(label.split('\n')[0]), role);
    return control;
  }

  async function fill(id: string, value: number | string, key?: string) {
    const control = await field(id, /edit|text field/);
    await control.selectText();
    await page.keyboard.type(String(value));
    if (key) await reader.press(key);
  }

  async function choose(id: string, option: RegExp) {
    const list = await field(id, /combo box|pop.?up|menu/);
    const labels = await list.locator('option').allInnerTexts();
    await list.selectOption({ index: labels.findIndex((text) => option.test(text)) });
  }

  async function open(panel: 'library' | 'inspector') {
    const toggle = '#toggle-' + panel;
    if ((await page.locator(toggle).getAttribute('aria-expanded')) !== 'true') await press(toggle);
  }

  return { missing, news, press, fill, choose, open };
}
