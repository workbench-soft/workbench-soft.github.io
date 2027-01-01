import { App } from '@capacitor/app';
import { CapacitorHttp } from '@capacitor/core';
import { buildNumber, latest } from '../game/kinetic-release.ts';
import { actions } from './android-actions-copy.ts';
import { updateView } from './android-update-view.ts';
import { bridge, type State } from './android-update-bridge.ts';
const url = 'https://api.github.com/repos/workbench-soft/workbench-soft.github.io/releases?per_page=100';
export async function mountUpdates() {
  await import('../styles/app-update.css');
  const ui = updateView();
  const a = actions();
  const info = await App.getInfo();
  let busy = false,
    active = true;
  let timer = 0,
    epoch = 0;
  const result = ui.settings(() => void check(true));
  const schedule = (delay = 650) => {
    if (!active) return;
    clearTimeout(timer);
    timer = window.setTimeout(() => void check(false), delay);
  };
  async function stop(s: State, mode: 'discard' | 'cancel' | 'mobile' = 'discard') {
    let recover = mode !== 'discard';
    ++epoch;
    clearTimeout(timer);
    ui.clear();
    busy = true;
    try {
      await bridge.cancel({ id: s.id });
      recover = false;
      if (mode === 'mobile') {
        await bridge.start({ version: s.version, size: s.size, mobile: true });
        schedule();
      }
    } catch {
      result(a.retry);
      if (recover) schedule();
    } finally {
      busy = false;
    }
  }
  async function check(manual: boolean) {
    if (busy || !active) return;
    busy = true;
    const request = epoch;
    try {
      if (manual) result('');
      const s = await bridge.state().catch(() => undefined);
      if (!active || request !== epoch) return;
      if (!s) {
        if (manual) result(a.retry);
        return schedule(5000);
      }
      if (s.id) {
        if (s.status === 16 || buildNumber(s.version) <= Number(info.build)) {
          await stop(s);
          if (s.status === 16) result(a.retry);
          return;
        }
        if (s.status === 8) {
          ui.clear();
          if (await ui.ask('Kinetic ' + s.version, a.install)) await bridge.install({ id: s.id });
          else await stop(s);
          return;
        }
        const cancel = () => void stop(s, 'cancel');
        ui.meter(s, cancel, () => void stop(s, 'mobile'));
        return schedule();
      }
      ui.clear();
      const response = await CapacitorHttp.get({ url, connectTimeout: 6000, readTimeout: 6000 });
      if (response.status !== 200 || !Array.isArray(response.data)) throw Error();
      const apk = latest(response.data, Number(info.build));
      if (!active || request !== epoch) return;
      if (!apk) {
        if (manual) result(a.current + ' · ' + info.version);
        return;
      }
      const size = new Intl.NumberFormat(a.lang, { maximumFractionDigits: 1 }).format(apk.size / 1e6);
      const message = info.version + ' → ' + apk.version + ' · ' + size + ' MB';
      if (await ui.ask(message, a.download, !s.wifi)) {
        await bridge.start({ ...apk, mobile: !s.wifi });
        schedule();
      }
    } catch {
      if (!active || request !== epoch) return;
      if (manual) result(a.retry);
      ui.clear();
    } finally {
      busy = false;
    }
  }
  window.addEventListener('pagehide', () => {
    active = false;
    clearTimeout(timer);
  });
  await App.addListener('resume', () => void check(false));
  await check(false);
}
