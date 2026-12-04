function revealPanelFocus(event: FocusEvent) {
  const target = event.target;
  if (!(target instanceof HTMLElement)) return;
  const panel = target.closest<HTMLElement>('.panel-body');
  if (!panel) return;
  const box = target.getBoundingClientRect();
  const viewport = panel.getBoundingClientRect();
  const margin = 8;
  let delta = 0;
  if (box.top < viewport.top + margin) delta = box.top - viewport.top - margin;
  else if (box.bottom > viewport.bottom - margin)
    delta = Math.min(box.bottom - viewport.bottom + margin, box.top - viewport.top - margin);
  if (delta === 0) return;
  const maximum = Math.max(0, panel.scrollHeight - panel.clientHeight);
  panel.scrollTop = Math.max(0, Math.min(maximum, panel.scrollTop + delta));
}

export function bindPanelFocus(root: HTMLElement) {
  const controller = new AbortController();
  // Some engines focus a control beyond a short panel's clipped viewport.
  // Keep that control and its ring visible without moving keyboard focus.
  root.addEventListener('focusin', revealPanelFocus, { signal: controller.signal });
  window.addEventListener(
    'pagehide',
    (event) => {
      if (!event.persisted) controller.abort();
    },
    { signal: controller.signal },
  );
}
