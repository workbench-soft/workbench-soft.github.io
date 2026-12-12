import type { EditorState } from './state.ts';
import { tutorialCanLeave } from './tutorial-observation.ts';
import { browserStorage } from './library-preferences.ts';
import { rememberCampaignSession } from './campaign-session.ts';
import { updateFeedback } from './feedback-ui.ts';
import { menuCopy } from './menu-copy.ts';

export function bindMainMenu(s: EditorState) {
  const link = document.getElementById('kinetic-home');
  if (!(link instanceof HTMLAnchorElement)) return;
  const t = menuCopy();
  link.title = t.home;
  const brandLabel = link.querySelector('small');
  if (brandLabel) brandLabel.textContent = t.home;
  link.setAttribute('aria-label', 'KINETIC ' + t.home);
  const destination = new URL(link.href);
  destination.searchParams.set('lang', t.lang);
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
  });
}
