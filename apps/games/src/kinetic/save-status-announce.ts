import { el } from './dom.ts';

/** A state must last this long, so a normal quick save stays silent and a slow or failed one is heard. */
export const SETTLE_MS = 1000;
let timer: ReturnType<typeof setTimeout> | undefined;

// The inspector hides its own status line when it closes. This region stays in the page beside the notices.
export function announceSaveStatus(text: string) {
  clearTimeout(timer);
  timer = setTimeout(() => {
    const region = el('save-announcement');
    if (region && region.textContent !== text) region.textContent = text;
  }, SETTLE_MS);
}
