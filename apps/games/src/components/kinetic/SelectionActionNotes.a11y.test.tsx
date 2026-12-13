// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { SelectionActionNotes } from './SelectionActionNotes.tsx';
import type { SelectionActionModel } from '../../kinetic/selection-action-model.ts';

afterEach(() => render(null, document.body));

const model: SelectionActionModel = {
  count: 1,
  copyNote: 'Copies keep all internal connections.',
  editReason: '',
  duplicateReason: '',
  deleteReason: '',
  copy: true,
  paste: true,
  duplicate: true,
  delete: true,
};
const blocked = { ...model, editReason: 'Wait for the pending edit to be confirmed.' };
const help = () => document.querySelector<HTMLDetailsElement>('#selection-action-help');

describe('Compact selection action explanations', () => {
  beforeEach(() => {
    render(<SelectionActionNotes model={model} />, document.body);
  });

  it('retains the full descriptions without using first-screen space', () => {
    expect(help()?.open).toBe(false);
    expect(document.querySelector('.selection-action-reason')).toBeNull();
    expect(document.querySelector('#group-delete-note')?.textContent).toContain('Delete removes');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Expanded selection action explanations', () => {
  beforeEach(() => {
    render(<SelectionActionNotes model={model} />, document.body);
    document.querySelector<HTMLDetailsElement>('#selection-action-help')!.open = true;
  });

  it('shows the full descriptions on request', () => {
    expect(help()?.open).toBe(true);
    expect(document.querySelector('#group-delete-note')?.textContent).toContain('Delete removes');
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});

describe('Blocked selection action explanation', () => {
  beforeEach(() => {
    render(<SelectionActionNotes model={blocked} />, document.body);
  });

  it('immediately exposes the current blocking reason', () => {
    expect(document.querySelector('.selection-action-reason')?.textContent).toBe(blocked.editReason);
    expect(help()?.open).toBe(false);
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
