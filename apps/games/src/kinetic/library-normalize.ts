/** Lower-case words without accents or punctuation, so a search matches any spelling. */
export const libraryNormalize = (value: string) =>
  value
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
