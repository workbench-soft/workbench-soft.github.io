import { describe, expect, it } from 'vitest';
import { ROOM_FAILURES_BEFORE_LOCAL, shouldOpenLocalWorkshop } from './room-offline-fallback.ts';
import { offlineWorkshopCopy, offlineWorkshopLanguages } from './offline-workshop-copy.ts';
import { emptyBoardCopy, emptyBoardLanguages } from './empty-board-copy.ts';
import { emptyBoardHintVisible } from './empty-board-hint.ts';

const LANGUAGES = ['en', 'ru', 'de', 'fr', 'es', 'zh', 'ja', 'ko', 'nb'];
const base = { synced: false, owned: false, failures: 0, offline: false };

describe('offline workshop fallback', () => {
  it('opens a local workshop after repeated failures of a room that never synchronized', () => {
    expect(shouldOpenLocalWorkshop({ ...base, failures: ROOM_FAILURES_BEFORE_LOCAL - 1 })).toBe(false);
    expect(shouldOpenLocalWorkshop({ ...base, failures: ROOM_FAILURES_BEFORE_LOCAL })).toBe(true);
    expect(shouldOpenLocalWorkshop({ ...base, offline: true })).toBe(true);
  });
  it('keeps a synchronized, private or invited room retrying', () => {
    expect(shouldOpenLocalWorkshop({ ...base, synced: true, failures: 9, offline: true })).toBe(false);
    expect(shouldOpenLocalWorkshop({ ...base, owned: true, failures: 9, offline: true })).toBe(false);
  });
  it('explains the fallback in nine languages', () => {
    expect(offlineWorkshopLanguages).toEqual(LANGUAGES);
    for (const locale of LANGUAGES) {
      const copy = offlineWorkshopCopy(locale);
      expect(copy.lang).toBe(locale);
      for (const text of [copy.name, copy.opening, copy.opened, copy.failed, copy.busy])
        expect(text.length).toBeGreaterThan(0);
      expect(copy.busy).toMatch(/00:00/);
      expect(copy.name.length).toBeLessThanOrEqual(80);
    }
    expect(offlineWorkshopCopy('no-NO').lang).toBe('nb');
    expect(offlineWorkshopCopy('pt-BR').lang).toBe('en');
  });
});

describe('empty workbench hint', () => {
  const board = { connected: true, running: false, phase: 'edit' as const, parts: 0, starter: false };
  it('shows only over an editable empty workbench', () => {
    expect(emptyBoardHintVisible(board)).toBe(true);
    expect(emptyBoardHintVisible({ ...board, parts: 1 })).toBe(false);
    expect(emptyBoardHintVisible({ ...board, running: true })).toBe(false);
    expect(emptyBoardHintVisible({ ...board, connected: false })).toBe(false);
    expect(emptyBoardHintVisible({ ...board, starter: true })).toBe(false);
  });
  it('points at Parts in nine languages', () => {
    expect(emptyBoardLanguages).toEqual(LANGUAGES);
    for (const locale of LANGUAGES) {
      const copy = emptyBoardCopy(locale);
      expect(copy.lang).toBe(locale);
      expect(copy.open).toContain('Parts');
      expect(copy.tip).toContain('Parts');
    }
  });
});
