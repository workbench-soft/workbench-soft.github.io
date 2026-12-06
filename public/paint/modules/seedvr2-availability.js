// Generated from src/paint/engine/seedvr2-availability.ts. Do not edit directly.
export function createSeedAvailability(ports) {
  let revision = 0;
  let active = null;
  function cancel() {
    revision++;
    active?.abort();
    active = null;
  }
  async function refresh() {
    if (ports.hostname !== '127.0.0.1') return;
    cancel();
    const id = revision;
    const controller = new AbortController();
    active = controller;
    let available = false;
    let reason = 'Start ComfyUI with SeedVR2 installed, then reopen AI upscale.';
    try {
      const response = await ports.fetch('/paint/seedvr2/status', {
        headers: ports.headers,
        cache: 'no-store',
        signal: controller.signal,
      });
      const status = response.ok ? await response.json() : {};
      available = status.available === true;
      if (typeof status.reason === 'string') reason = status.reason;
    } catch {
      available = false;
    } finally {
      if (active === controller) active = null;
    }
    if (id !== revision || controller.signal.aborted || !ports.open()) return;
    ports.update({ seedVisible: true, seedAvailable: available, seedReason: available ? '' : reason });
    if (!available && ports.model() === 'seedvr2' && !ports.busy()) ports.fallback();
  }
  return { refresh, cancel };
}
