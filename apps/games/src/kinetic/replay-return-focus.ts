import { revealPanelFocus } from './panel-focus.ts';

function available(node: HTMLElement | null): node is HTMLElement {
  return (
    !!node?.isConnected &&
    !node.matches(':disabled') &&
    !node.closest('[inert]') &&
    node.getClientRects().length > 0 &&
    getComputedStyle(node).visibility === 'visible'
  );
}

export function restoreReplayFocus(previous: HTMLElement | null, fallback: () => void, launcherId?: string) {
  // Touch activation and asynchronous launcher updates need not preserve document.activeElement.
  const launcher = launcherId ? document.getElementById(launcherId) : previous;
  const target = [launcher, document.getElementById('replay-open')].find(available);
  if (!target) return fallback();
  // Native dialog restoration can already have focused the launcher without scrolling its panel.
  target.focus({ preventScroll: true });
  revealPanelFocus(target);
}
