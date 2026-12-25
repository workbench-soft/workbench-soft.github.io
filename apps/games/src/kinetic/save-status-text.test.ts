import { expect, it } from 'vitest';
import { saveLabels, saveStatusText } from './save-status.ts';

it('names the edits that wait to be sent', () => {
  expect(saveStatusText('waiting', 2)).toBe(saveLabels.waiting + ' 2 edits waiting to send.');
  expect(saveStatusText('saved', 0)).toBe(saveLabels.saved);
});
