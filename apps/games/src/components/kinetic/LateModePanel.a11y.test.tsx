// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LateModePanel } from './LateModePanel.tsx';
import { freeMode } from '../../shared/machine-mode-types.ts';
import { modeCopy } from '../../kinetic/mode-copy.ts';

const text = modeCopy('en');
const connected = new Set(['h']);
const players = [{ participantId: 'h', ready: true, joined: 0 }];
const view = { state: { ...freeMode(-1), host: 'h', players }, you: 'h', skew: 0 };
// The first load compiles the file, so it can take longer than the default second.
const loadTime = { timeout: 8_000 };
const title = () => document.querySelector('summary')?.textContent;
const page = (shown?: typeof view) => (
  <main>
    <h1>Room</h1>
    <LateModePanel view={shown} text={text} canPlay connected={connected} onCommand={() => {}} />
  </main>
);

afterEach(() => render(null, document.body));

describe('Game mode panel before the room sends its mode', () => {
  beforeEach(() => {
    render(page(), document.body);
  });

  it('adds nothing to the page', () => {
    expect(document.querySelector('main')?.innerHTML).toBe('<h1>Room</h1>');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Game mode panel once its file has loaded', () => {
  let first: string | null | undefined;

  beforeEach(async () => {
    render(page(view), document.body);
    first = document.querySelector('output')?.textContent;
    await vi.waitFor(() => {
      if (!title()) throw new Error('The mode panel did not load');
    }, loadTime);
  });

  it('shows the wait, then the panel', () => {
    expect(first).toBe('Loading…');
    expect(title()).toContain(text.title);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Game mode panel after the connection drops', () => {
  beforeEach(async () => {
    render(page(view), document.body);
    await vi.waitFor(() => {
      if (!title()) throw new Error('The mode panel did not load');
    }, loadTime);
    render(page(), document.body);
  });

  it('leaves the page', () => {
    expect(document.querySelector('main')?.innerHTML).toBe('<h1>Room</h1>');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
