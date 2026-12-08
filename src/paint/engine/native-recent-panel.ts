import type { NativeRecentOptions as Options } from './recent-panel-types.js';
import type { RecentAction } from '../ui/recent-projects-types.js';

export function bindNativeRecentPanel({ list, more, close, message, runAction, expand, canDismiss }: Options) {
  const events = new AbortController();
  more!.onclick = () => {
    if (canDismiss()) expand();
  };
  function handleClick(event: MouseEvent) {
    const button = (event.target as Element).closest<HTMLButtonElement>('button[data-project]');
    if (button) void runAction(button.dataset.action as Parameters<RecentAction>[0], button.dataset.project!);
  }
  list!.addEventListener('click', handleClick, { signal: events.signal });
  return {
    status(text: string) {
      message!.textContent = text;
    },
    busy(value: boolean) {
      list!.setAttribute('aria-busy', String(value));
      for (const button of [more!, ...list!.querySelectorAll('button')]) {
        button.setAttribute('aria-disabled', String(value));
      }
      if (close!.isConnected) close!.setAttribute('aria-disabled', String(value));
    },
    dispose() {
      events.abort();
      more!.onclick = null;
    },
  };
}
