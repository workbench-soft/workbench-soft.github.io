type Request = {
  prompt: string;
  image: string;
  mask: string;
  signal: AbortSignal;
};
type Reply = { error?: string; image?: { data?: string; mimeType?: string } };
type Ports = {
  fetch: typeof fetch;
  decode(source: string): Promise<HTMLImageElement>;
  current(): boolean;
};

export async function requestGeminiInpaint(request: Request, ports: Ports) {
  const response = await ports.fetch('/paint/ai/inpaint', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: request.signal,
    body: JSON.stringify({ prompt: request.prompt, image: request.image, mask: request.mask }),
  });
  const result: Reply = await response.json();
  if (!ports.current() || request.signal.aborted) return null;
  if (!response.ok) throw new Error(result.error || 'AI generation failed.');
  if (!result.image?.data || !/^image\/(png|jpeg|webp)$/.test(result.image.mimeType || ''))
    throw new Error('The AI returned an invalid image.');
  const generated = await ports.decode('data:' + result.image.mimeType + ';base64,' + result.image.data);
  if (!ports.current() || request.signal.aborted) return null;
  if (Math.abs(generated.naturalWidth / generated.naturalHeight - 1) > 0.02)
    throw new Error('Gemini returned an unexpected image aspect ratio. Generate again.');
  return generated;
}
