import { describe, expect, it } from 'vitest';
import { selectionContextModel } from './selection-context-model.ts';
import { part } from '../shared/machine-puzzle-builder.ts';

describe('Selected part context', () => {
  it('uses the catalogue and mission setting restrictions', () => {
    const pulley = part('p', 'pulleyDrive', 0, 0);
    const gear = part('g', 'gearDrive', 0, 0);
    expect(selectionContextModel(pulley, [], 1, -1)).toMatchObject({
      connectionLabel: 'Belt connections',
      settingsLabel: 'Part settings',
      settingsTarget: 'part-setting',
    });
    expect(selectionContextModel(gear, [], 1, 1)).toMatchObject({
      connectionLabel: 'Gear connections',
      settingsLabel: '',
    });
    expect(selectionContextModel(part('b', 'manualButton', 0, 0), [], 1, 1)).toMatchObject({
      connectionLabel: 'Signal connections',
      settingsLabel: 'Pulse button controls',
      settingsTarget: 'press-pulse-button',
    });
  });

  it('offers framing only for a group and nothing when the selection is empty', () => {
    const pulley = part('p', 'pulleyDrive', 0, 0);
    expect(selectionContextModel(pulley, [], 2, -1)).toMatchObject({
      count: 2,
      connectionLabel: '',
      settingsLabel: '',
    });
    expect(selectionContextModel(undefined, [], 0, -1)).toBeNull();
  });
});
