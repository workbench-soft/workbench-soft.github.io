// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { runOutcomeCopy } from '../../kinetic/run-outcome-model.ts';
import { RunOutcome } from './RunOutcome.tsx';

const paused = { kind: 'paused' as const, status: '' };
const h = { onFix: vi.fn<() => void>(), onRetry: vi.fn<() => void>(), onHint: vi.fn<() => void>() };
const en = runOutcomeCopy('en');
const ja = runOutcomeCopy('ja');

afterEach(() => render(null, document.body));

describe('Paused run outcome', () => {
  beforeEach(() => {
    render(<RunOutcome model={paused} copy={ja} {...h} />, document.body);
  });

  it('explains what Resume and Reset do while paused', () => {
    expect(document.querySelector('.run-outcome-paused')?.textContent).toContain('一時停止中');
    expect(document.querySelector('output')?.hidden).toBe(true);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Run outcome in edit', () => {
  beforeEach(() => {
    render(
      <main>
        <h1>Kinetic</h1>
        <RunOutcome model={undefined} copy={en} {...h} />
      </main>,
      document.body,
    );
  });

  it('renders nothing visible in edit', () => {
    expect(document.querySelector('section, .run-outcome-paused')).toBeNull();
    expect(document.querySelector('output')?.hidden).toBe(true);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
