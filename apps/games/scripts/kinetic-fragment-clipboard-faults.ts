import type { Page } from 'playwright';

// The only injected behavior is the public Clipboard API boundary. Normal reads/writes remain native.
export async function clipboardFaults(page: Page) {
  await page.addInitScript(() => {
    type Pending = { release: () => void; reject: () => void };
    const clipboard = navigator.clipboard;
    const read = clipboard.readText.bind(clipboard),
      write = clipboard.writeText.bind(clipboard);
    const faults = { mode: '' as '' | 'read' | 'write' | 'deny', calls: 0, pending: undefined as Pending | undefined };
    Object.defineProperty(window, '__kineticClipboardFault', { value: faults });
    const gate = async <T>(kind: 'read' | 'write', action: () => Promise<T>) => {
      faults.calls++;
      if (faults.mode === 'deny') throw new DOMException('Clipboard permission denied', 'NotAllowedError');
      const outcome = action().then(
        (value) => ({ ok: true as const, value }),
        (error: unknown) => ({ ok: false as const, error }),
      );
      if (faults.mode === kind)
        await new Promise<void>((resolve, reject) => {
          faults.pending = {
            release: resolve,
            reject: () => reject(new DOMException('Clipboard denied', 'NotAllowedError')),
          };
        });
      const settled = await outcome;
      if (!settled.ok) throw settled.error;
      return settled.value;
    };
    Object.defineProperty(clipboard, 'readText', { value: () => gate('read', read) });
    Object.defineProperty(clipboard, 'writeText', { value: (text: string) => gate('write', () => write(text)) });
  });
}

type FaultWindow = Window & {
  __kineticClipboardFault: {
    mode: '' | 'read' | 'write' | 'deny';
    calls: number;
    pending?: { release: () => void; reject: () => void };
  };
};

export const setClipboardFault = (page: Page, mode: '' | 'read' | 'write' | 'deny') =>
  page.evaluate((value) => {
    const fault = (window as unknown as FaultWindow).__kineticClipboardFault;
    fault.mode = value;
    fault.pending = undefined;
  }, mode);
export const clipboardHeld = (page: Page) =>
  page.waitForFunction(() => !!(window as unknown as FaultWindow).__kineticClipboardFault.pending);
export const releaseClipboard = (page: Page) =>
  page.evaluate(() => {
    const fault = (window as unknown as FaultWindow).__kineticClipboardFault;
    fault.mode = '';
    fault.pending?.release();
    fault.pending = undefined;
  });
