// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CustomMissionDraftPanel } from './CustomMissionDraftPanel.tsx';
import { part } from '../../shared/machine-puzzle-builder.ts';

const onClose = vi.fn<() => void>();
const design = { parts: [part('ball', 'ball', 480, 100), part('beam', 'beam', 480, 300)], links: [] };
const button = (label: string) =>
  [...document.querySelectorAll('button')].find((item) => item.textContent?.trim() === label)!;
const payload = () => document.querySelector<HTMLSelectElement>('select')!;

afterEach(() => render(null, document.body));

describe('Private mission draft controls', () => {
  beforeEach(() => {
    onClose.mockClear();
    render(<CustomMissionDraftPanel design={design} onClose={onClose} />, document.body);
  });

  it('exposes labeled fields and explicit private export', async () => {
    expect(payload().options.length).toBe(2);
    expect(button('Export private draft')).toBeDefined();
    expect(document.querySelectorAll('input[type="number"]')).toHaveLength(2);
    await expect(document.body).toBeAccessible();
  });

  it('locks the selected payload and leaves the solution part editable', async () => {
    payload().value = 'ball';
    payload().dispatchEvent(new Event('change', { bubbles: true }));
    await vi.waitFor(() => {
      const checks = [...document.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')];
      expect(checks[0]?.checked).toBe(true);
      expect(checks[0]?.disabled).toBe(true);
      expect(checks[1]?.checked).toBe(false);
    });
    await expect(document.body).toBeAccessible();
  });

  it('closes the private authoring panel without publishing', () => {
    button('Close draft').click();
    expect(onClose).toHaveBeenCalledOnce();
  });
});
