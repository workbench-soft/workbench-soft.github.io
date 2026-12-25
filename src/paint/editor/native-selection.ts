const editable = 'input,textarea,[contenteditable="true"]';

// Safari starts a text selection under a canvas drag, even with user-select: none.
// Once the drag leaves the canvas, it selects the text of the panels.
export function initializeNativeSelection(viewport: HTMLElement) {
  viewport.addEventListener('selectstart', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target?.closest(editable)) event.preventDefault();
  });
}
