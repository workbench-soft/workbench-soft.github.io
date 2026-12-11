import axe from 'axe-core';
import { expect } from 'vitest';
import { domMatchers } from '@workbench-soft/accessibility-checks';

expect.extend(domMatchers(axe));
import { chooseCompatRapier } from './src/shared/spatial/rapier-compat.ts';

// Node loads the base64 Rapier build; spatial references and rooms await it before their first step.
chooseCompatRapier();
