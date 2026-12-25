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
  createLucideIcon,
  Slash,
  Sparkles,
  Square,
  SquareDashed,
  Type,
  WandSparkles,
} from 'lucide-react';
import { retouchGroup } from './retouch-palette-items';
import { toolShortcuts } from '../../../public/paint/modules/tool-presentation.js';

const SmartSelect = createLucideIcon('SmartSelect', [
  [
    'path',
    {
      d: 'M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3',
      key: 'frame',
    },
  ],
  ['path', { d: 'm12 7 1.5 3.5L17 12l-3.5 1.5L12 17l-1.5-3.5L7 12l3.5-1.5L12 7Z', key: 'sparkle' }],
]);

export const toolGroups = [
  {
    name: 'move',
    items: [{ id: 'transform', icon: Move }],
  },
  {
    name: 'drawing',
    items: [
      { id: 'brush', icon: Brush },
      { id: 'pencil', icon: Pencil },
      { id: 'eraser', icon: Eraser },
      { id: 'fill', icon: PaintBucket },
      { id: 'eyedropper', icon: Pipette },
      { id: 'text', icon: Type },
    ],
  },
  retouchGroup,
  {
    name: 'selection',
    items: [
      { id: 'rectSelect', icon: SquareDashed },
      { id: 'ellipseSelect', icon: CircleDashed },
      { id: 'lasso', icon: Lasso },
      { id: 'wand', icon: WandSparkles },
      { id: 'smart', icon: SmartSelect },
      { id: 'inpaint', icon: Sparkles },
      { id: 'upscale', icon: Maximize2 },
    ],
  },
  {
    name: 'shapes',
    items: [
      { id: 'rect', icon: Square },
      { id: 'ellipse', icon: Circle },
      { id: 'line', icon: Slash },
      { id: 'arrow', icon: ArrowUpRight },
    ],
  },
  { name: 'navigation', items: [{ id: 'hand', icon: Hand }] },
] as const;

export type ToolItem = (typeof toolGroups)[number]['items'][number];

export function toolShortcut(id: string) {
  return Object.entries(toolShortcuts)
    .find(([, tool]) => tool === id)?.[0]
    .toUpperCase();
}
