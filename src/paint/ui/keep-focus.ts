const groups = '.commands, .layer-actions';

function neighbor(button: Element) {
  const buttons = [...(button.closest(groups)?.querySelectorAll<HTMLElement>('button') ?? [])];
  const at = buttons.findIndex((candidate) => candidate === button);
  const candidates = [...buttons.slice(at + 1), ...buttons.slice(0, at).reverse()];
  return candidates.find((candidate) => !candidate.matches(':disabled') && candidate.checkVisibility());
}

// A browser drops focus from a button that disables itself, so its neighbor takes the focus.
// The page body has the focus by then, so the last control used by keyboard is remembered.
export function installKeepFocus(target: Document) {
  let last: Element | null = null;
  const remember = () => (last = target.activeElement);
  target.addEventListener('keydown', remember, true);
  target.addEventListener('focusin', () => {
    if (target.activeElement?.matches(':focus-visible')) remember();
    else last = null;
  });
  target.addEventListener('focusout', (event) => {
    if (!(event.target as Element).matches(':disabled')) last = null;
  });
  new MutationObserver((changes) => {
    const button = last;
    if (!button?.matches(`:is(${groups}) button:disabled`)) return;
    if (target.activeElement !== target.body && target.activeElement !== button) return;
    if (changes.some((change) => change.target === button)) neighbor(button)?.focus();
  }).observe(target.body, { subtree: true, attributeFilter: ['disabled'] });
}
