// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CustomPlayerEntry } from './CustomPlayerEntry.tsx';
import { REPLAY_ENGINE } from '../../shared/machine-checkpoint.ts';
import { part } from '../../shared/machine-puzzle-builder.ts';
import { shown } from './dom-test-support.ts';

const fixture = {
  schemaVersion: 1,
  kind: 'kinetic-player-challenge',
  engine: REPLAY_ENGINE,
  maxTicks: 900,
  level: {
    title: 'Delivery challenge',
    description: 'Catch the ball.',
    parts: [part('challenge-0', 'ball', 480, 100)],
    goals: [{ kind: 'deliver', id: 'challenge-0', x: 480, y: 270, maxSpeed: 35 }],
    inventory: { beam: 1 },
    budget: 1,
  },
};
const raw = JSON.stringify(fixture);
function mission(text: string) {
  const file = new File([text], 'example.player-mission.json');
  Object.defineProperty(file, 'text', { value: async () => text });
  return file;
}
const picker = () => document.querySelector<HTMLInputElement>('input[type="file"]')!;
afterEach(() => render(null, document.body));

describe('Player challenge entry with a bad import', () => {
  beforeEach(async () => {
    render(<CustomPlayerEntry />, document.body);
    Object.defineProperty(picker(), 'files', { value: [mission('{')], configurable: true });
    picker().dispatchEvent(new Event('change', { bubbles: true }));
    await vi.waitFor(() => {
      if (!shown('This file is not a mission file', '//output')) throw new Error('Missing the import error');
    });
  });

  it('reports a bad import', () => {
    expect(document.querySelector('output')?.textContent).toContain(
      'This file is not a mission file Kinetic can open.',
    );
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Player challenge entry with a valid challenge', () => {
  beforeEach(async () => {
    render(<CustomPlayerEntry />, document.body);
    Object.defineProperty(picker(), 'files', { value: [mission(raw)], configurable: true });
    picker().dispatchEvent(new Event('change', { bubbles: true }));
    await vi.waitFor(() => {
      if (document.querySelector('h3')?.textContent !== 'Delivery challenge')
        throw new Error("Expected document.querySelector('h3')?.textContent to be 'Delivery challenge'");
    });
    await vi.waitFor(() => {
      if (document.activeElement !== document.querySelector('h3'))
        throw new Error("Expected document.activeElement to be document.querySelector('h3')");
    });
  });

  it('opens a valid challenge with accessible controls', () => {
    expect(document.querySelector('svg')?.getAttribute('role')).toBe('img');
    expect(document.querySelector<HTMLButtonElement>('button[type="submit"]')?.disabled).toBe(false);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Player challenge entry after closing the attempt', () => {
  beforeEach(async () => {
    render(<CustomPlayerEntry />, document.body);
    Object.defineProperty(picker(), 'files', { value: [mission(raw)], configurable: true });
    picker().dispatchEvent(new Event('change', { bubbles: true }));
    await vi.waitFor(() => {
      if (document.activeElement !== document.querySelector('h3'))
        throw new Error("Expected document.activeElement to be document.querySelector('h3')");
    });
    (shown('Close player attempt', '//button') as HTMLButtonElement | null)?.click();
    await vi.waitFor(() => {
      if (document.activeElement !== picker()) throw new Error('Expected document.activeElement to be picker()');
    });
  });

  it('returns focus to the file picker', () => {
    expect(document.activeElement).toBe(picker());
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
