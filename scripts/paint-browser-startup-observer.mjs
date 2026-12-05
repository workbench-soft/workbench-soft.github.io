export function observeEditorStartup() {
  performance.setResourceTimingBufferSize(2000);
  let ready = false;
  let frame;
  const inspect = () => {
    if (ready) return;
    const ports = Reflect.get(document, Symbol.for('workbench-soft.paint.port-registry.v1'))?.ports;
    const editor = ports?.get('collaboration-editor');
    const image = document.getElementById('image');
    if (
      !ports?.has('sharing-source') ||
      !editor ||
      editor.busy() ||
      image?.width !== 960 ||
      image.height !== 600 ||
      !document.querySelector('#layerList .layer-row')
    )
      return;
    if (
      image.getBoundingClientRect().width <= 0 ||
      getComputedStyle(document.body).display !== 'flex' ||
      getComputedStyle(document.getElementById('viewport')).position !== 'relative'
    )
      return;
    ready = true;
    const readyMs = performance.now();
    observer.disconnect();
    cancelAnimationFrame(frame);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        window.paintStartupBenchmark = { readyMs, frameReadyMs: performance.now() };
      });
    });
  };
  const observer = new MutationObserver(inspect);
  observer.observe(document, { subtree: true, childList: true, attributes: true });
  const poll = () => {
    inspect();
    if (!ready) frame = requestAnimationFrame(poll);
  };
  frame = requestAnimationFrame(poll);
}

export function readStartupResources() {
  const timing = window.paintStartupBenchmark;
  const resources = performance
    .getEntriesByType('resource')
    .filter(
      (entry) => new URL(entry.name).pathname.startsWith('/paint/') && new URL(entry.name).pathname.endsWith('.js'),
    )
    .filter((entry) => entry.responseEnd <= timing.frameReadyMs)
    .map((entry) => ({
      url: entry.name,
      path: new URL(entry.name).pathname,
      encodedBodyBytes: entry.encodedBodySize,
      decodedBodyBytes: entry.decodedBodySize,
      resourceTransferBytes: entry.transferSize,
    }));
  return { ...timing, resources };
}
