export function validateApp(app) {
  const text = (value, maximum) => typeof value === 'string' && value.length > 0 && value.length <= maximum;
  if (
    app?.owner?.login?.toLowerCase() !== 'workbench-soft' ||
    app.owner.type !== 'Organization' ||
    !Number.isSafeInteger(app.id) ||
    app.id <= 0 ||
    !text(app.client_id, 100) ||
    !text(app.client_secret, 1024) ||
    !text(app.pem, 16384) ||
    !app.pem.includes('PRIVATE KEY-----') ||
    !text(app.slug, 100) ||
    !/^[a-z0-9-]+$/.test(app.slug)
  ) {
    throw new Error('GitHub returned an unexpected App registration. Check organization App settings.');
  }
  return app;
}
