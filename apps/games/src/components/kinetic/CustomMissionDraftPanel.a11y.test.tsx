// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CustomMissionDraftPanel } from './CustomMissionDraftPanel.tsx';
import { part } from '../../shared/machine-puzzle-builder.ts';

const onClose = vi.fn<() => void>();
const design = { parts: [part('ball', 'ball', 480, 100), part('beam', 'beam', 480, 300)], links: [] };

afterEach(() => render(null, document.body));

describe('Private mission draft controls', () => {
  beforeEach(() => {
    onClose.mockClear();
    render(<CustomMissionDraftPanel design={design} onClose={onClose} />, document.body);
  });

  it('exposes labeled fields and explicit private export', () => {
    expect(document.querySelector('select')?.options.length).toBe(2);
    expect(document.querySelector('.campaign-actions > button:nth-of-type(2)')?.textContent).toMatch(
      /^\s*Export private draft\s*$/,
    );
    expect(document.querySelectorAll('input[type="number"]')).toHaveLength(2);
    expect(document.querySelector('.campaign-actions > button:nth-of-type(3)')?.textContent).toMatch(
      /^\s*Export player challenge file\s*$/,
    );
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Private mission draft with a selected payload', () => {
  beforeEach(async () => {
    onClose.mockClear();
    render(<CustomMissionDraftPanel design={design} onClose={onClose} />, document.body);
    const payload = document.querySelector<HTMLSelectElement>('select')!;
    payload.value = 'ball';
    payload.dispatchEvent(new Event('change', { bubbles: true }));
    await vi.waitFor(() => {
      if (!document.querySelector<HTMLInputElement>('input[type="checkbox"]')?.disabled) {
        throw new Error('Selected payload has not been locked');
      }
    });
  });

  it('locks the selected payload and leaves the solution part editable', () => {
    const checks = [...document.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')];
    expect(checks[0]?.checked).toBe(true);
    expect(checks[0]?.disabled).toBe(true);
    expect(checks[1]?.checked).toBe(false);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Private mission draft close request', () => {
  beforeEach(() => {
    onClose.mockClear();
    render(<CustomMissionDraftPanel design={design} onClose={onClose} />, document.body);
    const close = document.querySelector<HTMLButtonElement>('.campaign-actions > button:last-of-type')!;
    close.click();
  });

  it('requests closure without publishing', () => {
    expect(document.querySelector('.campaign-actions > button:last-of-type')?.textContent).toMatch(
      /^\s*Close draft\s*$/,
    );
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
