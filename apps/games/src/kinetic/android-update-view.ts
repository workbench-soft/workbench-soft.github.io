import { h, render } from 'preact';
import { AppUpdate } from '../components/AppUpdate.ts';
import { actions } from './android-actions-copy.ts';
import { transfer } from './android-transfer-copy.ts';
import type { State } from './android-update-bridge.ts';

const btn = (label: string, action: () => void) => h('button', { type: 'button', onClick: action }, label);
export function updateView() {
  const host = document.createElement('div');
  host.id = 'kinetic-update';
  document.body.append(host);
  const a = actions(),
    t = transfer();
  const title = 'Kinetic · ' + t.update;
  let redraw: (() => void) | undefined;
  let progress: ReturnType<typeof AppUpdate> | null = null;
  function clear() {
    progress = null;
    render(null, host);
    redraw?.();
  }
  function ask(message: string, label: string, warn = false) {
    return new Promise<boolean>((resolve) => {
      const end = (value: boolean) => {
        clear();
        resolve(value);
      };
      render(
        h(
          'dialog',
          { 'aria-label': title, onCancel: () => end(false) },
          h('strong', {}, title),
          h('p', {}, message),
          warn && h('p', { role: 'alert' }, t.mobile),
          btn(a.later, () => end(false)),
          btn(label, () => end(true)),
        ),
        host,
      );
      host.querySelector('dialog')?.showModal();
    });
  }
  function meter(state: State, cancel: () => void, restart: () => void) {
    progress = AppUpdate({
      bytes: state.bytes,
      total: state.total,
      lang: a.lang,
      cancel: t.cancel,
      name: title,
      onCancel: cancel,
    });
    redraw?.();
    const paused = !state.mobile && !state.wifi;
    render(
      h(
        'div',
        {},
        h(AppUpdate, {
          bytes: state.bytes,
          total: state.total,
          lang: a.lang,
          cancel: t.cancel,
          name: title,
          onCancel: cancel,
        }),
        paused &&
          h('div', { class: 'wbs-app-update' }, h('strong', { role: 'status' }, t.waiting), btn(t.restart, restart)),
      ),
      host,
    );
  }
  function settings(check: () => void) {
    let last = '';
    let target: HTMLElement | null = null;
    function draw() {
      if (target)
        render(h('div', {}, progress ?? btn(a.check, check), h('output', { 'aria-live': 'polite' }, last)), target);
    }
    redraw = draw;
    const attach = () => {
      const panel = document.getElementById('kinetic-update-settings');
      if (target === panel) return;
      target = panel;
      draw();
    };
    const menu = document.getElementById('kinetic-main-menu');
    if (menu) new MutationObserver(attach).observe(menu, { childList: true, subtree: true });
    attach();
    return (message: string) => {
      last = message;
      draw();
    };
  }
  return { ask, meter, clear, settings };
}
