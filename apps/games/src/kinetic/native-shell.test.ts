// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { handleBack } from './native-shell.ts';

const dialogs =
  '<main><h1>Workshop</h1></main>' +
  '<dialog id="a" aria-label="Settings">Settings</dialog><dialog id="b" aria-label="Help">Help</dialog>';
let result: ReturnType<typeof handleBack>;

afterEach(() => {
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

describe('Native Back button over two open dialogs', () => {
  const close = vi.fn<() => void>(() => document.getElementById('b')!.removeAttribute('open'));

  beforeEach(() => {
    document.body.innerHTML = dialogs;
    close.mockClear();
    for (const dialog of document.querySelectorAll('dialog')) dialog.setAttribute('open', '');
    Object.assign(document.getElementById('b')!, { close, requestClose: undefined });
    result = handleBack(true);
  });

  it('closes the top open dialog before leaving the page', () => {
    expect(result).toBe('dialog');
    expect(close).toHaveBeenCalledOnce();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Native Back button with the main-menu link', () => {
  const navigate = vi.fn<(event: Event) => void>((event) => event.preventDefault());

  beforeEach(() => {
    document.body.innerHTML = dialogs;
    navigate.mockClear();
    document.querySelector('main')!.innerHTML = '<a id="kinetic-home" href="/games/kinetic-menu/">Main menu</a>';
    document.getElementById('kinetic-home')!.addEventListener('click', navigate);
    result = handleBack(true);
  });

  it('uses the guarded link instead of bypassing the save guard', () => {
    expect(result).toBe('menu');
    expect(navigate).toHaveBeenCalledOnce();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Native Back button on a page with history', () => {
  let back: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    document.body.innerHTML = dialogs;
    back = vi.spyOn(history, 'back').mockImplementation(() => undefined);
    result = handleBack(true);
  });

  it('goes back in history when it can', () => {
    expect(result).toBe('back');
    expect(back).toHaveBeenCalledOnce();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
