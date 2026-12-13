import { feedbackCopy } from '../src/kinetic/feedback-copy.ts';
import { KINETIC_LANGS } from '../src/kinetic/i18n/lang.ts';

/** The connected room status in every shipped language; a de-DE page shows "Verbunden". */
export const CONNECTED_TEXT = KINETIC_LANGS.map((lang) => feedbackCopy(lang).connected);
