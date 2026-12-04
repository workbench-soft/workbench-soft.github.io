import { vi } from 'vitest';
import type { EditorState } from './state.ts';
import { starterParts } from './tutorial-test-fixtures.ts';

export function tutorialResizeObserver() {
  let callback: (() => void) | undefined;
  const observe = vi.fn<(target: Element) => void>();
  const disconnect = vi.fn<() => void>();
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(next: () => void) {
        callback = next;
      }
      observe = observe;
      disconnect = disconnect;
    },
  );
  return { observe, disconnect, resize: () => callback?.() };
}

export function showTutorialStarter(editor: EditorState) {
  for (const part of starterParts) editor.current.set(part.id, { ...part });
}
