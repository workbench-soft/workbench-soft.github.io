// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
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
const raw = JSON.stringify(createPlayerAttempt(fixture, [part('player-0', 'beam', 480, 300)]));
const file = new File([raw], 'example.player-mission.json');
Object.defineProperty(file, 'text', { value: async () => raw });
afterEach(() => render(null, document.body));

describe('Portable player attempt', () => {
  beforeEach(async () => {
    render(<CustomPlayerEntry />, document.body);
    const picker = document.querySelector<HTMLInputElement>('input[type="file"]')!;
    Object.defineProperty(picker, 'files', { value: [file], configurable: true });
    picker.dispatchEvent(new Event('change', { bubbles: true }));
    await vi.waitFor(() => {
      if (document.querySelector('h3')?.textContent !== 'Delivery challenge')
        throw new Error("Expected document.querySelector('h3')?.textContent to be 'Delivery challenge'");
    });
  });

  it('restores added parts and remaining stock without restoring victory', () => {
    expect(document.body.textContent).toContain('Parts used: 1 / 1');
    expect(document.body.textContent).toContain('Platform at (480, 300)');
    expect(document.querySelector<HTMLButtonElement>('button[type="submit"]')?.disabled).toBe(true);
    expect(document.body.textContent).not.toContain('Solved locally');
    expect(document.body.textContent).toContain('Export attempt file');
    expect(document.body.textContent).toContain('Save attempt checkpoint');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
