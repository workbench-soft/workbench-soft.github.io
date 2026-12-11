// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Blueprint } from '../../shared/machine.ts';
import { createCustomDraft } from '../../shared/machine-custom-draft.ts';
import { part } from '../../shared/machine-puzzle-builder.ts';
import { CustomMissionDraftEntry } from './CustomMissionDraftEntry.tsx';

const draft = createCustomDraft(
  { parts: [part('ball', 'ball', 480, 100), part('beam', 'beam', 480, 300)], links: [] },
  {
    title: 'Recovered mission',
    description: 'Catch the ball.',
    hint: 'Use a beam',
    targetId: 'ball',
    lockedIds: [],
    x: 480,
    y: 270,
  },
);

function select(raw: string) {
  const input = document.querySelector<HTMLInputElement>('input[type="file"]')!;
  const file = new File([raw], 'mission.private-mission.json');
  Object.defineProperty(file, 'text', { value: async () => raw });
  Object.defineProperty(input, 'files', { value: [file], configurable: true });
  input.dispatchEvent(new Event('change', { bubbles: true }));
}

afterEach(() => render(null, document.body));

describe('Reopen private mission draft', () => {
  it('reopens a draft without a live workshop, restores fields, and returns focus when closed', async () => {
    render(<CustomMissionDraftEntry />, document.body);
    await expect(document.body).toBeAccessible();
    select(JSON.stringify(draft));
    await vi.waitFor(() =>
      expect(document.querySelector<HTMLInputElement>('input[maxlength="80"]')?.value).toBe('Recovered mission'),
    );
    expect(document.querySelector<HTMLSelectElement>('select')?.value).toBe('challenge-0');
    expect(document.querySelector('output')?.textContent).toContain('Private draft reopened');
    await vi.waitFor(() => expect(document.activeElement?.textContent).toContain('Private mission draft'));
    await expect(document.body).toBeAccessible();
    document.querySelector<HTMLButtonElement>('.campaign-actions > button:last-of-type')!.click();
    await vi.waitFor(() => expect(document.activeElement).toBe(document.querySelector('input[type="file"]')));
  });

  it('reports invalid files and permits a retry without modifying the workshop', async () => {
    const snapshot = vi.fn<() => Blueprint | undefined>();
    render(<CustomMissionDraftEntry snapshot={snapshot} />, document.body);
    select('{');
    await vi.waitFor(() =>
      expect(document.querySelector('output')?.textContent).toContain(
        'This file is not a mission file Kinetic can open.',
      ),
    );
    expect(document.querySelector<HTMLInputElement>('input[type="file"]')?.disabled).toBe(false);
    await expect(document.body).toBeAccessible();
    select(JSON.stringify(draft));
    await vi.waitFor(() => expect(document.querySelector('h3')?.textContent).toContain('Private mission draft'));
    expect(snapshot).not.toHaveBeenCalled();
  });
});
