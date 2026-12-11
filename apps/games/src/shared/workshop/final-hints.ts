import { LANGS, type Lang } from '../langs.ts';
import type { Part } from '../machine.ts';
import { partName } from '../../kinetic/part-name.ts';

/** A player connection of a chapter 13 reference: from, to and its kind. */
export type Joint = readonly [from: string, to: string, type: 'wire' | 'belt' | 'rope'];

type Steps = { place: string; wire: string; belt: string; rope: string; run: string };
// The construction hint names each part with its library name in the screen language.
const TEMPLATES: Record<Lang, Steps> = {
  en: {
    place: '{a}: X {x}, Y {y}.',
    wire: 'Wire {a} to {b}.',
    belt: 'Belt {a} to {b}.',
    rope: 'Tie {a} to {b}.',
    run: 'Run the machine.',
  },
  ru: {
    place: '{a}: X {x}, Y {y}.',
    wire: 'Проведите провод: {a} → {b}.',
    belt: 'Наденьте ремень: {a} → {b}.',
    rope: 'Привяжите верёвку: {a} → {b}.',
    run: 'Запустите машину.',
  },
  de: {
    place: '{a}: X {x}, Y {y}.',
    wire: 'Verkable {a} mit {b}.',
    belt: 'Verbinde {a} per Riemen mit {b}.',
    rope: 'Binde {a} an {b}.',
    run: 'Starte die Maschine.',
  },
  fr: {
    place: '{a} : X {x}, Y {y}.',
    wire: 'Câblez {a} à {b}.',
    belt: 'Reliez {a} à {b} par courroie.',
    rope: 'Attachez {a} à {b}.',
    run: 'Lancez la machine.',
  },
  es: {
    place: '{a}: X {x}, Y {y}.',
    wire: 'Conecta {a} a {b}.',
    belt: 'Une {a} a {b} con correa.',
    rope: 'Ata {a} a {b}.',
    run: 'Pon en marcha la máquina.',
  },
  zh: {
    place: '{a}：X {x}，Y {y}。',
    wire: '用导线连接{a}和{b}。',
    belt: '用皮带连接{a}和{b}。',
    rope: '用绳子连接{a}和{b}。',
    run: '启动机器。',
  },
  ja: {
    place: '{a}：X {x}、Y {y}。',
    wire: '{a}を{b}に配線します。',
    belt: '{a}と{b}をベルトでつなぎます。',
    rope: '{a}と{b}をロープで結びます。',
    run: 'マシンを動かします。',
  },
  ko: {
    place: '{a}: X {x}, Y {y}.',
    wire: '{a}을(를) {b}에 연결하세요.',
    belt: '{a}와(과) {b}을(를) 벨트로 연결하세요.',
    rope: '{a}와(과) {b}을(를) 밧줄로 묶으세요.',
    run: '기계를 실행하세요.',
  },
  nb: {
    place: '{a}: X {x}, Y {y}.',
    wire: 'Koble {a} til {b}.',
    belt: 'Koble {a} til {b} med reim.',
    rope: 'Knyt {a} til {b}.',
    run: 'Start maskinen.',
  },
};

const fill = (template: string, values: Record<string, string>) =>
  template.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? '');

/** The last hint of a chapter 13 mission in LANGS order: each player part, each connection, then the run. */
export function workshopFinal(parts: readonly Part[], solution: readonly Part[], joints: readonly Joint[]) {
  return LANGS.map((lang) => {
    const steps = TEMPLATES[lang];
    const kindOf = (id: string) => [...parts, ...solution].find((part) => part.id === id)!.kind;
    const name = (id: string) => partName(kindOf(id), lang);
    const placed = solution.map((part) =>
      fill(steps.place, { a: partName(part.kind, lang), x: String(Math.round(part.x)), y: String(Math.round(part.y)) }),
    );
    const linked = joints.map(([a, b, type]) => fill(steps[type], { a: name(a), b: name(b) }));
    return [...placed, ...linked, steps.run].join(lang === 'zh' || lang === 'ja' ? '' : ' ');
  });
}
