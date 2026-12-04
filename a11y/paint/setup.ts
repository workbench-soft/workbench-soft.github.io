import { AxeBuilder } from '@axe-core/playwright';
import { browserMatchers } from '@workbench-soft/accessibility-checks';
import { axeSource } from '@workbench-soft/accessibility-checks/axe-source';
import { expect } from 'vitest';
import type {} from '../../src/paint/accessibility-matchers';

expect.extend(browserMatchers((page, options) => new AxeBuilder({ page, axeSource }).options(options).analyze()));
