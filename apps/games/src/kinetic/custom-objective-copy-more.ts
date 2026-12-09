import { objectiveCopyBase } from './custom-objective-copy.ts';

type Copy = (typeof objectiveCopyBase)['en'];

const more: Record<string, Copy> = {
  es: {
    legend: 'Objetivos adicionales',
    help: 'Hasta tres. La pieza de cada objetivo pasa a ser una pieza inicial fija. Todos los objetivos deben cumplirse a la vez.',
    add: 'Añadir objetivo',
    remove: 'Quitar objetivo {n}',
    kind: 'Tipo del objetivo {n}',
    deliver: 'Entregar una carga',
    topple: 'Derribar una pieza',
    part: 'Pieza inicial del objetivo {n}',
    choose: 'Elige una pieza',
    destX: 'Objetivo {n}: destino X',
    destY: 'Objetivo {n}: destino Y',
    also: 'También hace falta a la vez:',
    deliverLine: 'Entregar {part} en ({x}, {y})',
    toppleLine: 'Derribar {part} en ({x}, {y})',
  },
  zh: {
    legend: '附加目标',
    help: '最多三个。每个目标的零件会成为锁定的初始零件。所有目标必须在同一时刻达成。',
    add: '添加目标',
    remove: '删除目标 {n}',
    kind: '目标 {n} 类型',
    deliver: '运送货物',
    topple: '推倒零件',
    part: '目标 {n} 的初始零件',
    choose: '选择零件',
    destX: '目标 {n} 终点 X',
    destY: '目标 {n} 终点 Y',
    also: '同一时刻还需要：',
    deliverLine: '把 {part} 送到 ({x}, {y})',
    toppleLine: '推倒位于 ({x}, {y}) 的 {part}',
  },
  ja: {
    legend: '追加の目標',
    help: '3 つまで。各目標の部品は固定されたスタート部品になります。すべての目標を同時に達成する必要があります。',
    add: '目標を追加',
    remove: '目標 {n} を削除',
    kind: '目標 {n} の種類',
    deliver: '荷物を届ける',
    topple: '部品を倒す',
    part: '目標 {n} のスタート部品',
    choose: '部品を選ぶ',
    destX: '目標 {n} の行き先 X',
    destY: '目標 {n} の行き先 Y',
    also: '同時に必要なこと:',
    deliverLine: '{part} を ({x}, {y}) に届ける',
    toppleLine: '({x}, {y}) の {part} を倒す',
  },
  ko: {
    legend: '추가 목표',
    help: '최대 세 개까지. 각 목표의 부품은 고정된 시작 부품이 됩니다. 모든 목표를 동시에 달성해야 합니다.',
    add: '목표 추가',
    remove: '목표 {n} 삭제',
    kind: '목표 {n} 종류',
    deliver: '화물 배달',
    topple: '부품 넘어뜨리기',
    part: '목표 {n} 시작 부품',
    choose: '부품 선택',
    destX: '목표 {n} 도착 X',
    destY: '목표 {n} 도착 Y',
    also: '동시에 필요한 것:',
    deliverLine: '{part}을(를) ({x}, {y})에 배달',
    toppleLine: '({x}, {y})의 {part} 넘어뜨리기',
  },
  nb: {
    legend: 'Flere mål',
    help: 'Opptil tre. Delen i hvert mål blir en låst startdel. Alle mål må nås samtidig.',
    add: 'Legg til mål',
    remove: 'Fjern mål {n}',
    kind: 'Type for mål {n}',
    deliver: 'Lever en last',
    topple: 'Velt en del',
    part: 'Startdel for mål {n}',
    choose: 'Velg en del',
    destX: 'Mål {n}: destinasjon X',
    destY: 'Mål {n}: destinasjon Y',
    also: 'Må også skje samtidig:',
    deliverLine: 'Lever {part} til ({x}, {y})',
    toppleLine: 'Velt {part} ved ({x}, {y})',
  },
};

const all: Record<string, Copy> = { ...objectiveCopyBase, ...more };
export const objectiveLanguages = Object.keys(all);

export function objectiveCopy(locale = typeof navigator === 'undefined' ? 'en' : navigator.language) {
  const prefix = locale.toLowerCase().split('-')[0];
  const key = prefix === 'no' || prefix === 'nn' ? 'nb' : prefix;
  const lang = Object.hasOwn(all, key) ? key : 'en';
  const text = all[lang];
  const format = (label: keyof Copy, values: Record<string, string | number> = {}) =>
    text[label].replace(/\{(\w+)\}/g, (match, name: string) => String(values[name] ?? match));
  return { lang, format };
}
