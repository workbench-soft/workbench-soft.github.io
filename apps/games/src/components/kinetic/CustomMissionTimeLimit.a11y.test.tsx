// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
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
}
const design = { parts: [part('ball', 'ball', 480, 100), part('beam', 'beam', 480, 300)], links: [] };
const initial = { title: 'Catch', description: 'Catch the ball.', hint: '', targetId: 'ball', lockedIds: [] };
const limit = () => document.querySelector<HTMLSelectElement>('select[name="mission-time-limit"]')!;
const unsolved = { type: 'result', result: { kind: 'unsolved' } };

afterEach(() => {
  render(null, document.body);
  workers.length = 0;
  vi.unstubAllGlobals();
});

describe('Selected mission duration', () => {
  beforeEach(async () => {
    vi.stubGlobal('Worker', ValidationWorker);
    render(
      <CustomMissionDraftPanel design={design} initial={{ ...initial, x: 480, y: 270 }} onClose={() => undefined} />,
      document.body,
    );
    expect(limit().value).toBe('900');
    limit().value = '60';
    limit().dispatchEvent(new Event('change', { bubbles: true }));
    await vi.waitFor(() => expect(limit().value).toBe('60'));
  });

  it('keeps the selected duration', () => {
    expect(limit().value).toBe('60');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Mission duration after a failed solution', () => {
  beforeEach(async () => {
    vi.stubGlobal('Worker', ValidationWorker);
    render(
      <CustomMissionDraftPanel design={design} initial={{ ...initial, x: 480, y: 270 }} onClose={() => undefined} />,
      document.body,
    );
    limit().value = '60';
    limit().dispatchEvent(new Event('change', { bubbles: true }));
    await vi.waitFor(() => expect(limit().value).toBe('60'));
    Array.from(document.querySelectorAll('button'))
      .find((button) => button.textContent?.includes('Validate reference locally'))
      ?.click();
    await vi.waitFor(() => expect(workers).toHaveLength(1));
    expect(workers[0].postMessage).toHaveBeenCalledWith(
      expect.objectContaining({ kind: 'draft', draft: expect.objectContaining({ maxTicks: 60 }) }),
      [],
    );
    workers[0].dispatchEvent(new MessageEvent('message', { data: unsolved }));
    await vi.waitFor(() => expect(document.body.textContent).toContain('within 60 ticks'));
  });

  it('uses the selected duration for validation and retains it after a failed solution', () => {
    expect(limit().value).toBe('60');
    expect(limit().disabled).toBe(false);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
