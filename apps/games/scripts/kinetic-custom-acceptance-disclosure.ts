import assert from 'node:assert/strict';
import type { Locator } from 'playwright';

async function disclosureState(sharing: Locator) {
  return sharing.evaluate((button) => {
    const controls = document.getElementById(button.getAttribute('aria-controls') ?? '');
    return {
      expanded: button.getAttribute('aria-expanded'),
      focused: document.activeElement === button,
      pageFocused: document.hasFocus(),
      controlsHidden: controls?.hidden,
      controlsDisplay: controls && getComputedStyle(controls).display,
      controlsInDisclosure: !!controls && button.parentElement?.contains(controls),
      enclosingDetailsOpen: button.closest('details')?.open,
      dialogOpen: button.closest('dialog')?.open,
    };
  });
}

export async function activateSharing(sharing: Locator, access: Locator, expanded: boolean, key?: 'Enter' | 'Space') {
  await sharing.scrollIntoViewIfNeeded();
  try {
    if (key) {
      await sharing.focus();
      assert.equal((await disclosureState(sharing)).focused, true, 'Sharing button receives keyboard focus');
      await sharing.page().keyboard.press(key);
    } else {
      await sharing.tap();
    }
    const expected = sharing.and(sharing.page().locator('[aria-expanded="' + expanded + '"]'));
    await expected.waitFor({ timeout: 5000 });
    await access.waitFor({ state: expanded ? 'visible' : 'hidden', timeout: 5000 });
  } catch (error) {
    const state = await disclosureState(sharing).catch(() => ({ detached: true }));
    throw new Error('Sharing ' + (key ?? 'tap') + ' expected expanded=' + expanded + ': ' + JSON.stringify(state), {
      cause: error,
    });
  }
}
