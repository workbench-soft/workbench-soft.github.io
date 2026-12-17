import type { EditorState } from './state.ts';
import { tutorialCanLeave } from './tutorial-observation.ts';
import { browserStorage } from './library-preferences.ts';
import { rememberCampaignSession } from './campaign-session.ts';
import { updateFeedback } from './feedback-ui.ts';
import { chosenLang } from './i18n/lang.ts';
import { menuCopy } from './menu-copy.ts';
import { delaySoundtrackNavigation } from './soundtrack-control.ts';

export function bindMainMenu(s: EditorState) {
  const link = document.getElementById('kinetic-home');
  if (!(link instanceof HTMLAnchorElement)) return;
  const t = menuCopy();
  link.title = t.home;
  link.querySelector('.kinetic-home-label')?.replaceChildren(t.home);
  const destination = new URL(link.href);
  destination.searchParams.set('lang', chosenLang());
  link.href = destination.href;
  link.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (!tutorialCanLeave(s)) {
      event.preventDefault();
      updateFeedback('notice', t.leaveFirst);
      return;
    }
    try {
      const store = browserStorage();
      if (store) rememberCampaignSession(store, s.room, s.level);
    } catch {
      // The durable project is already saved. The recent-project list still provides a return path.
    }
    if (event.button === 0 && !event.defaultPrevented && delaySoundtrackNavigation(destination)) {
      event.preventDefault();
    }
  });
}
