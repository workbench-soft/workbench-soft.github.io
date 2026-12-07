// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CustomPlayerPanel } from './CustomPlayerPanel.tsx';
import { customAttemptFixture } from '../../kinetic/custom-attempt-fixture.ts';
import { part } from '../../shared/machine-puzzle-builder.ts';

const workers: SearchWorker[] = [];
class SearchWorker extends EventTarget {
  terminate = vi.fn<() => void>();
  postMessage = vi.fn<Worker['postMessage']>();
  constructor() {
    super();
    workers.push(this);
  }
  reply(result: unknown) {
    this.dispatchEvent(new MessageEvent('message', { data: { type: 'result', result } }));
  }
}

function button(label: string) {
  return [...document.querySelectorAll('button')].find((item) => item.textContent?.trim() === label);
}

afterEach(() => {
  render(null, document.body);
  workers.length = 0;
  vi.unstubAllGlobals();
});

describe('Explicit nearby placement suggestion', () => {
  it('starts only on request, announces coordinates and preserves the construction', async () => {
    vi.stubGlobal('Worker', SearchWorker);
    render(
      <CustomPlayerPanel
        challenge={customAttemptFixture()}
        initial={[part('player-0', 'beam', 480, 300)]}
        onClose={() => undefined}
      />,
      document.body,
    );
    expect(workers).toHaveLength(0);
    const label = 'Search nearby support positions';
    button(label)?.click();
    await vi.waitFor(() => expect(button('Cancel test')).toBeDefined());
    expect(button(label)?.disabled).toBe(true);
    expect(button('Test construction')?.disabled).toBe(true);
    workers[0].reply({ kind: 'alternative', candidateIndex: 0, ticks: 130 });
    await vi.waitFor(() => expect(document.body.textContent).toContain('Nearby solution found at (504, 300)'));
    expect(document.body.textContent).toContain('Platform at (480, 300)');
    expect(document.body.textContent).toContain('Parts used: 1 / 1');
    expect(workers[0].terminate).toHaveBeenCalledOnce();
    await expect(document.body).toBeAccessible();
  });
});
