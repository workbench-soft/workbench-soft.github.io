import { toolNames } from '../../../public/paint/modules/tool-presentation.js';

// The local Canvas engine is not connected to shared raster/layer commits yet.
// A shared document must never fall through to local-only mutation commands.
export function sharedToolAccess(tool: string, role: 'owner' | 'editor' | 'viewer') {
  if (tool === 'hand' || tool === 'eyedropper') return { allowed: true, reason: null };
  const name = toolNames[tool as keyof typeof toolNames] ?? (tool === 'upscale' ? 'AI upscale' : 'This tool');
  return {
    allowed: false,
    reason:
      role === 'viewer'
        ? 'View-only shared project.'
        : name + ' is not yet connected to shared editing. Open a local project to edit.',
  };
}
