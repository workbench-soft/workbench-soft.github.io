import { describe, expect, it } from 'vitest';
import { quickConnectionModel } from './quick-connection-model.ts';
import { quickConnectionCopy } from './quick-connection-copy.ts';
import { groupState } from './group-test-support.ts';
import { selectOnly } from './selection-state.ts';

function state() {
  const s = groupState();
  s.tool = 'select';
  s.placement = null;
  s.firstLink = '';
  selectOnly(s, 'a');
  return s;
}

describe('Quick connection readiness', () => {
  it('shares the rail with placement and requires two parts', () => {
    const s = state();
    expect(quickConnectionModel(s, 'saved')).toEqual({ visible: true, active: false, reason: '' });
    s.placement = 'ball';
    expect(quickConnectionModel(s, 'saved').visible).toBe(false);
    s.placement = null;
    s.design.parts.length = 1;
    expect(quickConnectionModel(s, 'saved').visible).toBe(false);
  });

  it.each([-165, -166])('omits the rail in connector-free mission %s', (level) => {
    const s = state();
    s.level = level;
    s.design.links = [];
    expect(quickConnectionModel(s, 'saved')).toEqual({ visible: false, active: false, reason: '' });
    s.level = -1;
    expect(quickConnectionModel(s, 'saved').visible).toBe(true);
  });

  it('omits exhausted connector allowances and restores the action when one is freed', () => {
    const s = state();
    s.level = -60;
    s.design.links = [
      { id: 'first', from: 'a', to: 'b', length: 0, type: 'wire' },
      { id: 'second', from: 'a', to: 'c', length: 0, type: 'wire' },
    ];
    expect(quickConnectionModel(s, 'saved')).toEqual({ visible: false, active: false, reason: '' });
    s.tool = 'link';
    expect(quickConnectionModel(s, 'saved')).toEqual({ visible: true, active: true, reason: '' });
    s.tool = 'select';
    s.design.links.pop();
    expect(quickConnectionModel(s, 'saved').visible).toBe(true);
  });

  it('uses the current save, role and simulation guards before entering the tool', () => {
    const s = state();
    expect(quickConnectionModel(s, 'saving').reason).toContain('pending edit');
    s.phase = 'paused';
    expect(quickConnectionModel(s, 'saved').reason).toContain('Reset');
    s.phase = 'edit';
    s.member!.role = 'viewer';
    expect(quickConnectionModel(s, 'saved').reason).toContain('View-only');
    s.member!.role = 'editor';
    s.connected = false;
    expect(quickConnectionModel(s, 'saved').reason).toContain('Reconnect');
  });

  it('always allows an active tool to be cancelled even after a peer removes parts or editing stops', () => {
    const s = state();
    s.tool = 'link';
    s.connected = false;
    s.design.parts.length = 0;
    expect(quickConnectionModel(s, 'waiting')).toEqual({ visible: true, active: true, reason: '' });
  });

  it.each(['en', 'ru', 'de', 'fr', 'es', 'zh', 'ja', 'ko', 'nb'])('labels the rail in %s', (locale) => {
    const copy = quickConnectionCopy(locale);
    expect(copy.lang).toBe(locale);
    expect(copy.connectLabel).not.toBe(copy.cancel);
    expect(copy.connectLabel).toBeTruthy();
    expect(copy.cancelLabel).toBeTruthy();
  });
});
