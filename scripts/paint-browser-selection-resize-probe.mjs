import assert from 'node:assert/strict';

// Observe real pointer events without intercepting them or exposing editor state.
export function installResizeProbe(page) {
  return page.evaluate(() => {
    const trace = { down: null, events: [], checks: [], nativeDrags: 0, nativeSelections: 0 };
    window.__paintResizeTrace = trace;
    const types = [
      'pointerdown',
      'pointermove',
      'pointerup',
      'pointercancel',
      'gotpointercapture',
      'lostpointercapture',
    ];
    for (const type of [...types, 'dragstart', 'selectstart']) {
      document.addEventListener(
        type,
        (event) => {
          if (!(event.target instanceof Element)) return;
          if (event.target.closest('#stage')) {
            if (type === 'dragstart') trace.nativeDrags++;
            if (type === 'selectstart' && !event.defaultPrevented) trace.nativeSelections++;
          }
          const entry = {
            type,
            id: event.pointerId,
            x: event.clientX,
            y: event.clientY,
            buttons: event.buttons,
            target: event.target.id || event.target.tagName,
            corner: event.target.closest('[data-corner]')?.getAttribute('data-corner') ?? null,
          };
          if (type === 'pointerdown') trace.down = entry;
          trace.events.push(entry);
          if (trace.events.length > 16) trace.events.shift();
        },
        // The editor cancels a text selection on its way up, so that event is read last.
        { capture: type !== 'selectstart', passive: true },
      );
    }
  });
}

export async function inspectResize(page, point, phase) {
  const state = await page.evaluate(
    ({ point, phase }) => {
      const trace = window.__paintResizeTrace;
      const stage = document.getElementById('stage');
      const handle = document.querySelector('#selectionHandles [data-corner="se"]');
      const hit = document.elementFromPoint(point.x, point.y);
      const sample = (id) => [...document.getElementById(id).getContext('2d').getImageData(32, 32, 1, 1).data];
      const result = {
        phase,
        hit: hit?.id || hit?.tagName,
        corner: hit?.closest('[data-corner]')?.getAttribute('data-corner') ?? null,
        handle: handle.getBoundingClientRect().toJSON(),
        stage: stage.getBoundingClientRect().toJSON(),
        down: trace.down,
        captured: phase === 'captured' && !!trace.down && stage.hasPointerCapture(trace.down.id),
        image: sample('image'),
        overlay: sample('overlay'),
      };
      trace.checks.push(result);
      if (trace.checks.length > 8) trace.checks.shift();
      return result;
    },
    { point, phase },
  );
  if (phase === 'before') {
    assert.equal(state.corner, 'se', 'Resize pointer must hit the real southeast handle');
  } else {
    assert.equal(state.down?.corner, 'se', 'Pointerdown must reach the southeast handle');
    assert.equal(state.captured, true, 'Selection resize must capture the pointer on the stage');
  }
}

export async function reportResizeFailure(page, errors, error) {
  const state = await page
    .evaluate(() => {
      const image = document.getElementById('image');
      const handle = document.querySelector('#selectionHandles [data-corner="se"]');
      return {
        trace: window.__paintResizeTrace,
        size: { width: image?.width, height: image?.height },
        status: document.getElementById('status')?.textContent,
        tool: document.querySelector('[data-tool][aria-pressed="true"]')?.getAttribute('data-tool'),
        handle: handle?.getBoundingClientRect().toJSON(),
      };
    })
    .catch((failure) => ({ inspectionError: String(failure) }));
  console.error('Selection resize failure evidence: ' + JSON.stringify({ error: String(error), errors, state }));
}
