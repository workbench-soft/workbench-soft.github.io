import { catalog, entryHref } from '../catalog';

export const previewIds = [
  'alert',
  'button',
  'card',
  'checkbox',
  'date-picker',
  'dialog',
  'empty-state',
  'icon-button',
  'list-row',
  'menu',
  'panel',
  'popover',
  'progress',
  'radio-group',
  'segmented-control',
  'select',
  'sheet',
  'switch',
  'tabs',
  'text-field',
  'toast',
  'toolbar',
  'tooltip',
] as const;

export type PreviewId = (typeof previewIds)[number];

export const previews = Object.fromEntries(
  previewIds.map((id) => {
    const entry = catalog.components.find((component) => component.id === id);
    const variants = entry?.variants
      .filter(({ platforms }) => platforms.some(({ platform, status }) => platform === 'web' && status !== 'planned'))
      .map(({ id: variant }) => variant);
    if (!entry || !variants?.length || !entry.react.length)
      throw new Error(`Missing published preview contract for ${id}`);
    return [id, { id, name: entry.name, variants, href: `${entryHref('en', id)}#preview` }];
  }),
) as Record<PreviewId, { id: PreviewId; name: string; variants: string[]; href: string }>;

export function previewFor(id: string) {
  return Object.hasOwn(previews, id) ? previews[id as PreviewId] : undefined;
}

export const previewIndex = {
  sourceRevision: catalog.sourceRevision,
  package: catalog.reactPackage,
  previews: Object.values(previews),
};
