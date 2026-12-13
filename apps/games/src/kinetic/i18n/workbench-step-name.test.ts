import { describe, expect, it } from 'vitest';
import en from './text/workbench-controls/en.ts';
import ru from './text/workbench-controls/ru.ts';
import de from './text/workbench-controls/de.ts';
import fr from './text/workbench-controls/fr.ts';
import es from './text/workbench-controls/es.ts';
import zh from './text/workbench-controls/zh.ts';
import ja from './text/workbench-controls/ja.ts';
import ko from './text/workbench-controls/ko.ts';
import nb from './text/workbench-controls/nb.ts';

const catalogs = { en, ru, de, fr, es, zh, ja, ko, nb };

describe('workbench Step button name', () => {
  // WCAG 2.5.3 (axe label-content-name-mismatch): the accessible name holds the visible label.
  it.each(Object.entries(catalogs))('%s aria-label contains the visible Step text', (_, copy) => {
    expect(copy.stepAria.toLocaleLowerCase()).toContain(copy.step.toLocaleLowerCase());
  });
});
