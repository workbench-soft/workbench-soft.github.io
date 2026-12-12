// @vitest-environment jsdom
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { SelectionActions } from './SelectionActions.tsx';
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
const clipboard = { busy: false, text: '', open: false, message: '', version: 0 };
const noop = () => undefined;

describe('Selection action descriptions', () => {
  beforeEach(() => {
    render(
      <SelectionActions
        model={model}
        clipboard={clipboard}
        onAction={noop}
        onOpen={noop}
        onText={noop}
        onPasteText={noop}
      />,
      document.body,
    );
  });

  it('describe each action from text outside the collapsed action details', () => {
    for (const id of ['copy-selection', 'paste-selection', 'duplicate', 'delete']) {
      const ids = String(document.getElementById(id)!.getAttribute('aria-describedby')).split(' ');
      for (const ref of ids) {
        const note = document.getElementById(ref);
        // Chromium computes an empty description from content of a closed details element.
        expect({ id, ref, text: !!note?.textContent, inDetails: !!note?.closest('details') }).toEqual({
          id,
          ref,
          text: true,
          inDetails: false,
        });
      }
    }
  });

  it('is accessible', async () => {
    await expect(document.body).toBeAccessible();
  });
});
