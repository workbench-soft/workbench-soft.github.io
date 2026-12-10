import { describe, expect, it } from 'vitest';
import { isPlacementCode, localRunIssue, placementText } from './terrain-reason.ts';

describe('W17 CH02 translated placement reasons', () => {
  it('turns run codes into counted text in the person language', () => {
    expect(localRunIssue('terrain-unused:3', -1, 'ru')).toBe(
      'Перед запуском используйте все детали: осталось 3 детали.',
    );
    expect(localRunIssue('terrain-unused:1', -1, 'en')).toBe('Use every part before Run: 1 part is left.');
    expect(localRunIssue('terrain-socket-empty', -1, 'de')).toBe('Fülle vor dem Start die markierte Nische.');
    expect(localRunIssue('terrain-hazard', -1, 'en')).toBe(
      'The ball touched a hazard. Change the route and run again.',
    );
    expect(localRunIssue('terrain-gate-order:2', -1, 'en')).toContain('gate 2 too early');
    expect(localRunIssue('Some other issue.', -1, 'ru')).toBe('Some other issue.');
  });

  it('names the kinds a niche takes', () => {
    expect(placementText('terrain-socket-kind', -1, ['bumper', 'beam'], 'en')).toBe(
      'This niche takes: Bouncer, Platform.',
    );
    expect(placementText('terrain-wall', -1, undefined, 'fr')).toBe(
      'Dans un mur. Placez la pièce dans un espace libre.',
    );
  });

  it('accepts only known codes from the server', () => {
    expect(isPlacementCode('terrain-no-build')).toBe(true);
    expect(isPlacementCode('drop table')).toBe(false);
  });
});
