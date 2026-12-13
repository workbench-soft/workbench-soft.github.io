import ru from '../src/kinetic/i18n/missions/final/ru.json' with { type: 'json' };
import de from '../src/kinetic/i18n/missions/final/de.json' with { type: 'json' };
import fr from '../src/kinetic/i18n/missions/final/fr.json' with { type: 'json' };
import es from '../src/kinetic/i18n/missions/final/es.json' with { type: 'json' };
import zh from '../src/kinetic/i18n/missions/final/zh.json' with { type: 'json' };
import ja from '../src/kinetic/i18n/missions/final/ja.json' with { type: 'json' };
import ko from '../src/kinetic/i18n/missions/final/ko.json' with { type: 'json' };
import nb from '../src/kinetic/i18n/missions/final/nb.json' with { type: 'json' };

// Construction hints of the curated campaign, extracted by scripts/kinetic-mission-text.ts.
const FINAL: Partial<Record<string, Record<string, string>>> = { ru, de, fr, es, zh, ja, ko, nb };

/** The translated construction hint of a curated mission, or undefined for English and gaps. */
export const translatedFinalHint = (lang: string, missionId: number): string | undefined =>
  FINAL[lang]?.['campaign.' + missionId + '.hints.2'];
