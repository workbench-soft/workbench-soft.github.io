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

/** The 3D workshop has its own camera and passes that instead. */
export function updateOrbitIndicator(s: EditorState, view: Pick<EditorState, 'orbit' | 'yaw' | 'pitch' | 'roll'> = s) {
  const i = indicators.get(s);
  if (!i?.widget || (i.orbit === view.orbit && i.yaw === view.yaw && i.pitch === view.pitch && i.roll === view.roll))
    return;
  const pose = compassPose(orbitBasis(view.orbit ? view : { yaw: 0, pitch: 0 }), i.heading);
  i.widget.update(pose);
  Object.assign(i, { orbit: view.orbit, yaw: view.yaw, pitch: view.pitch, roll: view.roll, heading: pose.heading });
}
