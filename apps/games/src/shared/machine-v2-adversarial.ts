import { PARTS, type Blueprint } from './machine.ts';
import { applyEdit } from './machine-commands.ts';
import { hasSignalOutput } from './machine-ports.ts';

export const V2_CASE_LIMIT = 64;
export type V2Case = { name: string; design: Blueprint; expectedWin: boolean };

export function v2AdversarialCases(id: number, reference: Blueprint): V2Case[] {
  const cases: V2Case[] = [
    {
      name: 'empty',
      design: { parts: reference.parts.filter((p) => p.id.startsWith('challenge-')), links: [] },
      expectedWin: false,
    },
  ];
  const add = (candidate: V2Case) => {
    if (cases.length >= V2_CASE_LIMIT) throw Error('V2 validation case budget exceeded');
    cases.push(candidate);
  };
  for (const part of reference.parts.filter((p) => !p.id.startsWith('challenge-'))) {
    add({
      name: 'missing-part:' + part.id,
      expectedWin: false,
      design: {
        parts: reference.parts.filter((p) => p.id !== part.id),
        links: reference.links.filter((link) => link.from !== part.id && link.to !== part.id),
      },
    });
  }
  for (const link of reference.links) {
    add({
      name: 'missing-link:' + link.from + ':' + link.to,
      expectedWin: false,
      design: { parts: reference.parts, links: reference.links.filter((other) => other.id !== link.id) },
    });
  }
  const sources = reference.parts.filter((p) => p.id.startsWith('challenge-') && hasSignalOutput(p.kind));
  const motors = reference.parts.filter((p) => PARTS[p.kind].signal === 'actuator');
  let attempts = 0;
  for (const source of sources) {
    for (const motor of motors) {
      if (++attempts > V2_CASE_LIMIT) throw Error('V2 bypass search budget exceeded');
      if (reference.links.some((link) => link.from === source.id && link.to === motor.id)) continue;
      const design = structuredClone(reference);
      design.links = design.links.filter((link) => !(link.type === 'wire' && link.to === motor.id));
      if (applyEdit(design, id, { t: 'link', from: source.id, to: motor.id }, () => 'v2-shortcut'))
        add({ name: 'signal-shortcut:' + source.id + ':' + motor.id, design, expectedWin: false });
    }
  }
  return cases;
}
