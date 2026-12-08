// Generated from src/paint/engine/native-recent-panel.ts. Do not edit directly.
export function bindNativeRecentPanel({ list, more, close, message, runAction, expand, canDismiss }) {
  const events = new AbortController();
  more.onclick = () => {
    if (canDismiss()) expand();
  };
  function handleClick(event) {
    const button = event.target.closest('button[data-project]');
    if (button) void runAction(button.dataset.action, button.dataset.project);
  }
  list.addEventListener('click', handleClick, { signal: events.signal });
  return {
    status(text) {
      message.textContent = text;
    },
    busy(value) {
      list.setAttribute('aria-busy', String(value));
      for (const button of [more, ...list.querySelectorAll('button')]) {
        button.setAttribute('aria-disabled', String(value));
      }
      if (close.isConnected) close.setAttribute('aria-disabled', String(value));
    },
    dispose() {
      events.abort();
      more.onclick = null;
    },
  };
}
