import { elements, groups, modalities, signs, type Group, type Sign } from './topic-catalog';

export { groups, ids, signs, type Group, type Sign } from './topic-catalog';

// Traditional and modern rulers, as most Western books list them.
const rulers: Record<Sign, string[]> = {
  aries: ['mars'],
  taurus: ['venus'],
  gemini: ['mercury'],
  cancer: ['moon'],
  leo: ['sun'],
  virgo: ['mercury'],
  libra: ['venus'],
  scorpio: ['pluto', 'mars'],
  sagittarius: ['jupiter'],
  capricorn: ['saturn'],
  aquarius: ['uranus', 'saturn'],
  pisces: ['neptune', 'jupiter'],
};

export const elementOf = (i: number) => elements[i % 4];
export const modalityOf = (i: number) => modalities[i % 3];

const around = (group: Group, slug: string) => {
  const list: string[] = groups[group];
  const i = list.indexOf(slug);
  return [list[(i + list.length - 1) % list.length], list[(i + 1) % list.length]].map((s) => `${group}/${s}`);
};

/** The articles an article links to, in the order the page shows them. */
export function related(id: string): string[] {
  const [group, slug] = id.split('/') as [Group, string];
  const si = signs.indexOf(slug as Sign);
  const ruled = (p: string) => signs.filter((s) => rulers[s].includes(p)).map((s) => `signs/${s}`);
  const list: string[] = (() => {
    switch (group) {
      case 'signs':
        return [
          `compatibility/${slug}`,
          `elements/${elementOf(si)}`,
          `modalities/${modalityOf(si)}`,
          ...rulers[slug as Sign].map((p) => `planets/${p}`),
          `houses/${si + 1}`,
          ...around(group, slug),
        ];
      case 'compatibility':
        return [
          `signs/${slug}`,
          `elements/${elementOf(si)}`,
          'aspects/trine',
          'aspects/opposition',
          ...around(group, slug),
        ];
      case 'planets':
        return [...ruled(slug), 'basics/natal-chart', 'aspects/conjunction', ...around(group, slug)];
      case 'houses':
        return [`signs/${signs[Number(slug) - 1]}`, 'basics/rising-sign', 'basics/natal-chart', ...around(group, slug)];
      case 'aspects':
        return [...groups.aspects.filter((a) => a !== slug).map((a) => `aspects/${a}`), 'basics/natal-chart'];
      case 'elements':
        return [
          ...signs.filter((_, i) => elementOf(i) === slug).map((s) => `signs/${s}`),
          ...elements.filter((e) => e !== slug).map((e) => `elements/${e}`),
        ];
      case 'modalities':
        return [
          ...signs.filter((_, i) => modalityOf(i) === slug).map((s) => `signs/${s}`),
          ...modalities.filter((m) => m !== slug).map((m) => `modalities/${m}`),
        ];
      case 'basics':
        return [
          ...groups.basics.filter((b) => b !== slug).map((b) => `basics/${b}`),
          'planets/sun',
          'planets/moon',
          'houses/1',
          'aspects/conjunction',
        ];
      case 'chinese-zodiac':
      case 'numerology':
        return slug === 'overview'
          ? groups[group].slice(1).map((s) => `${group}/${s}`)
          : [`${group}/overview`, ...around(group, slug).filter((r) => !r.endsWith('/overview'))];
    }
  })();
  return [...new Set(list)].filter((r) => r !== id);
}
