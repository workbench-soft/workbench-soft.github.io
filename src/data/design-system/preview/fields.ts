export const fields = [
  'heading',
  'variant',
  'theme',
  'light',
  'dark',
  'rtl',
  'demo',
  'optionA',
  'optionB',
  'save',
  'saved',
  'favorite',
  'open',
  'cancel',
  'confirm',
  'confirmText',
  'field',
  'search',
  'choose',
  'empty',
  'required',
  'loading',
  'enabled',
  'retry',
  'info',
  'warning',
  'danger',
  'moreActions',
] as const;

type LabelsFor<T extends readonly string[]> = { readonly [Key in keyof T]: string };
export type PreviewTranslation = LabelsFor<typeof fields>;
export type PreviewLabels = Record<(typeof fields)[number], string>;
