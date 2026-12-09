import { toolNames, toolShortcuts } from '../../../public/paint/modules/tool-presentation.js';

async function renderReference(host: HTMLElement) {
  if (host.childElementCount) return;
  const path = '/paint/modules/shortcut-reference.js';
  const reference: typeof import('../engine/shortcut-reference.js') | null = await import(path).catch(() => null);
  reference?.renderShortcutReference(host, toolNames, toolShortcuts);
}

export function initializeShortcutHelp() {
  const button = document.getElementById('shortcutHelpButton');
  const panel = document.getElementById('shortcutHelpPanel');
  const host = document.getElementById('shortcutHelpList');
  if (!button || !panel || !host) return (_event: KeyboardEvent) => false;
  panel.addEventListener('toggle', () => {
    const open = panel.matches(':popover-open');
    if (open) void renderReference(host);
    button.setAttribute('aria-expanded', String(open));
  });
  return (event: KeyboardEvent) => {
    if (!panel.matches(':popover-open')) return false;
    if (event.key === 'Escape') {
      event.preventDefault();
      panel.hidePopover();
      button.focus({ preventScroll: true });
      return true;
    }
    return event.target instanceof Node && (panel.contains(event.target) || button.contains(event.target));
  };
}
