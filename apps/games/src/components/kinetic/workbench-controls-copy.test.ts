import { describe, expect, it } from 'vitest';
import { KINETIC_LANGS } from '../../kinetic/i18n/lang.ts';
import { workbenchControlsCopy } from './workbench-controls-copy.ts';

describe('workbench controls copy', () => {
  // WCAG 2.5.3: a spoken name holds the visible label, so voice users can say what they see.
  it.each(KINETIC_LANGS)('keeps the visible Step label inside its accessible name in %s', (lang) => {
    const t = workbenchControlsCopy(lang);
    expect(t.stepAria.toLocaleLowerCase(lang)).toContain(t.step.toLocaleLowerCase(lang));
  });
});
