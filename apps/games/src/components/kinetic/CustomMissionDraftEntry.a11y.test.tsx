// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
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
function mission(raw: string) {
  const file = new File([raw], 'mission.private-mission.json');
  Object.defineProperty(file, 'text', { value: async () => raw });
  return file;
}
const picker = () => document.querySelector<HTMLInputElement>('input[type="file"]')!;
afterEach(() => render(null, document.body));

describe('Private mission draft entry', () => {
  beforeEach(() => {
    render(<CustomMissionDraftEntry />, document.body);
  });

  it('offers a private mission file picker', () => {
    expect(picker().disabled).toBe(false);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Reopened private mission draft', () => {
  beforeEach(async () => {
    render(<CustomMissionDraftEntry />, document.body);
    Object.defineProperty(picker(), 'files', { value: [mission(JSON.stringify(draft))], configurable: true });
    picker().dispatchEvent(new Event('change', { bubbles: true }));
    await vi.waitFor(() => {
      if (document.querySelector<HTMLInputElement>('input[maxlength="80"]')?.value !== 'Recovered mission')
        throw new Error('Expected document.querySelector<HTMLInputElement>(\'input[maxlength="80');
    });
    await vi.waitFor(() => {
      if (!document.activeElement?.textContent?.includes('Private mission draft'))
        throw new Error("Missing 'Private mission draft'");
    });
  });

  it('reopens a draft without a live workshop and restores fields', () => {
    expect(document.querySelector<HTMLSelectElement>('select')?.value).toBe('challenge-0');
    expect(document.querySelector('output')?.textContent).toContain('Private draft reopened');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Closed private mission draft', () => {
  beforeEach(async () => {
    render(<CustomMissionDraftEntry />, document.body);
    Object.defineProperty(picker(), 'files', { value: [mission(JSON.stringify(draft))], configurable: true });
    picker().dispatchEvent(new Event('change', { bubbles: true }));
    await vi.waitFor(() => {
      if (!document.activeElement?.textContent?.includes('Private mission draft'))
        throw new Error("Missing 'Private mission draft'");
    });
    document.querySelector<HTMLButtonElement>('.campaign-actions > button:last-of-type')!.click();
    await vi.waitFor(() => {
      if (document.activeElement !== picker()) throw new Error('Expected document.activeElement to be picker()');
    });
  });

  it('returns focus to the file picker when closed', () => {
    expect(document.activeElement).toBe(picker());
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
