import { describe, expect, it } from 'vitest';
import { readPrivateBody } from './machine-private-body.ts';

const request = (body: BodyInit | null) =>
  new Request('https://games.example.test', { method: 'POST', body, duplex: 'half' } as RequestInit);

describe('Bounded private room request body', () => {
  it('accepts exactly 1024 bytes and rejects one more', async () => {
    const json = '{"role":"editor"}';
    const boundary = ' '.repeat(1024 - json.length) + json;
    expect(await readPrivateBody(request(boundary))).toEqual({ role: 'editor' });
    expect(await readPrivateBody(request(boundary + ' '))).toEqual({});
  });

  it('counts UTF-8 bytes instead of JavaScript string length', async () => {
    const json = JSON.stringify({ role: 'editor', note: 'é'.repeat(700) });
    expect(json.length).toBeLessThan(1024);
    expect(new TextEncoder().encode(json).byteLength).toBeGreaterThan(1024);
    expect(await readPrivateBody(request(json))).toEqual({});
  });

  it('rejects malformed, missing, non-object and invalid UTF-8 bodies', async () => {
    for (const invalid of [null, '{', '[]', 'null', new Uint8Array([123, 255, 125])]) {
      expect(await readPrivateBody(request(invalid))).toEqual({});
    }
  });

  it('stops an oversized streaming upload and releases the reader', async () => {
    let cancelled = false;
    const stream = new ReadableStream<Uint8Array>({
      pull(controller) {
        controller.enqueue(new Uint8Array(800));
      },
      cancel() {
        cancelled = true;
      },
    });
    const upload = request(stream);
    expect(await readPrivateBody(upload)).toEqual({});
    expect(cancelled).toBe(true);
    expect(upload.body?.locked).toBe(false);
  });

  it('decodes a valid multibyte character across chunk boundaries', async () => {
    const bytes = new TextEncoder().encode('{"note":"é"}');
    const split = bytes.indexOf(195) + 1;
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(bytes.slice(0, split));
        controller.enqueue(bytes.slice(split));
        controller.close();
      },
    });
    expect(await readPrivateBody(request(stream))).toEqual({ note: 'é' });
  });

  it('rejects a locked request body without throwing', async () => {
    const upload = request('{"role":"viewer"}');
    const reader = upload.body?.getReader();
    try {
      expect(await readPrivateBody(upload)).toEqual({});
    } finally {
      reader?.releaseLock();
    }
  });
});
