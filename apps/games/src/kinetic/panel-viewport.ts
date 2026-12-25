import type { PanelController } from './panel-controller.ts';
import type { PanelId } from './panel-model.ts';

/** A keyboard can shrink the panel past the field that opened it. */
function revealField() {
  const field = document.activeElement?.closest<HTMLElement>('input, textarea');
  const body = field?.closest<HTMLElement>('.panel-body');
  if (!field || !body) return;
  const box = field.getBoundingClientRect();
  const area = body.getBoundingClientRect();
  if (box.bottom > area.bottom) body.scrollTop += box.bottom - area.bottom + 4;
  if (box.top < area.top) body.scrollTop -= area.top - box.top + 4;
}

export function bindPanelViewport(root: HTMLElement, state: PanelController, cancel: () => void) {
  const resize = () => {
    const viewport = window.visualViewport;
    const width = root.clientWidth;
    // Page coordinates: with its keyboard open, iPhone Safari counts the scroll in both offsetTop and the rectangle.
    const rootTop = root.getBoundingClientRect().top + scrollY;
    const viewTop = viewport?.pageTop ?? scrollY;
    const top = Math.round(Math.max(0, viewTop - rootTop));
    const bottom = (viewport?.height ?? innerHeight) + viewTop;
    const footer = document.querySelector('footer')?.getBoundingClientRect().height ?? 0;
    const height = Math.round(Math.max(1, Math.min(root.clientHeight - top, bottom - rootTop - top - footer)));
    const same = state.width === width && state.height === height && state.top === top;
    if (same && state.windowHeight === innerHeight) return;
    cancel();
    const active = document.activeElement?.closest<HTMLElement>('[data-panel]');
    const id = active?.dataset.panel as PanelId | undefined;
    const previous = state.model.compact;
    state.width = width;
    state.height = height;
    state.windowHeight = innerHeight;
    state.top = top;
    if (previous !== state.model.compact) state.mobilePanel = null;
    state.update();
    requestAnimationFrame(revealField);
    if (id && !state.model.visible[id]) document.getElementById('toggle-' + id)?.focus({ preventScroll: true });
  };
  resize();
  new ResizeObserver(resize).observe(root);
  window.addEventListener('resize', resize);
  window.visualViewport?.addEventListener('resize', resize);
  window.visualViewport?.addEventListener('scroll', resize);
}
