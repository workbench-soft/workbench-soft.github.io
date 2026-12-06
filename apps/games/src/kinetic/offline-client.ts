import { h, render } from 'preact';
import { OfflineStatus } from '../components/kinetic/OfflineStatus.tsx';
import { el } from './dom.ts';

const show = (ready: boolean, message: string) =>
  render(h(OfflineStatus, { ready, message }), el('offline-status-panel'));
export async function setupOffline() {
  if (!('serviceWorker' in navigator) || !window.isSecureContext) {
    show(false, 'Offline reopening is unavailable in this browser. Export projects to keep a backup.');
    return;
  }
  show(false, 'Preparing files for offline projects…');
  const timeout = setTimeout(
    () => show(false, 'Offline files are not ready. Keep this page open or retry online.'),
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
            ? 'An offline update is pending. Close Kinetic tabs and reopen online to finish it.'
            : ready
              ? 'Local projects are ready to reopen and run offline.'
              : 'Offline files are incomplete. Reopen online to prepare them.',
        );
      },
      { once: true },
    );
    channel.port1.start();
    registration.active?.postMessage({ t: 'kinetic-offline-status' }, [channel.port2]);
  } catch {
    clearTimeout(timeout);
    show(false, 'Offline files could not be saved. Local project export is still available.');
  }
}
