import { h, render } from 'preact';
import { SaveAnnouncement } from '../components/kinetic/SaveAnnouncement.tsx';
import { el } from './dom.ts';

/** A state must last this long, so a normal quick save stays silent and a slow or failed one is heard. */
export const SETTLE_MS = 1000;
let timer: ReturnType<typeof setTimeout> | undefined;

// A live region speaks only when it exists before its text, so it mounts empty first.
function mountRegion() {
  const panel = el('save-announcement-panel');
  if (panel && !panel.firstChild) render(h(SaveAnnouncement, { text: '' }), panel);
}

// The inspector hides its own status line when it closes. This region stays in the page beside the notices.
export function announceSaveStatus(text: string) {
  mountRegion();
  clearTimeout(timer);
  timer = setTimeout(() => {
    const panel = el('save-announcement-panel');
    if (panel) render(h(SaveAnnouncement, { text }), panel);
  }, SETTLE_MS);
}
