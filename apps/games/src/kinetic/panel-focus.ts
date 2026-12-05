import { panelFocusScroll } from './panel-focus-scroll.ts';

export function revealPanelFocus(target: HTMLElement) {
  const panel = target.closest<HTMLElement>('.panel-body');
  if (!panel || panel === target) return;
  const current = panel.scrollTop;
  const next = panelFocusScroll(
    target.getBoundingClientRect(),
    panel.getBoundingClientRect(),
    current,
    panel.scrollHeight - panel.clientHeight,
  );
  if (next !== current) panel.scrollTop = next;
}

export function bindPanelFocus(root: HTMLElement) {
  const controller = new AbortController();
  let frame = 0;
  let target: HTMLElement | undefined;
  const reveal = () => {
    if (target && document.activeElement === target && root.contains(target)) revealPanelFocus(target);
  };
  const observer = new ResizeObserver(reveal);
  const release = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    observer.disconnect();
    target = undefined;
  };
  const watch = (candidate: EventTarget | null) => {
    release();
    if (!(candidate instanceof HTMLElement) || !root.contains(candidate)) return;
    const panel = candidate.closest<HTMLElement>('.panel-body');
    if (!panel || panel === candidate) return;
    target = candidate;
    observer.observe(panel);
    observer.observe(target);
    for (const section of panel.children) observer.observe(section);
    // Native focus scrolling must finish before we correct the panel clip.
    frame = requestAnimationFrame(() => {
      frame = 0;
      reveal();
    });
  };
  root.addEventListener('focusin', (event) => watch(event.target), { signal: controller.signal });
  root.addEventListener('focusout', release, { signal: controller.signal });
  window.addEventListener(
    'pageshow',
    (event) => {
      if (event.persisted) watch(document.activeElement);
    },
    { signal: controller.signal },
  );
  window.addEventListener(
    'pagehide',
    (event) => {
      if (!event.persisted) {
        release();
        controller.abort();
      }
    },
    { signal: controller.signal },
  );
}
