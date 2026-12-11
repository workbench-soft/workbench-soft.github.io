import { describe, expect, it } from 'vitest';
import { deployFailureReason } from './kinetic-deploy-failure.ts';

describe('deployFailureReason', () => {
  it('names a failed deploy check', () => {
    expect(deployFailureReason(Error('Room creation limit binding missing'))).toBe(
      'Room creation limit binding missing',
    );
    expect(deployFailureReason(Error('Worker settings request failed (HTTP 403)'))).toBe(
      'Worker settings request failed (HTTP 403)',
    );
  });

  it('withholds tool and parser messages', () => {
    const parse = new SyntaxError('Unexpected token \'<\', "<!DOCTYPE "... is not valid JSON');
    expect(deployFailureReason(parse)).toBe('SyntaxError (details withheld)');
    const fetchFailure = new TypeError('fetch failed', { cause: { code: 'UND_ERR_CONNECT_TIMEOUT' } });
    expect(deployFailureReason(fetchFailure)).toBe('TypeError UND_ERR_CONNECT_TIMEOUT (details withheld)');
    const system = Object.assign(Error("ENOENT: no such file or directory, open 'wrangler.jsonc'"), { code: 'ENOENT' });
    expect(deployFailureReason(system)).toBe('Error (details withheld)');
  });

  it('withholds messages that look like secret values', () => {
    expect(deployFailureReason(Error('Key ' + 'a'.repeat(64)))).toBe('Error (details withheld)');
    expect(deployFailureReason('a thrown string')).toBe('non-error value thrown');
  });
});
