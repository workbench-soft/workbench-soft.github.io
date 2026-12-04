import type { Kind, Part } from './machine.ts';
import type { EventPattern } from './machine-goal-evidence.ts';
import { mission, part, type Authored, type ReferenceWire } from './machine-puzzle-builder.ts';
import type { Goal } from './machine-level-types.ts';
import { V2_FRAGMENTS, type V2FragmentId } from './machine-v2-fragments.ts';
import type { V2Channel, V2Edge, V2Node } from './machine-v2-types.ts';
import { v2Hint } from './machine-v2-hints.ts';
import { v2GraphEdge } from './machine-v2-graph.ts';
import { v2EvidenceRoles } from './machine-v2-roles.ts';

export type Endpoint = { part: Part; ref: string; route: string[] };
export class V2Build {
  puzzle: Authored;
  nodes: V2Node[] = [];
  edges: V2Edge[] = [];
  fragments = new Set<V2FragmentId>();
  roles: { id: string; kind: Kind; zone: { x: number; y: number; radius: number } }[] = [];
  readonly jitter: number;
  constructor(title: string, description: string, jitter: number) {
    this.jitter = jitter;
    this.puzzle = mission(title, description, '', [], [], {}, []);
    Object.assign(this.puzzle.level, { wires: 0, transmissions: 0, ropes: 0, springs: 0, welds: 0 });
    this.puzzle.solutionWires = [];
  }
  add(
    fragment: V2FragmentId,
    key: string,
    x: number,
    y: number,
    fixed = false,
    settings: Partial<Part> = {},
  ): Endpoint {
    const definition = V2_FRAGMENTS[fragment];
    if (!('kind' in definition)) throw Error('Fragment has no part');
    return this.body(definition.kind, fragment, key, x, y, fixed, settings);
  }
  body(
    kind: Kind,
    fragment: V2FragmentId,
    key: string,
    x: number,
    y: number,
    fixed = true,
    settings: Partial<Part> = {},
  ): Endpoint {
    const body = { ...part((fixed ? 'challenge-' : 'solution-') + key, kind, x, y), ...settings };
    const ref = fixed ? body.id : 'role-' + key;
    this.fragments.add(fragment);
    const { delayTicks, switchOn } = body;
    const config = {
      ...(delayTicks === undefined ? {} : { delayTicks }),
      ...(switchOn === undefined ? {} : { switchOn }),
    };
    this.nodes.push({ id: ref, fragment, kind, ...(Object.keys(config).length ? { settings: config } : {}) });
    if (fixed) this.puzzle.level.parts.push(body);
    else {
      this.puzzle.solution.push(body);
      const inventory = this.puzzle.level.inventory!;
      inventory[kind] = (inventory[kind] ?? 0) + 1;
      this.puzzle.level.budget++;
      this.roles.push({ id: ref, kind, zone: { x, y, radius: 32 } });
    }
    return { part: body, ref, route: [ref] };
  }
  connect(
    from: Endpoint,
    to: Endpoint,
    channel: V2Channel = 'signal',
    targetPort?: 'set' | 'reset',
    fragment?: V2FragmentId,
  ) {
    this.edges.push(v2GraphEdge(from.ref, to.ref, channel, targetPort, fragment));
    if (fragment) this.fragments.add(fragment);
    if (channel === 'contact' || channel === 'field') return;
    const wire: ReferenceWire = targetPort ? [from.part.id, to.part.id, targetPort] : [from.part.id, to.part.id];
    this.puzzle.solutionWires!.push(wire);
    if (channel === 'signal') this.puzzle.level.wires!++;
    else this.puzzle.level.transmissions!++;
    to.route = [...new Set([...to.route.slice(0, -1), ...from.route, to.ref])];
  }
  event(from: Endpoint, to: Endpoint, options: Partial<EventPattern> = {}): EventPattern {
    return {
      type: 'signal-high',
      sourceId: from.ref,
      targetId: to.ref,
      sourcePort: 'signal-out',
      targetPort: 'signal-in',
      ...options,
    };
  }
  goal(endpoint: Endpoint, goal: Omit<Goal, 'id' | 'x' | 'y'>) {
    this.puzzle.level.goals.push({ id: endpoint.part.id, x: endpoint.part.x, y: endpoint.part.y, ...goal });
  }
  finish() {
    if (this.roles.length) this.puzzle.level.evidenceRoles = v2EvidenceRoles(this.roles);
    this.puzzle.level.hint = v2Hint(this.puzzle);
    return this.puzzle;
  }
}
