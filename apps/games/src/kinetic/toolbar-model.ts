import { canConnect } from '../shared/machine-wires.ts';
import type { EditorState } from './state.ts';
import type { RenderQuality } from './scene-quality.ts';
import type { OrbitStep } from './orbit-step.ts';

export function toolbarModel(
  s: Pick<
    EditorState,
    'tool' | 'placement' | 'orbit' | 'connected' | 'running' | 'member' | 'design' | 'level' | 'selected'
  > & { quality?: RenderQuality },
  outside = 0,
) {
  return {
    select: s.tool === 'select' && !s.placement,
    pan: s.tool === 'pan' && !s.placement,
    link: s.tool === 'link' && !s.placement,
    orbit: s.orbit,
    quality: s.quality ?? 'auto',
    outside,
    canFitSelection: s.design.parts.some((part) => part.id === s.selected),
    canLink: s.connected && !s.running && s.member?.role !== 'viewer' && canConnect(s.design.links, s.level),
  };
}

export type ToolbarModel = ReturnType<typeof toolbarModel>;
export type ViewAction =
  | 'select'
  | 'pan'
  | 'orbit'
  | OrbitStep
  | 'reset-orientation'
  | 'zoom-in'
  | 'zoom-out'
  | 'zoom-reset'
  | 'fit-selection'
  | 'reset-view'
  | `quality-${RenderQuality}`;
