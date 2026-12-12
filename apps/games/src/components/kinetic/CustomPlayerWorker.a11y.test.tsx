// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CustomPlayerPanel } from './CustomPlayerPanel.tsx';
import { customAttemptFixture } from '../../kinetic/custom-attempt-fixture.ts';
import { part } from '../../shared/machine-puzzle-builder.ts';
import { buttonNamed, shown } from './dom-test-support.ts';

const workers: LocalWorker[] = [];
class LocalWorker extends EventTarget {
  terminate = vi.fn<() => void>();
  postMessage = vi.fn<Worker['postMessage']>();
  constructor() {
    super();
    workers.push(this);
  }
}
const challenge = customAttemptFixture();
const initial = [part('player-0', 'beam', 480, 300)];
const solved = { type: 'result', result: { kind: 'solved', ticks: 130 } };
afterEach(() => {
  render(null, document.body);
  workers.length = 0;
  vi.unstubAllGlobals();
});

describe('Isolated player verification running', () => {
  beforeEach(async () => {
    vi.stubGlobal('Worker', LocalWorker);
    render(<CustomPlayerPanel challenge={challenge} initial={initial} onClose={() => undefined} />, document.body);
    buttonNamed('Test construction')?.click();
    await vi.waitFor(() => {
      if (buttonNamed('Cancel test') === undefined) throw new Error("Missing buttonNamed('Cancel test')");
    });
  });

  it('runs one worker and blocks a second test', () => {
    expect(workers).toHaveLength(1);
    expect(buttonNamed('Test construction')?.disabled).toBe(true);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Isolated player verification cancelled', () => {
  beforeEach(async () => {
    vi.stubGlobal('Worker', LocalWorker);
    render(<CustomPlayerPanel challenge={challenge} initial={initial} onClose={() => undefined} />, document.body);
    buttonNamed('Test construction')?.click();
    await vi.waitFor(() => {
      if (buttonNamed('Cancel test') === undefined) throw new Error("Missing buttonNamed('Cancel test')");
    });
    buttonNamed('Cancel test')?.click();
    await vi.waitFor(() => {
      if (!shown('Simulation cancelled')) throw new Error("Missing text 'Simulation cancelled'");
    });
    workers[0].dispatchEvent(new MessageEvent('message', { data: solved }));
  });

  it('ignores a late verdict without losing the construction', () => {
    expect(workers[0].terminate).toHaveBeenCalledOnce();
    expect(document.body.textContent).toContain('Parts used: 1 / 1');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
