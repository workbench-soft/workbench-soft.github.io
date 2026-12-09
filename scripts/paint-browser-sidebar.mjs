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
      sizeInPanel: panel.contains(size),
      hintsOutsidePanel: !!hints && !panel.contains(hints),
      colorWithinPanel: rect.top >= bounds.top && rect.bottom <= bounds.bottom,
      shortcutsInPanel: !!panel.querySelector('details'),
    };
  });
  assert.deepEqual(
    state,
    {
      colorBeforeLayers: true,
      sizeInPanel: true,
      hintsOutsidePanel: true,
      colorWithinPanel: true,
      shortcutsInPanel: false,
    },
    'Essential brush controls precede layers, with the shortcut reference outside the sidebar in both editor shells',
  );
}
