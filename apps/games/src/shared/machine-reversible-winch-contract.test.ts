import { describe, expect, it } from 'vitest';
import { isPart, PARTS } from './machine.ts';
import { applyEdit } from './machine-commands.ts';
import { decodeBlueprintRecord } from './machine-blueprint-schema.ts';
import { instanceParameters } from './machine-instance-parameters.ts';
import { partSignature } from './machine-part-settings.ts';
import { mechanicalRunIssue } from './machine-run-validation.ts';
import { partPorts, signalInputCapacity } from './machine-ports.ts';
import { effectiveWinch } from './machine-winch-settings.ts';
import { reversibleFixture } from './machine-reversible-winch-fixture.ts';

describe('W03 reversible winch contracts', () => {
  it('preserves the configured speed, force, and minimum through validation and storage', () => {
    const design = reversibleFixture();
    const configured = { ...design.parts[0], winchSpeed: 80, winchForce: 200, winchMinimum: 100 };
    expect(instanceParameters(configured.kind).map((p) => p.key)).toEqual(['winchSpeed', 'winchForce', 'winchMinimum']);
    expect(isPart(configured)).toBe(true);
    expect(effectiveWinch(configured, PARTS.reversibleWinch.winch!)).toEqual({
      speed: 80,
      force: 200,
      minimum: 100,
      payout: 180,
    });
    expect(partSignature(configured)).not.toEqual(partSignature(design.parts[0]));
    expect(applyEdit(design, -1, { t: 'edit', part: configured })).toBe(true);
    expect(decodeBlueprintRecord({ schemaVersion: 1, design })?.design).toEqual(design);
    expect(mechanicalRunIssue(design, -1)).toBeUndefined();
    expect(mechanicalRunIssue(design, -2)).toContain('Custom winch settings');
    for (const patch of [{ winchSpeed: -1 }, { winchSpeed: Infinity }, { winchForce: 0 }, { winchMinimum: 481 }])
      expect(isPart({ ...configured, ...patch })).toBe(false);
  });

  it('has separate cable and single signal ports with independent budgets and deletion', () => {
    const design = reversibleFixture();
    expect(signalInputCapacity('reversibleWinch')).toBe(1);
    expect(partPorts('reversibleWinch').map((port) => port.id)).toContain('rope-anchor');
    expect(design.links.map((link) => link.type)).toEqual(['rope', 'wire']);
    design.parts.push({ ...design.parts[2], id: 'second' });
    expect(applyEdit(design, -1, { t: 'link', from: 'second', to: 'winch' })).toBe(false);
    const forged = structuredClone(design);
    forged.links.push({ id: 'extra', from: 'second', to: 'winch', length: 0, type: 'wire' });
    expect(mechanicalRunIssue(forged, -1)).toContain('invalid or duplicate signal');
    expect(applyEdit(design, -1, { t: 'unlink', id: 'switchwinch' })).toBe(true);
    expect(design.links.map((link) => link.type)).toEqual(['rope']);
    expect(applyEdit(design, -1, { t: 'link', from: 'winch', to: 'switch' }, () => 'again')).toBe(true);
    expect(applyEdit(design, -1, { t: 'delete', id: 'winch' })).toBe(true);
    expect(design.links).toEqual([]);
  });
});
