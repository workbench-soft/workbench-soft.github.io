// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CustomPlayerPanel } from './CustomPlayerPanel.tsx';
import { customAttemptFixture } from '../../kinetic/custom-attempt-fixture.ts';
import { part } from '../../shared/machine-puzzle-builder.ts';

const workers: LocalWorker[] = [];
class LocalWorker extends EventTarget {
  terminate = vi.fn<() => void>();
  postMessage = vi.fn<Worker['postMessage']>();
  constructor() {
    super();
    workers.push(this);
  }
  reply(value: unknown) {
    this.dispatchEvent(new MessageEvent('message', { data: value }));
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

describe('Accessible isolated player verification', () => {
  it('can cancel, retry and accept a worker verdict without losing the construction', async () => {
    vi.stubGlobal('Worker', LocalWorker);
    render(
      <CustomPlayerPanel
        challenge={customAttemptFixture()}
        initial={[part('player-0', 'beam', 480, 300)]}
        onClose={() => undefined}
      />,
      document.body,
    );
    button('Test construction')?.click();
    await vi.waitFor(() => expect(button('Cancel test')).toBeDefined());
    expect(workers).toHaveLength(1);
    expect(button('Test construction')?.disabled).toBe(true);
    await expect(document.body).toBeAccessible();
    button('Cancel test')?.click();
    await vi.waitFor(() => expect(document.body.textContent).toContain('Simulation cancelled'));
    workers[0].reply({ type: 'result', result: { kind: 'solved', ticks: 130 } });
    expect(workers[0].terminate).toHaveBeenCalledOnce();
    expect(document.body.textContent).toContain('Parts used: 1 / 1');
    button('Test construction')?.click();
    await vi.waitFor(() => expect(workers).toHaveLength(2));
    workers[1].reply({ type: 'result', result: { kind: 'solved', ticks: 130 } });
    await vi.waitFor(() => expect(document.body.textContent).toContain('Solved locally in 130 ticks'));
    expect(workers[1].terminate).toHaveBeenCalledOnce();
    expect(document.body.textContent).toContain('Parts used: 1 / 1');
    await expect(document.body).toBeAccessible();
  });
});
