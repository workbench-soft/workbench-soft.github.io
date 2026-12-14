import { describe, expect, it } from 'vitest';
import { privateDeviceHost } from './kinetic-render-bench-options.ts';

describe('physical benchmark listener', () => {
  it('only accepts explicit private LAN IPv4 addresses', () => {
    for (const value of ['10.1.2.3', '172.16.1.2', '172.31.255.1', '192.168.1.2'])
      expect(privateDeviceHost(value)).toBe(true);
    for (const value of ['0.0.0.0', '127.0.0.1', '172.15.1.2', '172.32.1.2', '8.8.8.8', '::', 'localhost'])
      expect(privateDeviceHost(value)).toBe(false);
  });
});
