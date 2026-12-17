import { expect, it } from 'vitest';
import { sha256Hex } from './sha256-hex.ts';

it('hashes text and bytes to the same lowercase hex digest', async () => {
  const abc = 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad';
  expect(await sha256Hex('abc')).toBe(abc);
  expect(await sha256Hex(new TextEncoder().encode('abc'))).toBe(abc);
});
