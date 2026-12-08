// Generated from src/paint/engine/recent-dialog-position.ts. Do not edit directly.
export function positionRecentDialog(dialog, trigger) {
  const rect = trigger.getBoundingClientRect();
  const left = Math.max(8, Math.min(rect.left, innerWidth - dialog.offsetWidth - 8));
  const top = Math.max(8, Math.min(rect.bottom + 6, innerHeight - 80));
  dialog.style.left = left + 'px';
  dialog.style.top = top + 'px';
  dialog.style.maxHeight = Math.max(64, innerHeight - top - 8) + 'px';
}
