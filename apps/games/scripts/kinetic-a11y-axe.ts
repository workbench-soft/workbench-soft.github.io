import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import type { Page } from 'playwright';
import { gameMatchers } from '../a11y/scanner.ts';
import { ACCESSIBILITY_TAGS } from './kinetic-smoke-accessibility.ts';
import { accessibilityObservations, saveAccessibilityEvidence } from './kinetic-a11y-evidence.ts';

const require = createRequire(import.meta.url);
const axe = createRequire(require.resolve('@axe-core/playwright'))('axe-core') as {
  version: string;
  getRules: () => { ruleId: string; tags: string[] }[];
};
export const axeInventory = {
  version: axe.version,
  tags: ACCESSIBILITY_TAGS,
  wcag22aa: axe
    .getRules()
    .filter((rule) => rule.tags.includes('wcag22aa'))
    .map((rule) => rule.ruleId),
};
assert.ok(axeInventory.wcag22aa.includes('target-size'), 'Installed axe includes WCAG 2.2 target size');

export async function auditAccessibility(page: Page, label: string) {
  // Keep the audit in the sole native test tab, including its page-scoped media preferences.
  const audit = await gameMatchers(true, async (result) => {
    const evidence = {
      label,
      engine: result.testEngine,
      runner: 'in-page',
      tags: ACCESSIBILITY_TAGS,
      details: result.violations,
      violations: result.violations.map(({ id, impact, nodes }) => ({
        id,
        impact,
        targets: nodes.map((node) => node.target),
      })),
      passedRules: result.passes.map((rule) => rule.id),
      inapplicableRules: result.inapplicable.map((rule) => rule.id),
      manualReviewRules: result.incomplete.map((rule) => rule.id),
    };
    accessibilityObservations.push({ check: 'axe', ...evidence });
    await saveAccessibilityEvidence(label + '-axe', evidence);
  }).toBeAccessible(page);
  assert.equal(audit.pass, true, audit.message());
  assert.ok(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    'No horizontal page overflow',
  );
}
