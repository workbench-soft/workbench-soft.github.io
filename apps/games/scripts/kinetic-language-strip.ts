import { KINETIC_LANGS } from '../src/kinetic/i18n/lang.ts';

type Node = { type: string; start: number; end: number; [key: string]: unknown };
type Cut = { start: number; end: number };

const isNode = (value: unknown): value is Node =>
  !!value && typeof value === 'object' && typeof (value as Node).type === 'string';

function visit(node: Node, see: (node: Node) => void) {
  see(node);
  for (const value of Object.values(node))
    for (const child of Array.isArray(value) ? value : [value]) if (isNode(child)) visit(child, see);
}

function applyCuts(code: string, cuts: Cut[]): string {
  let out = code;
  for (const { start, end } of cuts.toSorted((a, b) => b.start - a.start)) out = out.slice(0, start) + out.slice(end);
  return out;
}

/** Cuts the translations out of each `defineCopy(name, en, rest)` and returns the names it found. */
export function stripCatalogues(code: string, program: unknown, keep: ReadonlySet<string>) {
  const names: string[] = [];
  const cuts: Cut[] = [];
  visit(program as Node, (node) => {
    if (node.type !== 'CallExpression' || (node.callee as Node).name !== 'defineCopy') return;
    const [name, en, rest] = node.arguments as Node[];
    const value = name?.value;
    if (typeof value !== 'string' || !en || !rest) throw new Error('defineCopy needs a literal name and 3 arguments');
    if (keep.has(value)) return;
    names.push(value);
    cuts.push({ start: en.end, end: rest.end });
  });
  return { code: applyCuts(code, cuts), names };
}

const keyOf = (property: Node) => {
  const key = property.key as (Node & { name?: string; value?: string }) | undefined;
  return key?.name ?? key?.value;
};

/** Keeps only `en` in each object that has all 9 languages as keys. */
export function stripLanguageRecords(code: string, program: unknown): string {
  const cuts: Cut[] = [];
  visit(program as Node, (node) => {
    if (node.type !== 'ObjectExpression') return;
    const properties = node.properties as Node[];
    const keys = new Set(properties.map(keyOf));
    if (!KINETIC_LANGS.every((lang) => keys.has(lang))) return;
    const english = properties.find((property) => keyOf(property) === 'en')!;
    cuts.push({ start: node.start + 1, end: english.start }, { start: english.end, end: node.end - 1 });
  });
  return applyCuts(code, cuts);
}
