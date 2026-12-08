// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CustomMissionDraftPanel } from './CustomMissionDraftPanel.tsx';
import { part } from '../../shared/machine-puzzle-builder.ts';

const workers: ValidationWorker[] = [];
class ValidationWorker extends EventTarget {
  terminate = vi.fn<() => void>();
  postMessage = vi.fn<Worker['postMessage']>();
  constructor() {
    super();
    workers.push(this);
  }
  reply() {
    this.dispatchEvent(new MessageEvent('message', { data: { type: 'result', result: { kind: 'unsolved' } } }));
  }
}

afterEach(() => {
  render(null, document.body);
  workers.length = 0;
  vi.unstubAllGlobals();
});

describe('Accessible mission duration authoring', () => {
  it('uses the selected duration for validation and retains it after a failed solution', async () => {
    vi.stubGlobal('Worker', ValidationWorker);
    render(
      <CustomMissionDraftPanel
        design={{ parts: [part('ball', 'ball', 480, 100), part('beam', 'beam', 480, 300)], links: [] }}
        initial={{
          title: 'Catch',
          description: 'Catch the ball.',
          hint: '',
          targetId: 'ball',
          lockedIds: [],
          x: 480,
          y: 270,
        }}
        onClose={() => undefined}
      />,
      document.body,
    );
    const select = document.querySelector<HTMLSelectElement>('select[name="mission-time-limit"]')!;
    expect(select.value).toBe('900');
    select.value = '60';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    await vi.waitFor(() => expect(select.value).toBe('60'));
    await expect(document.body).toBeAccessible();
    const validate = [...document.querySelectorAll('button')].find((button) =>
      button.textContent?.includes('Validate reference locally'),
    );
    validate?.click();
    await vi.waitFor(() => expect(workers).toHaveLength(1));
    expect(workers[0].postMessage).toHaveBeenCalledWith(
      expect.objectContaining({
        kind: 'draft',
        draft: expect.objectContaining({ maxTicks: 60 }),
      }),
      [],
    );
    workers[0].reply();
    await vi.waitFor(() => expect(document.body.textContent).toContain('within 60 ticks'));
    expect(select.value).toBe('60');
    expect(select.disabled).toBe(false);
    await expect(document.body).toBeAccessible();
  });
});
