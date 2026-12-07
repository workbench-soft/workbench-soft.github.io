// Observe native storage and status events without changing recovery transactions.
export async function observeProjectRecovery(page) {
  page.on('dialog', async (dialog) => {
    console.error('Unexpected project recovery dialog:', dialog.type(), dialog.message());
    await dialog.dismiss();
  });
  await page.addInitScript(() => {
    const observations = (window.paintRecoveryObservations = []);
    const record = (value) => {
      observations.push(value);
      if (observations.length > 60) observations.shift();
    };
    const original = IDBDatabase.prototype.transaction;
    IDBDatabase.prototype.transaction = function (...args) {
      const transaction = original.apply(this, args);
      if (this.name !== 'workbench-paint-recovery') return transaction;
      transaction.addEventListener('complete', () => record({ event: 'complete', mode: transaction.mode }));
      transaction.addEventListener('abort', () =>
        record({ event: 'abort', mode: transaction.mode, error: transaction.error?.message }),
      );
      transaction.addEventListener('error', (event) =>
        record({ event: 'error', mode: transaction.mode, error: event.target?.error?.message }),
      );
      return transaction;
    };
    let previous = '';
    new MutationObserver(() => {
      const status = document.querySelector('#recoveryStatus')?.textContent;
      if (status && status !== previous) {
        previous = status;
        record({ event: 'status', status });
      }
    }).observe(document, { childList: true, subtree: true, characterData: true });
  });
}
