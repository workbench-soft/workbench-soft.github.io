/** Keep the standalone fallback in the same task order as the compiled React shell. */
export function prioritizeSidebar(document: Document) {
  const host = document.querySelector<HTMLElement>('aside.options:not([data-paint-shell])');
  if (!host) return;
  const layers = host.querySelector('.layer-panel');
  const modifiers = host.querySelector('#modifierHints');
  const shortcuts = host.querySelector('details');
  if (modifiers) host.append(modifiers);
  if (shortcuts) host.append(shortcuts);
  if (layers) host.append(layers);
}
