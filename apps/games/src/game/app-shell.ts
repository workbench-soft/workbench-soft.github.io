// What each page of the party games does inside the Android and iOS apps. On the website it does no work.
import { followBackButton } from './back-button.ts';
import { followRoomLinks } from './room-links.ts';

export function startAppShell(): void {
  void followRoomLinks();
  void followBackButton();
}
