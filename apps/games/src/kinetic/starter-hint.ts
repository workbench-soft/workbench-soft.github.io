import type { EditorState } from './state.ts';
import { privateRoom } from './room-address.ts';
import { starterCopy } from './starter-copy.ts';
import { starterHintCopy } from './starter-hint-copy.ts';
import type { StarterExample } from './starter-examples.ts';

export function sampleFromHash(hash: string): StarterExample | 'blank' | undefined {
  const match = /^#sample-(gravity|chain|circuit|blank)$/.exec(hash);
  return match?.[1] as StarterExample | 'blank' | undefined;
}

export function bindStarterHint(s: EditorState) {
  const example = sampleFromHash(location.hash);
  if (!example || !privateRoom(s.room)) return;
  history.replaceState(null, '', location.pathname + location.search);
  const target = document.querySelector('.workbench-overlays');
  if (!target) return;
  const language = navigator.language;
  const copy = starterCopy(language);
  const guidance = starterHintCopy(language);
  const hint = document.createElement('section');
  hint.className = 'starter-hint';
  hint.lang = language;
  hint.setAttribute('aria-label', example === 'blank' ? guidance.blankTitle : copy[example]);
  const heading = document.createElement('h2');
  heading.textContent = example === 'blank' ? guidance.blankTitle : copy[example];
  const body = document.createElement('p');
  body.textContent = example === 'blank' ? guidance.blankTip : copy[(example + 'Tip') as 'gravityTip' | 'chainTip' | 'circuitTip'];
  const actions = document.createElement('div');
  actions.className = 'starter-hint-actions';
  const dismiss = document.createElement('button');
  dismiss.type = 'button';
  dismiss.textContent = guidance.dismiss;
  const close = () => {
    observer.disconnect();
    window.removeEventListener('pagehide', close);
    hint.remove();
  };
  dismiss.addEventListener('click', close);
  actions.append(dismiss);
  const run = document.createElement('button');
  run.type = 'button';
  run.className = 'primary';
  run.textContent = guidance.run;
  if (example !== 'blank') {
    run.disabled = true;
    run.addEventListener('click', () => {
      const play = document.getElementById('play') as HTMLButtonElement | null;
      if (!play || play.disabled) return;
      play.click();
      close();
    });
    actions.prepend(run);
  }
  hint.append(heading, body, actions);
  target.append(hint);
  const transport = document.getElementById('transport-panel');
  const update = () => {
    const play = document.getElementById('play') as HTMLButtonElement | null;
    run.disabled = !play || play.disabled;
  };
  const observer = new MutationObserver(update);
  if (example !== 'blank' && transport) {
    observer.observe(transport, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled'] });
    update();
  }
  window.addEventListener('pagehide', close, { once: true });
}
