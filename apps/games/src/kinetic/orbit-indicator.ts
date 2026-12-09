import { compassPose } from '@workbench-soft/orientation-control';
import type { Compass } from '../components/kinetic/OrbitControl.tsx';
import type { EditorState } from './state.ts';
import { orbitBasis } from './orientation.ts';

type Indicator = {
  mount: (widget: Compass | undefined) => void;
  widget?: Compass;
  yaw?: number;
  pitch?: number;
  roll?: number;
  orbit?: boolean;
  heading: number;
};

const indicators = new WeakMap<EditorState, Indicator>();

export function compassMount(s: EditorState) {
  let indicator = indicators.get(s);
  if (!indicator) {
    const next: Indicator = {
      heading: 0,
      mount(widget) {
        next.widget = widget;
        next.orbit = undefined;
        updateOrbitIndicator(s);
      },
    };
    indicator = next;
    indicators.set(s, indicator);
  }
  return indicator.mount;
}

export function updateOrbitIndicator(s: EditorState) {
  const i = indicators.get(s);
  if (!i?.widget || (i.orbit === s.orbit && i.yaw === s.yaw && i.pitch === s.pitch && i.roll === s.roll)) return;
  const pose = compassPose(orbitBasis(s.orbit ? s : { yaw: 0, pitch: 0 }), i.heading);
  i.widget.update(pose);
  Object.assign(i, { orbit: s.orbit, yaw: s.yaw, pitch: s.pitch, roll: s.roll, heading: pose.heading });
}
