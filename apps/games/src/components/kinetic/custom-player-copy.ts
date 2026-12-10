import { defineCopy, fill } from '../../kinetic/i18n/define.ts';
import { PARTS } from '../../shared/machine.ts';
import type { PlayerChallenge } from '../../shared/machine-custom-player.ts';
import en from '../../kinetic/i18n/text/custom-player/en.ts';
import ru from '../../kinetic/i18n/text/custom-player/ru.ts';
import de from '../../kinetic/i18n/text/custom-player/de.ts';
import fr from '../../kinetic/i18n/text/custom-player/fr.ts';
import es from '../../kinetic/i18n/text/custom-player/es.ts';
import zh from '../../kinetic/i18n/text/custom-player/zh.ts';
import ja from '../../kinetic/i18n/text/custom-player/ja.ts';
import ko from '../../kinetic/i18n/text/custom-player/ko.ts';
import nb from '../../kinetic/i18n/text/custom-player/nb.ts';

/** Player view of a shared custom mission: building, testing, saving and saved attempts. */
export const customPlayerCopy = defineCopy('custom.player', en, { ru, de, fr, es, zh, ja, ko, nb });

/** "Deliver Brass ball to (x, y). Maximum 20 seconds. Parts used: 2 / 5." in the shown language. */
export function playerBrief(challenge: PlayerChallenge, used: number, locale?: string) {
  const goal = challenge.level.goals[0];
  const part = PARTS[challenge.level.parts.find((p) => p.id === goal.id)!.kind].name;
  const seconds = challenge.maxTicks / 60;
  return fill(customPlayerCopy(locale).brief, {
    part,
    x: goal.x,
    y: goal.y,
    seconds,
    used,
    budget: challenge.level.budget,
  });
}
