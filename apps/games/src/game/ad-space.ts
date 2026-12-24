/** Keeps the end of the page above the native banner. The styles read the height, in CSS pixels. */
export function reserveAdSpace(height: number): void {
  document.documentElement.style.setProperty('--ad-space', `${Math.ceil(height)}px`);
}
