import { toolNames } from '../engine/tool-presentation.js';

export const sharedRasterTools = new Set([
  'brush', 'pencil', 'eraser', 'rect', 'ellipse', 'line', 'arrow', 'fill',
  'smudge', 'spotHealing', 'healing', 'smoothing', 'dodge', 'burn',
]);

// Only an attached Canvas/Yjs binding may enable raster tools. Structural edits
// remain gated until their own shared operation and conflict contracts exist.
export function sharedToolAccess(tool: string, role: 'owner' | 'editor' | 'viewer', rasterConnected = false) {
  if (tool === 'hand' || tool === 'eyedropper') return { allowed: true, reason: null };
  if (rasterConnected && (role === 'owner' || role === 'editor') && sharedRasterTools.has(tool))
    return { allowed: true, reason: null };
  const name = toolNames[tool as keyof typeof toolNames] ?? (tool === 'upscale' ? 'AI upscale' : 'This tool');
  return {
    allowed: false,
    reason:
      role === 'viewer'
        ? 'View-only shared project.'
        : name + ' is not yet connected to shared editing. Open a local project to edit.',
  };
}
