import type { Level } from '../shared/machine-level-types.ts';
import { PARTS, type Kind } from '../shared/machine.ts';
import { V2_PATTERNS } from '../shared/machine-v2-patterns.ts';
import { v2Seed } from '../shared/machine-v2-id.ts';
import { difficultyText, missionTemplate, templateEnglish } from './mission-text.ts';
import type { LevelText } from './mission-level-text.ts';
import { partName } from './part-name.ts';

// Generated V2 briefs are the pattern objective plus these fixed sentences.
const SENTENCES = ['fan', 'magnet', 'hamster', 'conveyor', 'barrier'];
const TICK = /^Required output starts at tick (\d+)\.$/;
const NEEDED = ' Every listed input and transmission is needed. Placement guide: ';

function sentence(english: string): string {
  const tick = TICK.exec(english);
  if (tick) return missionTemplate('v2.sentence.tick', { n: tick[1]! });
  const key = SENTENCES.find((name) => templateEnglish('v2.sentence.' + name) === english);
  return key ? missionTemplate('v2.sentence.' + key) : english;
}

function description(text: string, objective: string, local: string): string {
  if (!text.startsWith(objective)) return text;
  const rest = text.slice(objective.length).trim();
  return [local, ...(rest ? rest.split(/(?<=\.) (?=[A-Z])/).map(sentence) : [])].join(' ');
}

const KINDS = new Map(Object.entries(PARTS).map(([kind, spec]) => [spec.name, kind as Kind]));
/** The generator writes English part names; show the catalogue name in the shown language. */
const localPart = (name: string) => (KINDS.has(name) ? partName(KINDS.get(name)!) : name);

const PLACE = /^(.+) near \((-?\d+), (-?\d+)\)(?:, delay (\d+) ticks)?$/;
const AT = /^(.+) at \((-?\d+), (-?\d+)\)$/;
function placement(text: string): string {
  const m = PLACE.exec(text);
  if (!m) return text;
  const vars = { part: localPart(m[1]!), x: m[2]!, y: m[3]! };
  return m[4] ? missionTemplate('v2.hint.delay', { ...vars, n: m[4] }) : missionTemplate('v2.hint.near', vars);
}
function endpoint(text: string): string {
  const m = AT.exec(text);
  return m ? missionTemplate('v2.hint.at', { part: localPart(m[1]!), x: m[2]!, y: m[3]! }) : text;
}
function link(text: string): string {
  const [from = '', to = ''] = text.split(' → ');
  const port = / (SET|RESET|[A-Z])$/.exec(to);
  const target = port ? to.slice(0, -port[0].length) : to;
  return endpoint(from) + ' → ' + endpoint(target) + (port ? port[0] : '');
}

function hint(text: string, english: string, local: string): string {
  const at = text.indexOf(NEEDED);
  const split = text.lastIndexOf('. Connections: ');
  if (!text.startsWith(english) || at !== english.length || split < at) return text;
  const parts = text
    .slice(at + NEEDED.length, split)
    .split('; ')
    .map(placement)
    .join('; ');
  const wiring = text
    .slice(split + 15, -1)
    .split('; ')
    .map(link)
    .join('; ');
  return [
    local,
    missionTemplate('v2.hint.needed'),
    missionTemplate('v2.hint.guide', { parts }),
    missionTemplate('v2.hint.connections', { wiring }),
  ].join(' ');
}

/** A generated V2 mission in the shown language; part names follow the part catalogue. */
export function v2LevelText(index: number, level: Level): LevelText {
  const seed = v2Seed(index);
  const pattern = V2_PATTERNS[(seed - 1) % V2_PATTERNS.length]!;
  const objective = missionTemplate('v2.' + pattern.id + '.objective');
  const brief = description(level.description, pattern.objective, objective);
  return {
    title: missionTemplate('template.v2.title', { seed, title: missionTemplate('v2.' + pattern.id + '.title') }),
    description: brief,
    hint: level.hint && hint(level.hint, level.description, brief),
    difficulty: level.difficulty && difficultyText(level.difficulty),
  };
}
