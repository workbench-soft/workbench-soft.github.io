import { vi } from 'vitest';

export function mockUpscaleActions() {
  return {
    setOption: vi.fn(),
    downloadAll: vi.fn(),
    cancelDownload: vi.fn(),
    persist: vi.fn(),
    deleteRuntime: vi.fn(),
    close: vi.fn(),
    compare: vi.fn(),
    save: vi.fn(),
    use: vi.fn(),
    start: vi.fn(),
  };
}
