// @vitest-environment jsdom
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  documentListener,
  free,
  inert,
  listen,
  opener,
  partsPage,
  stopListening,
  windowListener,
} from './part-about-portal-fixture.tsx';

let whileOpen = false;
let focusedLabel: string | null | undefined;

afterEach(() => {
  stopListening();
  render(null, document.body);
});

describe('Escape in part details with dialog focus', () => {
  const escape = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });

  beforeEach(async () => {
    render(partsPage, document.body);
    opener().focus();
    await act(() => opener().click());
    listen();
    whileOpen = inert();
    focusedLabel = document.activeElement?.getAttribute('aria-label');
    await act(() => {
      document.activeElement!.dispatchEvent(escape);
    });
  });

  it('closes only the details and restores the opener', () => {
    expect([whileOpen, free()]).toEqual([true, true]);
    expect(focusedLabel).toContain('Close');
    expect(escape.defaultPrevented).toBe(true);
    expect(windowListener).not.toHaveBeenCalled();
    expect(documentListener).not.toHaveBeenCalled();
    expect(document.querySelector('.part-about-panel')).toBeNull();
    expect(document.activeElement).toBe(opener());
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Escape in part details with page focus', () => {
  const escape = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });

  beforeEach(async () => {
    render(partsPage, document.body);
    opener().focus();
    await act(() => opener().click());
    listen();
    whileOpen = inert();
    focusedLabel = document.activeElement?.getAttribute('aria-label');
    (document.activeElement as HTMLElement).blur();
    await act(() => {
      document.body.dispatchEvent(escape);
    });
  });

  it('closes only the details and restores the opener', () => {
    expect([whileOpen, free()]).toEqual([true, true]);
    expect(focusedLabel).toContain('Close');
    expect(escape.defaultPrevented).toBe(true);
    expect(windowListener).not.toHaveBeenCalled();
    expect(documentListener).not.toHaveBeenCalled();
    expect(document.querySelector('.part-about-panel')).toBeNull();
    expect(document.activeElement).toBe(opener());
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
