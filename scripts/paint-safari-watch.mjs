/** Runs in the page: keeps uncaught errors, and the files that the page hands over to save. */
export function watchPage() {
  window.paintErrors ??= [];
  if (window.paintFiles) return;
  window.paintFiles = [];
  addEventListener('error', ({ message }) => window.paintErrors.push(message));
  addEventListener('unhandledrejection', ({ reason }) => window.paintErrors.push(String(reason)));
  const native = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    if (!this.download) return native.call(this);
    const name = this.download;
    const read = async () => new Uint8Array(await (await fetch(this.href)).arrayBuffer());
    window.paintFiles.push(
      read().then((bytes) => {
        let text = '';
        for (let i = 0; i < bytes.length; i += 8192) text += String.fromCharCode(...bytes.subarray(i, i + 8192));
        return { name, bytes: btoa(text) };
      }),
    );
  };
}

/** Runs in the page: a new page starts with empty storage, as in Playwright. */
export async function clearStorage() {
  localStorage.clear();
  sessionStorage.clear();
  const wipe = ({ name }) =>
    new Promise((resolve, reject) => {
      const request = indexedDB.deleteDatabase(name);
      request.onsuccess = resolve;
      request.onerror = () => reject(request.error);
    });
  await Promise.all((await indexedDB.databases()).map(wipe));
}
