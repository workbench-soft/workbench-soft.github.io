// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, describe, expect, it } from 'vitest';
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

describe('Compact selection action explanations', () => {
  it('retains the full descriptions without using first-screen space', async () => {
    render(<SelectionActionNotes model={model} />, document.body);
    const details = document.querySelector<HTMLDetailsElement>('#selection-action-help')!;
    expect(details.open).toBe(false);
    expect(document.querySelector('.selection-action-reason')).toBeNull();
    expect(document.querySelector('#group-delete-note')?.textContent).toContain('Delete removes');
    details.open = true;
    await expect(document.body).toBeAccessible();
  });

  it('immediately exposes the current blocking reason', async () => {
    const reason = 'Wait for the pending edit to be confirmed.';
    render(<SelectionActionNotes model={{ ...model, editReason: reason }} />, document.body);
    expect(document.querySelector('.selection-action-reason')?.textContent).toBe(reason);
    expect(document.querySelector<HTMLDetailsElement>('#selection-action-help')?.open).toBe(false);
    await expect(document.body).toBeAccessible();
  });
});
