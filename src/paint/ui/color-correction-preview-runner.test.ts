import { afterEach, describe, expect, it, vi } from 'vitest';
import { defaultAdvancedCorrection } from '../engine/color-correction-recipe';
import { calculatePreviewFrames, type PreviewMessage, type PreviewRequest } from './color-correction-preview-job';
import { createPreviewRunner } from './color-correction-preview-runner';

const source = { pixels: Uint8ClampedArray.from([140, 130, 120, 255]), width: 1, height: 1 };

function request(exposure: number): PreviewRequest {
  const settings = defaultAdvancedCorrection();
  settings.values.exposure = exposure;
  return { after: { settings, enabled: true } };
}

function fixture(broken = false) {
  const sent: Extract<PreviewMessage, { kind: 'calculate' }>[] = [];
  const worker = {
    onmessage: null as ((event: MessageEvent) => void) | null,
    postMessage: (message: PreviewMessage) => message.kind === 'calculate' && sent.push(message),
    terminate: vi.fn(),
  };
  const deliver = vi.fn();
  const runner = createPreviewRunner(source, deliver, () => {
    if (broken) throw Error('Worker unavailable');
    return worker as unknown as Worker;
  });
  const reply = () => {
    const { id, view } = sent.at(-1)!.work;
    worker.onmessage?.({ data: { id, result: calculatePreviewFrames(source, view) } } as MessageEvent);
  };
  return { runner, sent, deliver, reply };
}

afterEach(() => vi.useRealTimers());

describe('P25.8 preview frames while the slider moves', () => {
  it('delivers the finished frame, then renders only the newest waiting view', () => {
    const { runner, sent, deliver, reply } = fixture();
    const [first, skipped, last] = [request(0.1), request(0.2), request(0.3)];
    runner.request(first);
    runner.request(skipped);
    runner.request(last);
    reply();
    expect(deliver).toHaveBeenCalledExactlyOnceWith(first, calculatePreviewFrames(source, first));
    reply();
    expect(deliver).toHaveBeenLastCalledWith(last, calculatePreviewFrames(source, last));
    expect(sent.map((message) => message.work.view)).toEqual([first, last]);
    runner.dispose();
  });

  it('renders a burst once on the CPU fallback and accepts later views', () => {
    vi.useFakeTimers();
    const { runner, deliver } = fixture(true);
    const views = Array.from({ length: 20 }, (_, index) => request(index / 10));
    for (const view of views) runner.request(view);
    vi.runAllTimers();
    expect(deliver).toHaveBeenCalledExactlyOnceWith(views[19], calculatePreviewFrames(source, views[19]!));
    const later = request(-1);
    runner.request(later);
    vi.runAllTimers();
    expect(deliver).toHaveBeenLastCalledWith(later, calculatePreviewFrames(source, later));
    runner.dispose();
  });

  it('delivers no frame after the panel closes', () => {
    const { runner, deliver, reply } = fixture();
    runner.request(request(0.1));
    runner.dispose();
    reply();
    expect(deliver).not.toHaveBeenCalled();
  });
});
