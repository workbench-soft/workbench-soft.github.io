import { h, render } from 'preact';
import { OfflineStatus } from '../components/kinetic/OfflineStatus.tsx';
import { el } from './dom.ts';
import { outboxNoticeCopy } from './outbox-notice-copy.ts';

const show = (ready: boolean, message: string) =>
  render(h(OfflineStatus, { ready, message }), el('offline-status-panel'));
export async function setupOffline() {
  if (!('serviceWorker' in navigator) || !window.isSecureContext) {
    show(false, outboxNoticeCopy().offlineUnsupported);
    return;
  }
  show(false, outboxNoticeCopy().offlinePreparing);
  const timeout = setTimeout(
    () => show(false, outboxNoticeCopy().offlineNotReady),
    30000,
  );
  try {
    try {
      await navigator.serviceWorker.register('/games/kinetic/offline-worker.js', {
        scope: '/games/kinetic/',
        updateViaCache: 'none',
      });
    } catch (error) {
      if (!(await navigator.serviceWorker.getRegistration('/games/kinetic/'))?.active) throw error;
    }
    const registration = await navigator.serviceWorker.ready;
    const channel = new MessageChannel();
    channel.port1.addEventListener(
      'message',
      (event) => {
        clearTimeout(timeout);
        channel.port1.close();
        const version = document.querySelector<HTMLMetaElement>('meta[name="kinetic-offline-build"]')?.content;
        const matching = !!version && event.data?.version === version;
        const ready = matching && event.data?.ready === true;
        show(
          ready,
          !matching
            ? outboxNoticeCopy().offlinePending
            : ready
              ? outboxNoticeCopy().offlineReady
              : outboxNoticeCopy().offlineIncomplete,
        );
      },
      { once: true },
    );
    channel.port1.start();
    registration.active?.postMessage({ t: 'kinetic-offline-status' }, [channel.port2]);
  } catch {
    clearTimeout(timeout);
    show(false, outboxNoticeCopy().offlineFailed);
  }
}
