// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Blueprint } from '../../shared/machine.ts';
import { createCustomDraft } from '../../shared/machine-custom-draft.ts';
import { part } from '../../shared/machine-puzzle-builder.ts';
import { CustomMissionDraftEntry } from './CustomMissionDraftEntry.tsx';
import { shown } from './dom-test-support.ts';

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
const snapshot = vi.fn<() => Blueprint | undefined>();
const picker = () => document.querySelector<HTMLInputElement>('input[type="file"]')!;
const invalid = 'This file is not a mission file Kinetic can open.';
afterEach(() => render(null, document.body));

describe('Invalid private mission file', () => {
  beforeEach(async () => {
    snapshot.mockClear();
    render(<CustomMissionDraftEntry snapshot={snapshot} />, document.body);
    Object.defineProperty(picker(), 'files', { value: [mission('{')], configurable: true });
    picker().dispatchEvent(new Event('change', { bubbles: true }));
    await vi.waitFor(() => {
      if (!shown(invalid, '//output')) throw new Error('Missing invalid');
    });
  });

  it('reports invalid files and permits a retry', () => {
    expect(picker().disabled).toBe(false);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Retried private mission file', () => {
  beforeEach(async () => {
    snapshot.mockClear();
    render(<CustomMissionDraftEntry snapshot={snapshot} />, document.body);
    Object.defineProperty(picker(), 'files', { value: [mission('{')], configurable: true });
    picker().dispatchEvent(new Event('change', { bubbles: true }));
    await vi.waitFor(() => {
      if (!shown(invalid, '//output')) throw new Error('Missing invalid');
    });
    Object.defineProperty(picker(), 'files', { value: [mission(JSON.stringify(draft))], configurable: true });
    picker().dispatchEvent(new Event('change', { bubbles: true }));
    await vi.waitFor(() => {
      if (!shown('Private mission draft', '//h3')) throw new Error("Missing 'Private mission draft'");
    });
  });

  it('opens the retry without modifying the workshop', () => {
    expect(snapshot).not.toHaveBeenCalled();
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
