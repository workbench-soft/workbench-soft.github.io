import assert from 'node:assert/strict';
import { collaborationPage, digest, draw } from './paint-browser-collaboration-utils.mjs';

// Entering shared mode must first protect unsaved work in the suspended local project.
export async function verifyLocalRecoveryBeforeSharing(browser, url, content) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  try {
    const page = await collaborationPage(context, url, content, errors);
    const blank = await digest(page);
    await draw(page, '#123456', { x: 280, y: 250 }, { x: 400, y: 250 });
    const local = await digest(page);
    assert.equal(await page.evaluate(() => window.paintCollaboration.initialize()), true);
    assert.equal(await digest(page), blank, 'Shared attachment displays only the supplied shared base');
    page.on('dialog', (dialog) => dialog.accept());
    await page.reload();
    await page.waitForFunction(() => {
      const canvas = document.getElementById('image');
      if (!canvas || canvas.width !== 960 || document.getElementById('undo')?.disabled !== false) return false;
      const pixel = canvas.getContext('2d').getImageData(320, 250, 1, 1).data;
      return pixel[0] === 18 && pixel[1] === 52 && pixel[2] === 86 && pixel[3] === 255;
    });
    assert.equal(await digest(page), local, 'Reload after immediate shared attach restores protected local artwork');
    await page.locator('#undo').click();
    assert.equal(await digest(page), blank, 'Local undo survives the shared-mode reload');
    await page.locator('#redo').click();
    assert.equal(await digest(page), local, 'Local redo survives the shared-mode reload');
    assert.deepEqual(errors, [], 'Local recovery around sharing has no uncaught browser errors');
  } finally {
    await context.close();
  }
}
