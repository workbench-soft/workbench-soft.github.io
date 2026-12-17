// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { poseSnapshot, type PoseChanges, type PoseValues } from '../../kinetic/precise-model.ts';
import { PrecisePanel } from './PrecisePanel.tsx';

const pose = poseSnapshot({ id: 'ball', kind: 'ball', x: 10, y: 20, a: 0 });
const moved = poseSnapshot({ id: 'ball', kind: 'ball', x: 12, y: 20, a: 0 });
const apply = vi.fn<(key: string, values: PoseValues, changes: PoseChanges) => string>();
const input = () => document.querySelector<HTMLInputElement>('#precise-x')!;
const status = () => document.querySelector('#precise-status')?.textContent;

afterEach(() => render(null, document.body));

describe('Russian coordinate validation', () => {
  beforeEach(async () => {
    apply.mockReset();
    render(<PrecisePanel pose={pose} enabled onApply={apply} locale="ru-RU" />, document.body);
    document.querySelector<HTMLDetailsElement>('.precise-panel')!.open = true;
    input().value = '1,2.3';
    input().dispatchEvent(new Event('input', { bubbles: true }));
    await vi.waitFor(() => {
      if (input().value !== '1,2.3') throw new Error('The panel has not updated yet');
    });
    document.querySelector('#precise-edit')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await vi.waitFor(() => {
      if (input().getAttribute('aria-invalid') !== 'true') throw new Error('The panel has not updated yet');
    });
  });

  it('announces validation in Russian', () => {
    const panel = document.querySelector<HTMLDetailsElement>('.precise-panel')!;
    expect(panel.lang).toBe('ru');
    expect(panel.querySelector('summary')?.textContent).toBe('Точные координаты и поворот');
    expect(document.querySelector('#apply-pose')?.textContent).toBe('Применить положение');
    expect(document.activeElement).toBe(input());
    expect(status()).toContain('конечное число');
    expect(apply).not.toHaveBeenCalled();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Russian remote coordinate refresh', () => {
  beforeEach(async () => {
    apply.mockReset();
    render(<PrecisePanel pose={pose} enabled onApply={apply} locale="ru-RU" />, document.body);
    document.querySelector<HTMLDetailsElement>('.precise-panel')!.open = true;
    input().value = '1,2.3';
    input().dispatchEvent(new Event('input', { bubbles: true }));
    await vi.waitFor(() => {
      if (input().value !== '1,2.3') throw new Error('The panel has not updated yet');
    });
    document.querySelector('#precise-edit')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await vi.waitFor(() => {
      if (input().getAttribute('aria-invalid') !== 'true') throw new Error('The panel has not updated yet');
    });
    render(<PrecisePanel pose={moved} enabled onApply={apply} locale="ru-RU" />, document.body);
    await vi.waitFor(() => {
      if (input().value !== '12') throw new Error('The panel has not updated yet');
    });
    await vi.waitFor(() => {
      if (status() !== 'Положение изменилось. Несохранённые значения обновлены.')
        throw new Error('The panel has not updated yet');
    });
  });

  it('announces refreshed remote coordinates and keeps focus', () => {
    expect(input().getAttribute('aria-invalid')).toBe('false');
    expect(document.activeElement).toBe(input());
    expect(apply).not.toHaveBeenCalled();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
