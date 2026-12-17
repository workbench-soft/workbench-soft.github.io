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

describe('Russian submit after a remote refresh', () => {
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
    apply.mockReturnValue('Изменение положения отправлено.');
    input().value = '15,5';
    input().dispatchEvent(new Event('input', { bubbles: true }));
    await vi.waitFor(() => {
      if (input().value !== '15,5') throw new Error('The panel has not updated yet');
    });
    document.querySelector('#precise-edit')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await vi.waitFor(() => {
      if (status() !== 'Изменение положения отправлено.') throw new Error('The panel has not updated yet');
    });
  });

  it('submits the refreshed pose once', () => {
    expect(apply).toHaveBeenCalledExactlyOnceWith(moved.key, ['15,5', '20', '0'], [true, false, false]);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
