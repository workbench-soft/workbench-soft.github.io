import type { Lang } from '../../i18n/locales';
import type { RunnerLocale } from './types';
import en from './en';
import ru from './ru';
import de from './de';
import fr from './fr';
import es from './es';
import zh from './zh';
import ja from './ja';
import ko from './ko';
import nb from './nb';

export const runnerLocales: Record<Lang, RunnerLocale> = { en, ru, de, fr, es, zh, ja, ko, nb };
