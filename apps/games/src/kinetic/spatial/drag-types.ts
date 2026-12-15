import type { Part } from '../../shared/machine.ts';
import type { AxisDrag } from './axis-drag.ts';
import type { SpatialGroupDrag } from './group-drag.ts';
import type { Axis, Vec3 } from './types.ts';

export type Drag =
  | {
      mode: 'move';
      pointer: number;
      base: Part;
      grab: Vec3;
      moved: boolean;
      group?: SpatialGroupDrag;
      axisDrag?: AxisDrag;
    }
  | { mode: 'height'; pointer: number; base: Part; y: number; moved: boolean; group?: SpatialGroupDrag }
  | { mode: 'turn'; pointer: number; base: Part; axis: Axis; angle: number; moved: boolean }
  | { mode: 'orbit'; pointer: number; x: number; y: number }
  | { mode: 'pan'; pointer: number; x: number; y: number };

