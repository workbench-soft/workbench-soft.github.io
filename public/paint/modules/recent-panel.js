import { renderRecentList } from './recent-list.js';

// Native dialog supplies modal focus containment, Escape and inert background.
export function createRecentPanel({ dialog, trigger, close, list, message, load, onOpen, onRemove, onError }) {
  let request = 0;
  let entries = [];
  let pending = false;
  const dismiss = () => {
    if (dialog.open) dialog.close();
  };
  function position() {
    if (!dialog.open) return;
    const rect = trigger.getBoundingClientRect();
    const left = Math.max(8, Math.min(rect.left, innerWidth - dialog.offsetWidth - 8));
    const top = Math.min(rect.bottom + 6, innerHeight - 80);
    dialog.style.left = left + 'px';
    dialog.style.top = Math.max(8, top) + 'px';
    dialog.style.maxHeight = Math.max(64, innerHeight - Math.max(8, top) - 8) + 'px';
  }
  async function refresh() {
    const token = ++request;
    try {
      const result = await load();
      if (token !== request) return entries.length;
      entries = result;
      renderRecentList(list, entries);
      message.textContent = entries.length ? '' : 'No other recent projects. Open or create a file to get started.';
      return entries.length;
    } catch (error) {
      if (token === request) message.textContent = 'Could not load recent projects.';
      throw error;
    }
  }
  trigger.onclick = () => {
    if (dialog.open) return dismiss();
    dialog.showModal();
    trigger.setAttribute('aria-expanded', 'true');
    position();
    refresh().catch(onError);
  };
  close.onclick = dismiss;
  dialog.addEventListener('close', () => {
    trigger.setAttribute('aria-expanded', 'false');
    trigger.focus();
  });
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const { left, right, top, bottom } = dialog.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dismiss();
  });
  list.addEventListener('click', async (event) => {
    const button = event.target.closest('button[data-project]');
    if (!button || pending) return;
    pending = true;
    list.setAttribute('aria-busy', 'true');
    try {
      await (button.dataset.action === 'remove' ? onRemove : onOpen)(button.dataset.project);
    } catch {
      onError();
      message.textContent = 'Could not complete the action.';
    } finally {
      pending = false;
      list.removeAttribute('aria-busy');
    }
  });
  window.addEventListener('resize', position);
  return { refresh, dismiss, has: (id) => entries.some((entry) => entry.id === id) };
}
