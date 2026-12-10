import { defineCopy } from './i18n/define.ts';
import en from './i18n/text/canvas-labels/en.ts';
import ru from './i18n/text/canvas-labels/ru.ts';
import de from './i18n/text/canvas-labels/de.ts';
import fr from './i18n/text/canvas-labels/fr.ts';
import es from './i18n/text/canvas-labels/es.ts';
import zh from './i18n/text/canvas-labels/zh.ts';
import ja from './i18n/text/canvas-labels/ja.ts';
import ko from './i18n/text/canvas-labels/ko.ts';
import nb from './i18n/text/canvas-labels/nb.ts';

export const canvasLabelCopy = defineCopy('canvas.labels', en, { ru, de, fr, es, zh, ja, ko, nb });
