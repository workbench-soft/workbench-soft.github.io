type GuideProject = { id: string; name: string; shots: number[] };
type Guide = { slug: string; id: string; screenshots?: Omit<GuideProject, 'id'> };

const guides: readonly Guide[] = [
  { slug: 'kinetic-spatial-workshop', id: 'kinetic' },
  { slug: 'guitarup-tuner', id: 'guitar-upscale', screenshots: { name: 'GuitarUp', shots: [0, 1] } },
  { slug: 'lumiere', id: 'lumiere-player', screenshots: { name: 'Lumiere Player', shots: [0, 1, 2, 3] } },
  { slug: 'farnear', id: 'farnear', screenshots: { name: 'Farnear', shots: [1, 2] } },
  { slug: 'songfactory', id: 'songfactory', screenshots: { name: 'Songfactory', shots: [0, 1] } },
  { slug: 'workspace', id: 'archon', screenshots: { name: 'Archon', shots: [0, 1] } },
  { slug: 'medpoisk', id: 'medpoisk' },
  { slug: 'paint', id: 'paint' },
];

export const guideProject: Record<string, GuideProject> = Object.fromEntries(
  guides.flatMap(({ slug, id, screenshots }) => (screenshots ? [[slug, { id, ...screenshots }] as const] : [])),
);

export const guideSlugs = guides.map(({ slug }) => slug);

export function guideSlugFor(id: string): string | undefined {
  return guides.find((guide) => guide.id === id)?.slug;
}
