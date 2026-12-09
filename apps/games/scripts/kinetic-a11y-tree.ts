import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { saveAccessibilityEvidence, accessibilityObservations } from './kinetic-a11y-evidence.ts';

type AXNode = {
  ignored: boolean;
  role?: { value?: string };
  name?: { value?: string };
  description?: { value?: string };
  properties?: { name: string; value: { value?: unknown } }[];
};

export async function computedEditorTree(page: Page, label: string, running = false) {
  const session = await page.context().newCDPSession(page);
  let nodes: AXNode[];
  try {
    ({ nodes } = await session.send('Accessibility.getFullAXTree'));
  } finally {
    await session.detach();
  }
  const tree = nodes.filter((node) => !node.ignored);
  await saveAccessibilityEvidence(label + '-computed-tree', tree);
  const find = (role: string, name: string) =>
    tree.find((node) => node.role?.value === role && node.name?.value === name);
  assert.ok(find('combobox', 'Select a placed part'));
  assert.ok(find('combobox', 'Connections of selected part'));
  assert.ok(find('combobox', 'Port on selected part'));
  // Precise pose fields are decimal text inputs so a comma decimal works (#1161).
  for (const name of ['X (px)', 'Y (px)', 'Rotation (degrees)']) assert.ok(find('textbox', name), name);
  for (const name of ['Copy 1 part', 'Duplicate 1 part', 'Delete 1 part', 'Paste']) {
    const node = find('button', name);
    assert.ok(node, 'Computed accessible button: ' + name);
    assert.ok(node.description?.value, 'Computed description explains ' + name);
    if (running && name !== 'Copy 1 part') {
      assert.equal(node.properties?.find((property) => property.name === 'disabled')?.value.value, true);
      assert.match(node.description.value, /Reset the simulation/);
    }
  }
  assert.ok(tree.some((node) => node.name?.value?.includes('SET:') && node.name.value.includes('RESET:')));
  accessibilityObservations.push({ check: 'computed-accessibility-tree', label, exposedNodes: tree.length, running });
}
