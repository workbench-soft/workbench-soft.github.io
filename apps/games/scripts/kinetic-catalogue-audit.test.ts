import { describe, expect, it } from 'vitest';
import { PARTS } from '../src/shared/machine-catalog.ts';
import { auditCatalogue } from './kinetic-catalogue-audit.ts';

describe('Kinetic M03 source catalogue audit', () => {
  it('assigns every published kind to exactly one category and behavior family', () => {
    const report = auditCatalogue();
    expect(report.duplicateKinds).toEqual([]);
    expect(report.duplicateFamilies).toEqual([]);
    expect(report.duplicateCategories).toEqual([]);
    expect(report.unknownKinds).toEqual([]);
    expect(report.unassignedKinds).toEqual([]);
    expect(report.categories.flatMap(({ kinds }) => kinds).toSorted()).toEqual(Object.keys(PARTS).toSorted());
  });

  it('meets the variant, family and independent category minimums', () => {
    const report = auditCatalogue();
    expect(report.variantShortfall).toBe(0);
    expect(report.familyShortfall).toBe(0);
    expect(report.matrixShortfall).toBe(0);
  });

  it('counts presets once as behavior, and keeps category shortfalls independent', () => {
    const report = auditCatalogue();
    const electrical = report.categories.find(({ id }) => id === 'electrical');
    expect(electrical?.families).toContainEqual([
      'delay-timer',
      ['timer', 'timerFast', 'timerSecond', 'timerLong', 'adjustableTimer'],
    ]);
    expect(report.matrixTarget).toBe(237);
    expect(report.matrixShortfall).toBe(
      report.categories.reduce((total, { target, kinds }) => total + Math.max(0, target - kinds.length), 0),
    );
    expect(report.variantShortfall).toBe(Math.max(0, 200 - Object.keys(PARTS).length));
    expect(report.mappedFamilies).toBe(report.categories.flatMap(({ families }) => families).length);
  });
});
