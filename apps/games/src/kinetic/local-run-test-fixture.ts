import { expect } from 'vitest';
import { newDraft } from './local-draft-record.ts';
import { applyEdit } from '../shared/machine-commands.ts';

export function localRunProject() {
  const draft = newDraft({
    schemaVersion: 1,
    catalogVersion: 1,
    name: 'Local circuit',
    savedAt: 1,
    level: -1,
    design: {
      parts: [
        { id: 'ball', kind: 'ball', x: 400, y: 100, a: 0 },
        { id: 'beam', kind: 'beam', x: 400, y: 300, a: 0 },
        { id: 'switch', kind: 'manualSwitch', x: 200, y: 200, a: 0 },
        { id: 'wheel', kind: 'switchedWheel', x: 600, y: 200, a: 0 },
      ],
      links: [],
    },
  });
  expect(applyEdit(draft.backup.design, -1, { t: 'link', from: 'switch', to: 'wheel' }, () => 'wire-a')).toBe(true);
  return draft;
}
