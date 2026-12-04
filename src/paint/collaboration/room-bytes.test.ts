import { expect, it } from 'vitest';
import { decodeRoomBytes, encodeRoomBytes } from './room-bytes';

it('decodes a near-limit immutable update without recursive-pattern stack growth', () => {
  const bytes = new Uint8Array(3_900_000);
  for (let index = 0; index < bytes.length; index++) bytes[index] = index % 251;
  const decoded = decodeRoomBytes(encodeRoomBytes(bytes), 4_194_304);
  expect(decoded.length).toBe(bytes.length);
  expect(decoded.every((value, index) => value === bytes[index])).toBe(true);
});

it.each(['===A', '=AAA', 'AA=A', 'A===', 'AA', 'AAA', 'AA A', 'AA\nA', 'AA_A', 'AA-A', 'AAAA='])(
  'rejects malformed base64 before applying document bytes (%#)',
  (value) => {
    expect(() => decodeRoomBytes(value, 10)).toThrow();
  },
);

it('accepts exact padding and enforces decoded size', () => {
  for (const bytes of [new Uint8Array([0]), new Uint8Array([0, 1]), new Uint8Array([0, 1, 2])])
    expect(decodeRoomBytes(encodeRoomBytes(bytes), bytes.length)).toEqual(bytes);
  expect(() => decodeRoomBytes('AAEC', 2)).toThrow();
});
