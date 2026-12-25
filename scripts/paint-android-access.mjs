import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { press } from './paint-android-strokes.mjs';

const dialogs = [null, '#new', '#save', '#recentFiles', '#colorCorrection', '#liquify', '#shortcutHelpButton'];
const open = '[role=dialog]:not([popover]), dialog[open], [popover]:popover-open';

/** The accessibility rules, the size of each target and the width of the page, on the phone itself. */
export async function verifyPhoneAccess(tab) {
  const tools = createRequire(join(process.env.PAINT_BROWSER_TOOLS, 'package.json'));
  const source = await readFile(tools.resolve('axe-core/axe.min.js'), 'utf8');
  await tab.send('Runtime.evaluate', { expression: source });
  const problems = [];
  for (const dialog of dialogs) {
    if (dialog) {
      await press(tab, dialog);
      await tab.until((scope) => !!document.querySelector(scope)?.checkVisibility(), dialog, open);
      await tab.wait(500);
    }
    const found = await tab.evaluate(async (scope) => {
      const root = (scope && document.querySelector(scope)) || document;
      const { violations } = await window.axe.run(root, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'] },
      });
      const small = [...root.querySelectorAll('button, select, [role=slider], input:not([type=file])')]
        .filter((control) => control.checkVisibility({ visibilityProperty: true }))
        .filter((control) => {
          const target = (control.matches('[type=checkbox], [type=radio]') && control.closest('label')) || control;
          const { width, height } = target.getBoundingClientRect();
          return width < 43.5 || height < 43.5;
        })
        .map((control) => `small: ${control.id || control.textContent.trim().slice(0, 30)}`);
      const sideways = document.documentElement.scrollWidth > innerWidth + 1 ? ['scrolls sideways'] : [];
      return [...violations.map(({ id }) => id), ...small, ...sideways];
    }, dialog && open);
    problems.push(...found.map((problem) => `${dialog ?? 'editor'}: ${problem}`));
    if (dialog) {
      for (const type of ['keyDown', 'keyUp']) {
        await tab.send('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
      }
      await tab.until((scope) => !document.querySelector(scope)?.checkVisibility(), `${dialog} closed`, open);
    }
  }
  assert.deepEqual(problems, [], 'The phone shows an accessible editor');
  return `${dialogs.length} views`;
}
