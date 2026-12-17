import { panelFocusScroll } from './panel-focus-scroll.ts';

const restoringFocus = new WeakSet<HTMLElement>();

export function restorePanelFocus(target: HTMLElement) {
  restoringFocus.add(target);
  try {
    target.focus({ preventScroll: true });
  } finally {
    restoringFocus.delete(target);
  }
}

export function revealPanelFocus(target: HTMLElement, clearance = 8) {
  const panel = target.closest<HTMLElement>('.panel-body');
  if (!panel || panel === target) return;
  const group = target.closest<HTMLElement>('.inspector-group');
  if (group && group !== target && getComputedStyle(group).overflowY === 'auto') {
    const bounds = group.getBoundingClientRect();
    const heading = group.querySelector(':scope > summary');
    const top =
      heading && !heading.contains(target) ? Math.max(bounds.top, heading.getBoundingClientRect().bottom) : bounds.top;
    group.scrollTop = panelFocusScroll(
      target.getBoundingClientRect(),
      { top, bottom: bounds.bottom },
      group.scrollTop,
      group.scrollHeight - group.clientHeight,
      clearance,
    );
  }
  const current = panel.scrollTop;
  const next = panelFocusScroll(
    target.getBoundingClientRect(),
    panel.getBoundingClientRect(),
    current,
    panel.scrollHeight - panel.clientHeight,
    clearance,
  );
  if (next !== current) panel.scrollTop = next;
}

export function bindPanelFocus(root: HTMLElement) {
  const controller = new AbortController();
  let frame = 0;
  let target: HTMLElement | undefined;
  let clearance = 8;
  const reveal = () => {
    if (target && document.activeElement === target && root.contains(target)) revealPanelFocus(target, clearance);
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
    clearance = restoringFocus.has(candidate) ? 0 : 8;
    observer.observe(panel);
    observer.observe(target);
    const body = candidate.closest('.inspector-group-body');
    if (body) observer.observe(body);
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
