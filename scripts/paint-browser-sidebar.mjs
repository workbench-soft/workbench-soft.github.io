import assert from 'node:assert/strict';

export async function verifyPaintSidebar(page) {
  const state = await page.evaluate(() => {
    const panel = document.querySelector('aside.options');
    const color = document.getElementById('color');
    const size = document.getElementById('size');
    const layers = panel.querySelector('.layer-panel');
    const hints = document.getElementById('modifierHints');
    const rect = color.getBoundingClientRect();
    const bounds = panel.getBoundingClientRect();
    return {
      colorBeforeLayers: !!(color.compareDocumentPosition(layers) & Node.DOCUMENT_POSITION_FOLLOWING),
      sizeBeforeHints: !!(size.compareDocumentPosition(hints) & Node.DOCUMENT_POSITION_FOLLOWING),
      colorWithinPanel: rect.top >= bounds.top && rect.bottom <= bounds.bottom,
      shortcutsOpen: panel.querySelector('details').open,
    };
  });
  assert.deepEqual(
    state,
    {
      colorBeforeLayers: true,
      sizeBeforeHints: true,
      colorWithinPanel: true,
      shortcutsOpen: false,
    },
    'Essential brush controls precede layers and optional reference in both editor shells',
  );
}
