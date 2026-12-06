import type { PanelController } from './panel-controller.ts';
import type { PanelId } from './panel-model.ts';

export function bindPanelViewport(root: HTMLElement, state: PanelController, cancel: () => void) {
  const resize = () => {
    const viewport = window.visualViewport;
    const width = root.clientWidth;
    const rootTop = root.getBoundingClientRect().top;
    const top = Math.round(Math.max(0, (viewport?.offsetTop ?? 0) - rootTop));
    const bottom = (viewport?.height ?? innerHeight) + (viewport?.offsetTop ?? 0);
    const footer = document.querySelector('footer')?.getBoundingClientRect().height ?? 0;
    const height = Math.round(Math.max(1, Math.min(root.clientHeight - top, bottom - rootTop - top - footer)));
    if (state.width === width && state.height === height && state.top === top) return;
    cancel();
    const active = document.activeElement?.closest<HTMLElement>('[data-panel]');
    const id = active?.dataset.panel as PanelId | undefined;
    const previous = state.model.compact;
    state.width = width;
    state.height = height;
    state.top = top;
    if (previous !== state.model.compact) state.mobilePanel = null;
    state.update();
    if (id && !state.model.visible[id]) document.getElementById('toggle-' + id)?.focus({ preventScroll: true });
  };
  resize();
  new ResizeObserver(resize).observe(root);
  window.addEventListener('resize', resize);
  window.visualViewport?.addEventListener('resize', resize);
  window.visualViewport?.addEventListener('scroll', resize);
}
