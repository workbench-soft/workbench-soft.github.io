// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { soundtrackControls } from './soundtrack-elements.ts';

const trigger = () => document.querySelector<HTMLButtonElement>('button[aria-expanded]')!;
const panel = () => document.querySelector<HTMLDivElement>('.soundtrack-panel')!;
const press = (target: Element) => target.dispatchEvent(new Event('pointerdown', { bubbles: true }));
let volume: HTMLInputElement;
let lifetime: AbortController;

beforeEach(() => {
  document.body.innerHTML = '<main><span id="existing">Score</span></main>';
  lifetime = new AbortController();
  volume = soundtrackControls(document.querySelector('main')!, lifetime.signal).volume;
  volume.value = '35';
  trigger().click();
});
afterEach(() => {
  lifetime.abort();
  document.body.replaceChildren();
});

describe('Soundtrack panel after a second tap on the note', () => {
  beforeEach(() => {
    trigger().click();
  });

  it('closes and keeps the volume', () => {
    expect(panel().hidden).toBe(true);
    expect(volume.value).toBe('35');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Soundtrack panel after Escape', () => {
  beforeEach(() => {
    volume.focus();
    volume.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  });

  it('closes and restores focus', () => {
    expect(panel().hidden).toBe(true);
    expect(document.activeElement).toBe(trigger());
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Soundtrack panel after a press inside it', () => {
  beforeEach(() => {
    press(volume);
  });

  it('stays open', () => {
    expect(panel().hidden).toBe(false);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Soundtrack panel after a press outside it', () => {
  beforeEach(() => {
    press(document.getElementById('existing')!);
  });

  it('closes', () => {
    expect(panel().hidden).toBe(true);
    expect(trigger().getAttribute('aria-expanded')).toBe('false');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
