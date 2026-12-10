// Observe native transfers, replies and termination without replacing the repair algorithm.
export async function installRepairProbe(page) {
  await page.addInitScript(() => {
    const probe = { mode: 'pass', records: [] };
    window.repairProbe = probe;
    const NativeWorker = window.Worker;
    window.Worker = class extends NativeWorker {
      constructor(url, options) {
        super(url, options);
        if (!new URL(url, location.href).pathname.endsWith('/inpaint-worker.js')) return;
        const record = { mode: probe.mode, posts: 0, replies: 0, terminations: 0 };
        this.repairRecord = record;
        probe.records.push(record);
        this.addEventListener('message', (event) => {
          record.replies++;
          record.resultBytes = event.data.result?.byteLength ?? 0;
          record.error = event.data.error ?? null;
          if (record.mode === 'reply' || record.mode === 'invalid') event.stopImmediatePropagation();
          if (record.mode === 'invalid') this.onmessage?.(new MessageEvent('message', { data: null }));
        });
      }

      postMessage(request, transfer) {
        const record = this.repairRecord;
        if (!record) return super.postMessage(request, transfer);
        record.width = request.w;
        record.height = request.h;
        record.inputBytes = [request.pixels.byteLength, request.coverage.byteLength];
        super.postMessage(request, transfer);
        record.detached = [request.pixels.byteLength, request.coverage.byteLength];
        record.posts++;
        if (record.mode === 'post') queueMicrotask(() => document.getElementById('aiCancel').click());
      }

      terminate() {
        if (this.repairRecord) this.repairRecord.terminations++;
        return super.terminate();
      }
    };
  });
}
