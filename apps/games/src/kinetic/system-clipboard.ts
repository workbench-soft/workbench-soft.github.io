export async function writeSelectionClipboard(text: string) {
  if (typeof navigator === 'undefined' || typeof navigator.clipboard?.writeText !== 'function')
    throw new Error('Clipboard unavailable');
  await navigator.clipboard.writeText(text);
}

export async function readSelectionClipboard() {
  if (typeof navigator === 'undefined' || typeof navigator.clipboard?.readText !== 'function')
    throw new Error('Clipboard unavailable');
  return navigator.clipboard.readText();
}
