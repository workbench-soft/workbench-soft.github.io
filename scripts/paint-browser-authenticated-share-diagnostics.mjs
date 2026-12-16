// Keep failed sharing diagnostic-only: never log room URLs, tokens or uploaded artwork.
export async function waitForShareCompletion(page, dialog, writes) {
  try {
    await dialog.waitFor({ state: 'hidden' });
  } catch (cause) {
    const status = await page
      .evaluate(() => {
        const snapshot = window.paintAuthorized?.status?.();
        return {
          connection: snapshot?.connection ?? null,
          durable: snapshot?.durable === true,
          localReady: snapshot?.localReady === true,
          providerSynced: snapshot?.providerSynced === true,
          pendingOperations: Number.isSafeInteger(snapshot?.pendingOperations) ? snapshot.pendingOperations : null,
          role: snapshot?.role ?? null,
        };
      })
      .catch(() => null);
    const busy = await dialog.getAttribute('aria-busy').catch(() => null);
    const alerts = await dialog
      .getByRole('alert')
      .allTextContents()
      .catch(() => []);
    throw new Error('Authenticated Paint share did not settle: ' + JSON.stringify({ busy, status, writes, alerts }), {
      cause,
    });
  }
}
