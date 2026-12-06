import {
  ArrowUpRight,
  Brush,
  Circle,
  CircleDashed,
  Eraser,
  Hand,
  Lasso,
  Maximize2,
  Move,
  Pencil,
  PaintBucket,
  Pipette,
  Scan,
  Slash,
  Sparkles,
  Square,
  SquareDashed,
  Stamp,
  Type,
  WandSparkles,
} from 'lucide-react';
import { toolShortcuts } from '../../../public/paint/modules/tool-presentation.js';

export const toolGroups = [
  {
    name: 'Move',
    items: [{ id: 'transform', label: 'Move', title: 'Move, resize and rotate layer · V', icon: Move }],
  },
  {
    name: 'Drawing',
    items: [
      { id: 'brush', label: 'Brush', title: 'Brush · B', icon: Brush },
      { id: 'pencil', label: 'Pencil', title: 'Pencil · P', icon: Pencil },
      { id: 'eraser', label: 'Eraser', title: 'Eraser · E', icon: Eraser },
      { id: 'fill', label: 'Fill', title: 'Fill · G', icon: PaintBucket },
      { id: 'eyedropper', label: 'Eyedropper', title: 'Eyedropper · O', icon: Pipette },
      { id: 'clone', label: 'Clone stamp', title: 'Clone stamp (C) · Alt/Option + click or Set anchor', icon: Stamp },
      { id: 'text', label: 'Text', title: 'Text · T', icon: Type },
    ],
  },
  {
    name: 'Selection',
    items: [
      { id: 'rectSelect', label: 'Rectangle', title: 'Rectangle selection · M', icon: SquareDashed },
      { id: 'ellipseSelect', label: 'Ellipse', title: 'Ellipse selection', icon: CircleDashed },
      { id: 'lasso', label: 'Lasso', title: 'Lasso · L', icon: Lasso },
      { id: 'wand', label: 'Magic wand', title: 'Magic wand · W', icon: WandSparkles },
      { id: 'smart', label: 'Smart select', title: 'Smart selection · Q', icon: Scan },
      { id: 'inpaint', label: 'Inpaint', title: 'Inpaint brush · I', icon: Sparkles },
      { id: 'upscale', label: 'AI upscale', title: 'AI upscale image', icon: Maximize2 },
    ],
  },
  {
    name: 'Shapes',
    items: [
      { id: 'rect', label: 'Rectangle', title: 'Rectangle', icon: Square },
      { id: 'ellipse', label: 'Ellipse', title: 'Ellipse', icon: Circle },
      { id: 'line', label: 'Line', title: 'Line', icon: Slash },
      { id: 'arrow', label: 'Arrow', title: 'Arrow', icon: ArrowUpRight },
    ],
  },
  { name: 'Navigation', items: [{ id: 'hand', label: 'Hand', title: 'Hand · H', icon: Hand }] },
] as const;

export type ToolItem = (typeof toolGroups)[number]['items'][number];

export function toolShortcut(id: string) {
  return Object.entries(toolShortcuts)
    .find(([, tool]) => tool === id)?.[0]
    .toUpperCase();
}
