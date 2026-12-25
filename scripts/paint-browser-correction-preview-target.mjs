import assert from 'node:assert/strict';
import { drag } from './paint-browser-move.mjs';

// Every target covers the neutral sample at the centre, where the timing reads its pixel.
export const previewTargets = {
  layer: { label: 'Layer preview: Before / After', prepare: async () => {} },
  selection: {
    label: 'Layer preview: Before / After',
    async prepare(page) {
      await page.locator('[data-tool="rectSelect"]').click();
      await page.locator('#selectionFeather').fill('6');
      await drag(page, { x: 1400, y: 300 }, { x: 3600, y: 1700 });
    },
  },
  composition: {
    label: 'Composition preview: Before / After',
    prepare: (page) => page.locator('#colorCorrectionTarget').selectOption('composition'),
  },
};

export async function verifyPreviewTarget(dialog, name) {
  assert.equal(await dialog.getAttribute('data-correction-target'), name);
}
