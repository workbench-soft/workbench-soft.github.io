import type { Promotion } from './types.ts';

/** GitHub owns the read-only platform labels; the broker changes only custom ones. */
export function nativeLabels(runner: Pick<Promotion, 'platform' | 'arch'>): string[] {
  return [
    'self-hosted',
    runner.platform === 'win' ? 'Windows' : 'macOS',
    runner.arch === 'arm64' ? 'ARM64' : 'X64',
  ];
}
export function customFullLabels(runner: Pick<Promotion, 'platform'>): string[] {
  return ['local', 'android', ...(runner.platform === 'win' ? ['heavy'] : [])];
}
