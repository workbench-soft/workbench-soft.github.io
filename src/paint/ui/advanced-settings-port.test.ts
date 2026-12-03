import { describe, expect, it, vi } from 'vitest';
import { advancedSettingIds, bindAdvancedSettings } from '../../../public/paint/modules/advanced-settings-port.js';

describe('Paint advanced settings bridge', () => {
  it('preserves native change effects and notifies only changed values', () => {
    class Field extends EventTarget {
      tagName = 'SELECT';
      type = 'select-one';
      value = 'fast';
      checked = false;
      disabled = false;
      max = '';
      hasAttribute() {
        return false;
      }
      onchange: (() => void) | null = null;
    }
    const fields = new Map(advancedSettingIds.map((id) => [id, new Field()]));
    const target = Object.assign(new EventTarget(), {
      getElementById: (id: string) => fields.get(id)!,
    });
    const smart = fields.get('smartMethod')!;
    const effect = vi.fn();
    smart.value = 'incorrect DOM default';
    const recovery = fields.get('moveAutoSelect')!;
    recovery.type = 'checkbox';
    recovery.tagName = 'INPUT';
    recovery.checked = true;
    const setRecovery = vi.fn();
    const port = bindAdvancedSettings(target, { moveAutoSelect: setRecovery, smartMethod: effect });
    expect(smart.value).toBe('fast');
    expect(port.getValue('snapMargin')).toBe('16');
    expect(port.getState().snapMargin.max).toBe('10000');
    const listener = vi.fn();
    const stop = port.subscribe(listener);
    smart.value = 'ai';
    smart.dispatchEvent(new Event('change'));
    port.apply('smartMethod', 'ai');
    expect(effect).toHaveBeenCalledOnce();
    expect(listener).toHaveBeenCalledExactlyOnceWith('smartMethod', { value: 'ai', disabled: false, max: undefined });
    const replacement = new Field();
    replacement.value = 'fast';
    fields.set('smartMethod', replacement);
    port.apply('smartMethod', 'fast');
    expect(effect).toHaveBeenCalledTimes(2);
    expect(port.getValue('smartMethod')).toBe('fast');
    port.apply('smartMethod', 'ai');
    expect(port.getValue('smartMethod')).toBe('ai');
    expect(replacement.value).toBe('fast');
    expect(effect).toHaveBeenCalledTimes(3);
    const unchanged = port.getState().smartMethod;
    port.update('smartX', { value: '20', max: '99' });
    expect(fields.get('smartX')?.value).toBe('20');
    expect(port.getValue('smartX')).toBe('20');
    expect(port.getValue('unknown')).toBeUndefined();
    expect(fields.get('smartX')?.max).toBe('99');
    expect(port.getState().smartMethod).toBe(unchanged);
    stop();
    port.apply('moveAutoSelect', false);
    expect(setRecovery).toHaveBeenCalledExactlyOnceWith(false);
    expect(port.getValue('moveAutoSelect')).toBe(false);
    expect(recovery.checked).toBe(true);
    recovery.dispatchEvent(new Event('input'));
    expect(setRecovery).toHaveBeenLastCalledWith(true);
    port.claimReact();
    const lookup = vi.spyOn(target, 'getElementById');
    smart.value = 'fast';
    smart.dispatchEvent(new Event('change'));
    expect(port.getValue('smartMethod')).toBe('ai');
    port.update('smartX', { value: '30' });
    expect(port.getValue('smartX')).toBe('30');
    expect(lookup).not.toHaveBeenCalled();
  });
});
