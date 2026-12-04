import assert from 'node:assert/strict';
import { AxeBuilder } from '@axe-core/playwright';
import { browserMatchers } from '@workbench-soft/accessibility-checks';
import { axeSource } from '@workbench-soft/accessibility-checks/axe-source';

const matcher = browserMatchers((page, options) => new AxeBuilder({ page, axeSource }).options(options).analyze());

export async function createPaintAudit(page) {
  return async function audit(label) {
    const result = await matcher.toBeAccessible(page);
    assert.equal(result.pass, true, label + ': ' + result.message());
    console.log(label + ' accessibility passed, including complete contrast evaluation');
  };
}
