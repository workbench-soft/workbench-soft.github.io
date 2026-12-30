export function initializeViewportClickGuard(viewport: HTMLElement, stage: HTMLElement) {
  const document = viewport.ownerDocument;
  let capturedBy: HTMLElement | null = null;

  document.addEventListener(
    'pointerdown',
    () => {
      capturedBy = null;
    },
    true,
  );
  document.addEventListener(
    'pointerup',
    (event) => {
      const target = event.target;
      capturedBy =
        target instanceof HTMLElement &&
        (target === stage || target === viewport) &&
        target.hasPointerCapture(event.pointerId)
          ? target
          : null;
    },
    true,
  );
  document.addEventListener(
    'click',
    (event) => {
      if (event.detail === 0) return;
      const capture = capturedBy;
      capturedBy = null;
      // Firefox can click the element under the release point despite pointer capture.
      if (!capture || capture.contains(event.target as Node)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    },
    true,
  );
}
