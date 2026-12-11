// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CustomPlayerEntry } from './CustomPlayerEntry.tsx';
import { createPlayerAttempt } from '../../shared/machine-custom-attempt-record.ts';
import { REPLAY_ENGINE } from '../../shared/machine-checkpoint.ts';
import { part } from '../../shared/machine-puzzle-builder.ts';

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

function choose(raw: string) {
  const input = document.querySelector<HTMLInputElement>('input[type="file"]')!;
  const file = new File([raw], 'example.player-mission.json');
  Object.defineProperty(file, 'text', { value: async () => raw });
  Object.defineProperty(input, 'files', { value: [file], configurable: true });
  input.dispatchEvent(new Event('change', { bubbles: true }));
}

afterEach(() => render(null, document.body));

describe('Player challenge entry', () => {
  it('reports a bad import and opens a valid challenge with accessible controls', async () => {
    render(<CustomPlayerEntry />, document.body);
    choose('{');
    await vi.waitFor(() =>
      expect(document.querySelector('output')?.textContent).toContain(
        'This file is not a mission file Kinetic can open.',
      ),
    );
    await expect(document.body).toBeAccessible();
    choose(JSON.stringify(fixture));
    await vi.waitFor(() => expect(document.querySelector('h3')?.textContent).toBe('Delivery challenge'));
    await vi.waitFor(() => expect(document.activeElement).toBe(document.querySelector('h3')));
    expect(document.querySelector('svg')?.getAttribute('role')).toBe('img');
    expect(document.querySelector<HTMLButtonElement>('button[type="submit"]')?.disabled).toBe(false);
    await expect(document.body).toBeAccessible();
    const close = [...document.querySelectorAll('button')].find((button) =>
      button.textContent?.includes('Close player attempt'),
    );
    close?.click();
    await vi.waitFor(() => expect(document.activeElement).toBe(document.querySelector('input[type="file"]')));
  });
});

describe('Portable player attempt', () => {
  it('restores added parts and remaining stock without restoring victory', async () => {
    render(<CustomPlayerEntry />, document.body);
    choose(JSON.stringify(createPlayerAttempt(fixture, [part('player-0', 'beam', 480, 300)])));
    await vi.waitFor(() => expect(document.querySelector('h3')?.textContent).toBe('Delivery challenge'));
    expect(document.body.textContent).toContain('Parts used: 1 / 1');
    expect(document.body.textContent).toContain('Platform at (480, 300)');
    expect(document.querySelector<HTMLButtonElement>('button[type="submit"]')?.disabled).toBe(true);
    expect(document.body.textContent).not.toContain('Solved locally');
    expect(document.body.textContent).toContain('Export attempt file');
    expect(document.body.textContent).toContain('Save attempt checkpoint');
    await expect(document.body).toBeAccessible();
  });
});
