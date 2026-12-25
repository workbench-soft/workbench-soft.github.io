import type { ModifierHint } from '../engine/modifier-hints';
import type { PaletteTool } from './palette-copy-en';
import { toolText } from './palette-copy';
import { uiLanguage, uiText } from './ui-text';

/** The palette groups its tools, so a few of them need a longer name in the panel. */
export function toolTitle(tool: string, english: string) {
  const { rectSelect, ellipseSelect, transformName } = uiText().guide;
  const long: Record<string, string> = { rectSelect, ellipseSelect, transform: transformName };
  if (uiLanguage() === 'en') return english;
  return long[tool] ?? toolText(tool as PaletteTool, uiLanguage())?.[0] ?? english;
}

/** Shift, Ctrl and Alt are printed on the keyboard. Only the words beside them change. */
export function keyText(key: ModifierHint[1]) {
  const { click, drag, wheel, arrows, space } = uiText().guide;
  const words: Record<string, string> = { click, drag, wheel, arrows, Space: space };
  return key.replace(/click|drag|wheel|arrows|Space/, (word) => words[word]);
}
