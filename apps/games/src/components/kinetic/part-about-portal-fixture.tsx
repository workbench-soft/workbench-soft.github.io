import { vi } from 'vitest';
import { act } from 'preact/test-utils';
import { PartLibraryInfo } from './PartLibraryInfo.tsx';

export const windowListener = vi.fn<(event: KeyboardEvent) => void>();
export const documentListener = vi.fn<(event: KeyboardEvent) => void>();
export const opener = () => document.querySelector<HTMLButtonElement>('.part-about-trigger')!;
// The first load compiles the file, so it can take longer than the default second.
const loadTime = { timeout: 8_000 };
/** Presses About and waits for its window, which loads on demand. */
export async function openAbout() {
  await act(() => opener().click());
  await vi.waitFor(() => {
    if (!document.querySelector('.part-about-panel')) throw new Error('no .part-about-panel after the click');
  }, loadTime);
}
export const inert = () =>
  !!document.querySelector('h2')?.hasAttribute('inert') &&
  !!document.querySelector('.panel-body')?.hasAttribute('inert');
export const free = () =>
  !document.querySelector('h2')?.hasAttribute('inert') && !document.querySelector('.panel-body')?.hasAttribute('inert');

/** Listeners join after the details open, as in the app, so the details can stop Escape first. */
export function listen() {
  window.addEventListener('keydown', windowListener, true);
  document.addEventListener('keydown', documentListener);
}

export function stopListening() {
  window.removeEventListener('keydown', windowListener, true);
  document.removeEventListener('keydown', documentListener);
  windowListener.mockClear();
  documentListener.mockClear();
}

export const partsPage = (
  <main>
    <aside id="library-panel">
      <h2>Parts</h2>
      <div class="panel-body">
        <PartLibraryInfo kind="ball" />
      </div>
      <div id="part-about-overlay" />
    </aside>
    <button id="outside">Canvas</button>
  </main>
);
