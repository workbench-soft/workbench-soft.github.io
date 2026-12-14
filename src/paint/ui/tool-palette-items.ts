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
  Stamp,
  Type,
  WandSparkles,
  Waves,
  Sun,
  Moon,
} from 'lucide-react';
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
    name: 'Move',
    items: [{ id: 'transform', label: 'Move', title: 'Move, resize and rotate layer · V', icon: Move }],
  },
  {
    name: 'Retouch',
    items: [
      { id: 'smudge', label: 'Smudge', title: 'Smudge (Finger) · S', icon: Waves },
      { id: 'spotHealing', label: 'Spot heal', title: 'Spot healing · J', icon: Sparkles },
      { id: 'healing', label: 'Healing', title: 'Healing brush · Y · Alt/Option + click or Set source', icon: Brush },
      { id: 'clone', label: 'Clone stamp', title: 'Clone stamp · C · Alt/Option + click or Set anchor', icon: Stamp },
      { id: 'smoothing', label: 'Skin smooth', title: 'Skin smoothing · U', icon: CircleDashed },
      { id: 'dodge', label: 'Dodge', title: 'Dodge · D', icon: Sun },
      { id: 'burn', label: 'Burn', title: 'Burn · F', icon: Moon },
    ],
  },
  {
    name: 'Drawing',
    items: [
      { id: 'brush', label: 'Brush', title: 'Brush · B', icon: Brush },
      { id: 'pencil', label: 'Pencil', title: 'Pencil · P', icon: Pencil },
      { id: 'eraser', label: 'Eraser', title: 'Eraser · E', icon: Eraser },
      { id: 'fill', label: 'Fill', title: 'Fill · G', icon: PaintBucket },
      { id: 'eyedropper', label: 'Eyedropper', title: 'Eyedropper · O', icon: Pipette },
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
      { id: 'smart', label: 'Smart select', title: 'Smart selection · Q', icon: SmartSelect },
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
