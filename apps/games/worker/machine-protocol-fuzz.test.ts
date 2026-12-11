import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { parsePeerMessage, BULK_EDIT_MESSAGE_LIMIT } from './machine-peer-message.ts';
import { parseEditEnvelope } from '../src/shared/machine-edit-envelope.ts';
import { parseRunCommand } from '../src/shared/machine-run-control-envelope.ts';
import { RUN_COMMAND } from '../src/shared/machine-run-control-command.ts';
import { parseTransportCommand, TRANSPORT_COMMAND } from '../src/shared/machine-transport-command.ts';
import { parseInspectionCommand } from '../src/shared/machine-inspection-protocol.ts';
import { decodeSavedRun } from '../src/shared/machine-run-checkpoint.ts';
import { decodeBlueprintRecord, isBlueprint, migrateBlueprint } from '../src/shared/machine-blueprint-schema.ts';
import { isRoomRecord } from '../src/shared/machine-room-record.ts';

// PR runs keep a stratified smoke; the nightly fuzz workflow raises the count.
const numRuns =
  Number((globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env.KINETIC_FUZZ_RUNS) ||
  300;
const TYPES = [
  ...'align distribute history-undo inspect-subscribe replay-request level pause play reset rotate speed step'.split(
    ' ',
  ),
  ...'cursor frame-ack add move remove link unlink translate-parts arrange-parts edit __proto__ constructor'.split(' '),
  RUN_COMMAND,
  TRANSPORT_COMMAND,
];
const KEYS = ['t', 'id', 'ids', 'rev', 'expectedRev', 'requestId', 'edit', 'parts', 'x', 'y', 'kind', 'op', 'action'];
const value = fc.oneof(
  fc.anything({ maxDepth: 4 }),
  fc.double(),
  fc.constantFrom(Number.NaN, Infinity, -0, 1e308, '', 'x'.repeat(5000)),
);
const message = fc.record(
  { t: fc.constantFrom(...TYPES), ...Object.fromEntries(KEYS.slice(1).map((key) => [key, value])) },
  { requiredKeys: ['t'] },
);
const nested = (depth: number) => '{"t":"edit","edit":'.repeat(depth) + '{}' + '}'.repeat(depth);

function result(parsed: unknown) {
  expect(parsed === undefined || (typeof parsed === 'object' && parsed !== null)).toBe(true);
}

describe('Protocol parser fuzz', () => {
  it('parsePeerMessage never throws on arbitrary text', () => {
    expect.hasAssertions();
    fc.assert(
      fc.property(
        fc.oneof(
          fc.string({ maxLength: 512 }),
          fc.json(),
          message.map((m) => JSON.stringify(m)),
        ),
        (raw) => {
          const parsed = parsePeerMessage(raw);
          result(parsed);
          expect(parsed === undefined || typeof (parsed as { t?: unknown }).t === 'string').toBe(true);
        },
      ),
      { numRuns },
    );
  });

  it('typed parsers return a value or nothing for any input', () => {
    const parsers = [parseEditEnvelope, parseRunCommand, parseTransportCommand, parseInspectionCommand, decodeSavedRun];
    expect.hasAssertions();
    fc.assert(
      fc.property(fc.oneof(value, message), (input) => {
        for (const parse of parsers) result(parse(input));
      }),
      { numRuns },
    );
  });

  it('blueprint and room record validators never throw', () => {
    expect.hasAssertions();
    fc.assert(
      fc.property(value, (input) => {
        expect(typeof isBlueprint(input)).toBe('boolean');
        expect(typeof isRoomRecord(input)).toBe('boolean');
        result(decodeBlueprintRecord(input));
        result(migrateBlueprint(input));
      }),
      { numRuns },
    );
  });

  it('survives deep nesting and refuses frames over the byte limit', () => {
    for (const depth of [64, 512, 4000]) expect(() => parsePeerMessage(nested(depth))).not.toThrow();
    expect(parsePeerMessage('[' + '1,'.repeat(BULK_EDIT_MESSAGE_LIMIT) + '1]')).toBeUndefined();
    expect(parsePeerMessage('{"t":"edit","x":"' + 'a'.repeat(BULK_EDIT_MESSAGE_LIMIT) + '"}')).toBeUndefined();
  });
});
