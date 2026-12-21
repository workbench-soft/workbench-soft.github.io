export const fields = [
  'title',
  'overview',
  'components',
  'patterns',
  'tokens',
  'intro',
  'empty',
  'revision',
  'variants',
  'references',
  'api',
  'examples',
  'value',
  'type',
  'layer',
  'alias',
  'planned',
  'implemented',
  'verified',
  'lifecycle',
  'states',
] as const;

type LabelTuple<T extends readonly string[]> = { readonly [Index in keyof T]: string };
export type Labels = LabelTuple<typeof fields>;
