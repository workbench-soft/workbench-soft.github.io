import { describe, expect, it, vi } from 'vitest';
import { createBlankImage } from './engine/new-image';

function fixture() {
  return {
    busy: vi.fn(() => false),
    generation: vi.fn(() => 1),
    request: vi.fn(async (): Promise<{ width: string; height: string } | null> => ({ width: '800', height: '600' })),
    maxPixels: 8000000,
    confirmDiscard: vi.fn(async () => true),
    create: vi.fn(),
    refreshRecent: vi.fn(async () => {}),
    recoveryError: vi.fn(),
    say: vi.fn(),
  };
}

describe('Paint blank image command', () => {
  it('creates a confirmed document and refreshes recovery without waiting for storage', async () => {
    const ports = fixture();
    ports.refreshRecent.mockRejectedValueOnce(new Error('Storage blocked'));
    await createBlankImage(ports);
    expect(ports.create).toHaveBeenCalledWith(800, 600, 'Untitled 800 × 600');
    expect(ports.refreshRecent).toHaveBeenCalledOnce();
    expect(ports.recoveryError).toHaveBeenCalledOnce();
  });

  it('rejects obsolete dialogs and busy documents before asking to discard', async () => {
    for (const change of ['generation', 'busy'] as const) {
      const ports = fixture();
      ports.request.mockImplementationOnce(async () => {
        if (change === 'generation') ports.generation.mockReturnValue(2);
        else ports.busy.mockReturnValue(true);
        return { width: '100', height: '100' };
      });
      await createBlankImage(ports);
      expect(ports.confirmDiscard).not.toHaveBeenCalled();
      expect(ports.create).not.toHaveBeenCalled();
    }
  });

  it('rechecks generation and busy state after asynchronous discard protection', async () => {
    for (const change of ['generation', 'busy'] as const) {
      const ports = fixture();
      ports.confirmDiscard.mockImplementationOnce(async () => {
        if (change === 'generation') ports.generation.mockReturnValue(2);
        else ports.busy.mockReturnValue(true);
        return true;
      });
      await createBlankImage(ports);
      expect(ports.create).not.toHaveBeenCalled();
      expect(ports.refreshRecent).not.toHaveBeenCalled();
    }
  });

  it('validates dimensions before allowing any destructive operation', async () => {
    for (const [width, height] of [
      ['0', '10'],
      ['-1', '10'],
      ['1.5', '10'],
      ['NaN', '10'],
      ['8193', '1'],
      ['4000', '3000'],
    ]) {
      const ports = fixture();
      ports.request.mockResolvedValueOnce({ width: width!, height: height! });
      await createBlankImage(ports);
      expect(ports.say).toHaveBeenCalledWith('Enter a valid size, up to 8 megapixels.');
      expect(ports.confirmDiscard).not.toHaveBeenCalled();
      expect(ports.create).not.toHaveBeenCalled();
    }
  });

  it('leaves cancelled dialogs and declined discard unchanged', async () => {
    const ports = fixture();
    ports.request.mockResolvedValueOnce(null);
    await createBlankImage(ports);
    expect(ports.confirmDiscard).not.toHaveBeenCalled();
    ports.confirmDiscard.mockResolvedValueOnce(false);
    await createBlankImage(ports);
    expect(ports.create).not.toHaveBeenCalled();
  });
});
