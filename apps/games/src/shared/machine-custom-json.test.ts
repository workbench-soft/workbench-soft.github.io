import { describe, expect, it, vi } from 'vitest';
import { parseCustomJson, PRIVATE_MISSION_BYTES } from './machine-custom-json.ts';

describe('W12 bounded custom JSON parsing', () => {
  it.each(['a', '\u00e9', '\u{1f680}'])('accepts exactly the UTF-8 byte limit with %s', (symbol) => {
    const bytes = new TextEncoder().encode(symbol).length;
    const count = Math.floor((PRIVATE_MISSION_BYTES - 2) / bytes);
    const payload = symbol.repeat(count);
    const raw = JSON.stringify(payload).padEnd(PRIVATE_MISSION_BYTES - count * bytes + payload.length);
    expect(new TextEncoder().encode(raw).length).toBe(PRIVATE_MISSION_BYTES);
    expect(parseCustomJson(raw)).toBe(payload);
    expect(() => parseCustomJson(raw + ' ')).toThrow('custom-error:tooLarge');
  });

  it('rejects oversized UTF-16 input before encoding or parsing', () => {
    const encode = vi.spyOn(TextEncoder.prototype, 'encode');
    const parse = vi.spyOn(JSON, 'parse');
    let error: unknown;
    let encodeCalls = 0;
    let parseCalls = 0;
    try {
      parseCustomJson(' '.repeat(PRIVATE_MISSION_BYTES + 1));
    } catch (cause) {
      error = cause;
    } finally {
      encodeCalls = encode.mock.calls.length;
      parseCalls = parse.mock.calls.length;
      encode.mockRestore();
      parse.mockRestore();
    }
    expect(error).toEqual(Error('custom-error:tooLarge'));
    expect(encodeCalls).toBe(0);
    expect(parseCalls).toBe(0);
  });

  it('distinguishes malformed JSON from resource limit errors', () => {
    expect(() => parseCustomJson('{')).toThrow('custom-error:file');
  });
});
