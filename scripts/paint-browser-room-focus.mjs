import assert from 'node:assert/strict';

export async function expectRoomFocus(page, control) {
  await control.waitFor();
  await page.waitForFunction((element) => document.activeElement === element, await control.elementHandle());
}

export async function roomConfirmationKeyboard(page, trigger, confirmName) {
  await trigger.focus();
  await page.keyboard.press('Enter');
  const confirm = page.getByRole('button', { name: confirmName, exact: true });
  const cancel = confirm.locator('..').getByRole('button', { name: 'Cancel', exact: true });
  await expectRoomFocus(page, cancel);
  assert.ok(await confirm.getAttribute('aria-describedby'), 'The consequence is associated with confirmation');
  await page.keyboard.press('Enter');
  await expectRoomFocus(page, trigger);
  await page.keyboard.press('Enter');
  await expectRoomFocus(page, cancel);
  await page.keyboard.press('Shift+Tab');
  await expectRoomFocus(page, confirm);
  return confirm;
}

export async function roomKeyboardTraversal(page, dialog) {
  const controls = await dialog
    .locator('button, input, select, textarea')
    .evaluateAll(
      (elements) =>
        elements.filter((element) => !element.disabled && element.getBoundingClientRect().height > 0).length,
    );
  for (const key of ['Tab', 'Shift+Tab']) {
    for (let index = 0; index <= controls; index++) {
      await page.keyboard.press(key);
      await expectVisibleRoomFocus(page, dialog, key);
    }
  }
}

function visibleRoomFocus(element) {
  const active = document.activeElement;
  const bounds = active?.getBoundingClientRect();
  if (!active || !bounds || !element.contains(active)) return false;
  const hit = document.elementFromPoint(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
  return (
    bounds.left >= 0 &&
    bounds.right <= innerWidth &&
    bounds.top >= 0 &&
    bounds.bottom <= innerHeight &&
    active.contains(hit) &&
    parseFloat(getComputedStyle(active).outlineWidth) >= 2
  );
}

async function expectVisibleRoomFocus(page, dialog, key) {
  try {
    const result = await page.waitForFunction(visibleRoomFocus, await dialog.elementHandle(), {
      polling: 'raf',
      timeout: 2000,
    });
    await result.dispose();
  } catch {
    const diagnostic = await dialog.evaluate((element) => {
      const identify = (node) => (node ? { tag: node.tagName, id: node.id, type: node.getAttribute('type') } : null);
      const active = document.activeElement;
      const bounds = active?.getBoundingClientRect();
      const hit = bounds ? document.elementFromPoint(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2) : null;
      return {
        active: identify(active),
        bounds: bounds?.toJSON(),
        dialogBounds: element.getBoundingClientRect().toJSON(),
        outline: active ? getComputedStyle(active).outlineWidth : null,
        hit: identify(hit),
        dialogContainsActive: !!active && element.contains(active),
        activeContainsHit: !!active && active.contains(hit),
        viewport: { width: innerWidth, height: innerHeight },
      };
    });
    assert.fail(`${key} keeps a visibly focused, unobscured control inside the dialog: ${JSON.stringify(diagnostic)}`);
  }
}
