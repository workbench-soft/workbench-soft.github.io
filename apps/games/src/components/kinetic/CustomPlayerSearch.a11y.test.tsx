// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CustomPlayerPanel } from './CustomPlayerPanel.tsx';
import { customAttemptFixture } from '../../kinetic/custom-attempt-fixture.ts';
import { part } from '../../shared/machine-puzzle-builder.ts';
import { buttonNamed, shown } from './dom-test-support.ts';

const workers: SearchWorker[] = [];
class SearchWorker extends EventTarget {
  terminate = vi.fn<() => void>();
  postMessage = vi.fn<Worker['postMessage']>();
  constructor() {
    super();
    workers.push(this);
  }
}
const challenge = customAttemptFixture();
const initial = [part('player-0', 'beam', 480, 300)];
const label = 'Search nearby support positions';
const found = { type: 'result', result: { kind: 'alternative', candidateIndex: 0, ticks: 130 } };
afterEach(() => {
  render(null, document.body);
  workers.length = 0;
  vi.unstubAllGlobals();
});

describe('Explicit nearby placement suggestion', () => {
  beforeEach(async () => {
    vi.stubGlobal('Worker', SearchWorker);
    render(<CustomPlayerPanel challenge={challenge} initial={initial} onClose={() => undefined} />, document.body);
    if (workers.length !== 0) throw new Error('Expected workers to have length 0');
    buttonNamed(label)?.click();
    await vi.waitFor(() => {
      if (buttonNamed('Cancel test') === undefined) throw new Error("Missing buttonNamed('Cancel test')");
    });
    if (buttonNamed(label)?.disabled !== true) throw new Error('Expected buttonNamed(label)?.disabled to be true');
    if (buttonNamed('Test construction')?.disabled !== true)
      throw new Error("Expected buttonNamed('Test construction')?.disabled to be true");
    workers[0].dispatchEvent(new MessageEvent('message', { data: found }));
    await vi.waitFor(() => {
      if (!shown('Nearby solution found at (504, 300)'))
        throw new Error("Missing text 'Nearby solution found at (504, 300)'");
    });
  });

  it('starts only on request, announces coordinates and preserves the construction', () => {
    expect(document.body.textContent).toContain('Platform at (480, 300)');
    expect(document.body.textContent).toContain('Parts used: 1 / 1');
    expect(workers[0].terminate).toHaveBeenCalledOnce();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
