export async function browserDiagnostics(contexts) {
  return Promise.all(
    contexts
      .flatMap((context) => context.pages())
      .map(async (page) => {
        return page
          .evaluate(() => ({
            status: window.paintAuthorized?.status(),
            controls: window.paintAuthorized?.controls(),
            editor: document.querySelector('#status')?.textContent,
            upscale: document.querySelector('#upscaleStatus')?.textContent,
            errors: [...document.querySelectorAll('[role=alert]')].map((node) => node.textContent),
          }))
          .catch(() => null);
      }),
  );
}
