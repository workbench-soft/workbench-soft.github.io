import axe from 'axe-core';
import { expect } from 'vitest';
import { domMatchers } from '@workbench-soft/accessibility-checks';

expect.extend(domMatchers(axe));
