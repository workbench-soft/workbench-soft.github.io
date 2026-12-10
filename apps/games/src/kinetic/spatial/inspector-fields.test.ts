import { describe, expect, it } from 'vitest';
import { WORLD } from '../../shared/machine.ts';
import { facing, heightOf, readField, stepField, writeField, type Pose } from './inspector-fields.ts';
import { fromAngles } from './rotation.ts';
import { spatialCopy } from './spatial-copy.ts';
import { IDENTITY, SPATIAL_DEPTH } from './types.ts';

const pose: Pose = { x: 10, y: 300, z: -40, q: IDENTITY };
const value = (result: ReturnType<typeof writeField>) => ('pose' in result ? result.pose : result);

describe('spatial inspector fields', () => {
  it('reads and writes x, y, z and the three angles', () => {
    const turned = value(writeField(pose, 'yaw', '45')) as Pose;
    expect(readField(turned, 'yaw')).toBe(45);
    expect(value(writeField(turned, 'z', '-12,5'))).toMatchObject({ z: -12.5, x: 10 });
    expect(readField(value(writeField(turned, 'roll', '370')) as Pose, 'roll')).toBe(10);
  });

  it('refuses text and values past the build space', () => {
    expect(writeField(pose, 'x', 'abc')).toEqual({ error: 'number' });
    expect(writeField(pose, 'z', String(SPATIAL_DEPTH + 1))).toEqual({
      error: 'range',
      min: -SPATIAL_DEPTH,
      max: SPATIAL_DEPTH,
    });
    expect(writeField(pose, 'y', String(WORLD))).toHaveProperty('pose');
  });

  it('steps positions by the grid and angles by 15°', () => {
    expect(value(stepField(pose, 'x', 1, 16))).toMatchObject({ x: 26 });
    expect(readField(value(stepField(pose, 'pitch', -1, 16)) as Pose, 'pitch')).toBe(-15);
  });

  it('names the compass point a part faces and its height above the floor', () => {
    expect(facing(IDENTITY)).toBe(2);
    expect(facing(fromAngles({ yaw: 90, pitch: 0, roll: 0 }))).toBe(0);
    expect(facing(fromAngles({ yaw: 0, pitch: 0, roll: 90 }))).toBe(-1);
    expect(heightOf(pose, 500)).toBe(200);
  });
});

describe('spatial editor copy', () => {
  it('speaks height, depth and direction in each language', () => {
    expect(spatialCopy('en').describe('Ramp', 120, -40, 2)).toBe('Ramp: height 120, depth -40, facing east.');
    expect(spatialCopy('ru').describe('Рампа', 120, -40, -1)).toBe(
      'Рампа: высота 120, глубина -40, направление: вертикально вверх или вниз.',
    );
  });

  it('explains a refused placement and a bad field value', () => {
    const copy = spatialCopy('en');
    expect(copy.refusal({ reason: 'part', id: 'p1' }, () => 'Ramp')).toBe(
      'Overlaps Ramp. Move it or pick another spot.',
    );
    expect(copy.refusal({ reason: 'bounds' }, () => '')).toContain('build space');
    expect(copy.fieldError({ error: 'range', min: -5, max: 5 })).toBe('Type a value from -5 to 5.');
    for (const lang of ['de', 'fr', 'es', 'zh', 'ja', 'ko', 'nb']) expect(spatialCopy(lang).directions).toHaveLength(8);
  });
});
