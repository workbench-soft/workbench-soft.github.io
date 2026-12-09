type Request = {
  prompt: string;
  image: string;
  mask: string;
  signal: AbortSignal;
};
type Ports = {
  fetch: typeof fetch;
  decode(source: string): Promise<HTMLImageElement>;
  current(): boolean;
};

const maxResponseBytes = 32 * 1024 * 1024;
const maxImageSide = 4096;
const invalidImage = 'The AI returned an invalid image.';

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : {};
}

async function readReply(response: Response, signal: AbortSignal, active: () => boolean) {
  let remaining = maxResponseBytes;
  const body = response.body?.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        remaining -= chunk.byteLength;
        if (remaining < 0 || !active()) throw Error(invalidImage);
        controller.enqueue(chunk);
      },
    }),
    { signal },
  );
  try {
    return record(await new Response(body).json());
  } catch {
    return {};
  }
}

export async function requestGeminiInpaint(request: Request, ports: Ports) {
  const active = () => ports.current() && !request.signal.aborted;
  if (!active()) return null;
  const { fetch: fetchInpaint } = ports;
  try {
    const response = await fetchInpaint('/paint/ai/inpaint', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: request.signal,
      body: JSON.stringify({ prompt: request.prompt, image: request.image, mask: request.mask }),
    });
    if (!active()) {
      void response.body?.cancel().catch(() => {});
      return null;
    }
    const result = await readReply(response, request.signal, active);
    if (!active()) return null;
    if (!response.ok)
      throw Error(typeof result.error === 'string' && result.error.trim() ? result.error : 'AI generation failed.');
    const { data, mimeType } = record(result.image);
    if (typeof data !== 'string' || !data || typeof mimeType !== 'string' || !/^image\/(png|jpeg|webp)$/.test(mimeType))
      throw Error(invalidImage);
    const generated = await ports.decode('data:' + mimeType + ';base64,' + data).catch(() => null);
    if (!active()) return null;
    if (!generated) throw Error(invalidImage);
    const { naturalWidth: width, naturalHeight: height } = generated;
    if (![width, height].every((side) => Number.isInteger(side) && side > 0 && side <= maxImageSide))
      throw Error(invalidImage);
    if (Math.abs(width / height - 1) > 0.02)
      throw Error('Gemini returned an unexpected image aspect ratio. Generate again.');
    return generated;
  } catch (error) {
    if (!active()) return null;
    throw error;
  }
}
