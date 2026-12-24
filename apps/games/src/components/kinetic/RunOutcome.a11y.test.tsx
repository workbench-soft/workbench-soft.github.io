// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { runOutcomeCopy } from '../../kinetic/run-outcome-copy.ts';
import { RunOutcome } from './RunOutcome.tsx';

const timeout = { kind: 'timeout' as const, done: 1, total: 3, actions: true, hint: true, viewer: false, status: '' };
const viewer = { ...timeout, viewer: true, actions: false };
const h = { onFix: vi.fn<() => void>(), onRetry: vi.fn<() => void>(), onHint: vi.fn<() => void>() };
const de = runOutcomeCopy('de');
const en = runOutcomeCopy('en');

afterEach(() => render(null, document.body));

describe('Accessible run outcome', () => {
  beforeEach(() => {
    render(<RunOutcome model={timeout} copy={de} {...h} />, document.body);
  });

  it('names the timeout, its progress and three keyboard and touch actions', () => {
    expect(document.querySelector('section')!.lang).toBe('de');
    expect(document.querySelector('h2')?.textContent).toBe('Zeit abgelaufen');
    expect(document.querySelector('.run-outcome-progress')?.textContent).toBe('1 von 3 Zielen erfüllt');
    expect(Array.from(document.querySelectorAll('button')).map((b) => b.textContent)).toEqual([
      'Konstruktion korrigieren',
      'Erneut versuchen',
      'Hinweis zeigen',
    ]);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Run outcome with equal objective labels', () => {
  beforeEach(() => {
    const unmet = [
      { index: 0, label: 'Goal' },
      { index: 2, label: 'Goal' },
    ];
    render(<RunOutcome model={timeout} copy={de} unmet={unmet} {...h} />, document.body);
  });

  it('keeps both objectives', () => {
    expect(Array.from(document.querySelectorAll('li'), (item) => item.textContent)).toEqual(['Goal', 'Goal']);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Run outcome actions', () => {
  beforeEach(() => {
    h.onFix.mockClear();
    h.onRetry.mockClear();
    h.onHint.mockClear();
    render(<RunOutcome model={timeout} copy={de} {...h} />, document.body);
    document.querySelectorAll('button')[0]!.click();
    document.querySelectorAll('button')[1]!.click();
    document.querySelectorAll('button')[2]!.click();
  });

  it('runs each action once', () => {
    expect(h.onFix).toHaveBeenCalledTimes(1);
    expect(h.onRetry).toHaveBeenCalledTimes(1);
    expect(h.onHint).toHaveBeenCalledTimes(1);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Run outcome for a viewer', () => {
  beforeEach(() => {
    render(<RunOutcome model={viewer} copy={en} {...h} />, document.body);
  });

  it('explains viewer restrictions instead of offering disabled controls', () => {
    expect(document.querySelectorAll('button')).toHaveLength(0);
    expect(document.body.textContent).toContain('Only editors can reset or retry.');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
