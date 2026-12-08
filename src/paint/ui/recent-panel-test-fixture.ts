import { vi } from 'vitest';
import type { RecoveryView } from './recent-projects-types';

export function recentPanelFixture() {
  const owner = Object.assign(new EventTarget(), {
    getElementById: (id: string): HTMLElement | null => (id === 'recentFiles' ? trigger : null),
    activeElement: null,
  });
  const trigger = {
    ownerDocument: owner,
    onclick: null,
    setAttribute: vi.fn(),
    removeAttribute: vi.fn(),
    hasAttribute: () => false,
  } as unknown as HTMLElement;
  vi.stubGlobal('window', new EventTarget());
  vi.stubGlobal('document', owner);
  const recovery: RecoveryView = {
    claimReact: vi.fn(),
    getSnapshot: () => ({ enabled: true, canReset: false }),
    subscribe: () => () => {},
    setEnabled: vi.fn(),
    reset: vi.fn(),
  };
  return { owner, trigger, recovery };
}
