import { sourceTool } from './gesture-start-routing.js';

export type TemporaryToolState = {
  tool: string;
  lastNonMoveTool: string;
  returnTool: string | null;
  altHeld: boolean;
  gesture: boolean;
  touches: boolean;
};

export type TemporaryToolTransition = { tool: string; returnTool: string | null };

export type TemporaryToolPorts = {
  read(): TemporaryToolState;
  choose(tool: string): boolean;
  setReturnTool(tool: string | null): void;
};

export function temporaryToolTransition(state: TemporaryToolState): TemporaryToolTransition | null {
  if (state.gesture || state.touches) return null;
  if (state.returnTool === null && (sourceTool(state.tool) || state.tool === 'inpaint')) return null;
  if (state.altHeld && state.returnTool === null)
    return {
      tool: state.tool === 'transform' ? state.lastNonMoveTool : 'transform',
      returnTool: state.tool,
    };
  if (!state.altHeld && state.returnTool !== null) return { tool: state.returnTool, returnTool: null };
  return null;
}

export function syncTemporaryToolTransition(ports: TemporaryToolPorts): boolean {
  const transition = temporaryToolTransition(ports.read());
  if (!transition || !ports.choose(transition.tool)) return false;
  // A rejected entry must not lock the palette. A rejected return must retain
  // its destination until the gesture or shared transaction can release it.
  ports.setReturnTool(transition.returnTool);
  return true;
}
