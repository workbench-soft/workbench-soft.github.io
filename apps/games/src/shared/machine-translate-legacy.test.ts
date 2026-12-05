import { describe, expect, it } from 'vitest';
import { editFingerprint, type EditEnvelope } from './machine-edit-envelope.ts';
import type { Command } from './machine-commands.ts';

const part = { id: 'ball-1', kind: 'ball' as const, x: 100, y: 100, a: 0 };
// Golden v1 digests retain replay compatibility with receipts saved before translation support.
const cases: [Command, string][] = [
  [{ t: 'put', part }, '3848dc0a20944deaf279a7bc54412eb22ac1dde06b320ba7b76ee746f92daa60'],
  [
    { t: 'edit', base: part, part: { ...part, x: 120 } },
    '6bb2c7fd1cf45e5fc0186bd973bf4256c34d5a80311899265031e33999735e9b',
  ],
  [
    { t: 'put', part: { ...part, id: 'timer-1', kind: 'adjustableTimer', delayTicks: 37 } },
    'c186122fe2b8dd636118e0e9061778260bd99cd3267e3d4ff8b2864dfb39b014',
  ],
  [{ t: 'link', from: 'ball-1', to: 'ball-2' }, 'de0f551585466b71ddfa51456f522c85e58ac8d43c9cabf8e7e0ee63c46c0fac'],
  [
    { t: 'link', from: 'ball-1', to: 'ball-2', targetPort: 'set' },
    'db960e76526a3e791f066aee798e3a6fbf1897cf555fcd283fa9aec4cb361faf',
  ],
  [{ t: 'delete', id: 'ball-1' }, '8717d4c3b2eb64b986b17a7a3b0d435aaadc84dd68681e490d3145f779a114aa'],
  [{ t: 'unlink', id: 'link-1' }, '5940dd1de96c2bb19c7d8a232a7ed0300345c7389cc779b94a04cee673c43e2c'],
  [{ t: 'disconnect', id: 'ball-1' }, '9295d3797be8af7157a86567176dee9a9614b05f8e77b330ff5fc3de37c68bb1'],
];

describe('Legacy receipt fingerprint compatibility', () => {
  it('keeps the exact digest of every existing edit operation and historical timer suffix', async () => {
    for (const [edit, expected] of cases) {
      const envelope: EditEnvelope = {
        t: 'edit-command',
        v: 1,
        commandId: 'cccccccc-cccc-4ccc-cccc-cccccccccccc',
        expectedRev: 3,
        edit,
      };
      expect(await editFingerprint(envelope)).toBe(expected);
    }
  });
});
