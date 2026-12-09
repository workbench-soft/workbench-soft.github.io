// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { runOutcomeCopy } from '../../kinetic/run-outcome-model.ts';
import { RunOutcome } from './RunOutcome.tsx';

const timeout = { kind: 'timeout' as const, done: 1, total: 3, actions: true, hint: true, viewer: false, status: '' };
const handlers = () => ({ onFix: vi.fn<() => void>(), onRetry: vi.fn<() => void>(), onHint: vi.fn<() => void>() });

afterEach(() => render(null, document.body));

describe('Accessible run outcome', () => {
  it('names the timeout, its progress and three keyboard and touch actions', async () => {
    const h = handlers();
    render(<RunOutcome model={timeout} copy={runOutcomeCopy('de')} {...h} />, document.body);
    const section = document.querySelector('section')!;
    expect(section.lang).toBe('de');
    expect(document.querySelector('h2')?.textContent).toBe('Zeit abgelaufen');
    expect(document.querySelector('.run-outcome-progress')?.textContent).toBe('1 von 3 Zielen erfüllt');
    const buttons = [...document.querySelectorAll('button')];
    expect(buttons.map((b) => b.textContent)).toEqual([
      'Konstruktion korrigieren',
      'Erneut versuchen',
      'Hinweis zeigen',
    ]);
    buttons.forEach((b) => b.click());
    expect(h.onFix).toHaveBeenCalledTimes(1);
    expect(h.onRetry).toHaveBeenCalledTimes(1);
    expect(h.onHint).toHaveBeenCalledTimes(1);
    await expect(document.body).toBeAccessible();
  });

  it('explains viewer restrictions instead of offering disabled controls', async () => {
    render(
      <RunOutcome model={{ ...timeout, viewer: true, actions: false }} copy={runOutcomeCopy('en')} {...handlers()} />,
      document.body,
    );
    expect(document.querySelectorAll('button')).toHaveLength(0);
    expect(document.body.textContent).toContain('Only editors can reset or retry.');
    await expect(document.body).toBeAccessible();
  });

  it('explains what Resume and Reset do while paused', async () => {
    render(
      <RunOutcome model={{ kind: 'paused', status: '' }} copy={runOutcomeCopy('ja')} {...handlers()} />,
      document.body,
    );
    expect(document.querySelector('.run-outcome-paused')?.textContent).toContain('一時停止中');
    expect(document.querySelector('output')?.hidden).toBe(true);
    await expect(document.body).toBeAccessible();
  });

  it('renders nothing visible in edit', () => {
    render(<RunOutcome model={undefined} copy={runOutcomeCopy('en')} {...handlers()} />, document.body);
    expect(document.querySelector('section, .run-outcome-paused')).toBeNull();
    expect(document.querySelector('output')?.hidden).toBe(true);
  });
});
